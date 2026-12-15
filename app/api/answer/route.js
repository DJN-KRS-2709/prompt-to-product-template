import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { settings, features, limits, agent } from '../../config';
import { loadExamples } from '../../examples';
import { userFromRequest } from '../../../lib/session.js';
import { whoIsAsking, checkRateLimit, checkSpendCap, recordSpend } from '../../../lib/limits.js';
import { track } from '../../../lib/analytics.js';
import { store } from '../../../lib/store.js';
import { tokenAllowed } from '../../../lib/insights.js';
import { costUsd, makeTrace, saveTrace } from '../../../lib/traces.js';
import { loadRecords } from '../../../lib/agent/data.js';
import { canReachAI } from '../../../lib/agent/gateway.js';
import { instructionsFor, runAgent, sampleRun } from '../../../lib/agent/run.js';
import { holdPending } from '../../../lib/agent/pending.js';
import { friendly } from '../../../lib/friendly.js';

export const runtime = 'nodejs';
export const maxDuration = 60;

// On Vercel the AI SDK signs in to the AI Gateway on its own. On a laptop it needs AI_GATEWAY_API_KEY.

const NO_SAMPLE = 'Sample answer. There is no sample written for this input yet. Try one of the examples, or add AI_GATEWAY_API_KEY to .env.local for real AI.';

// A photo from the screen: a small JPEG, PNG or WebP as a data URL, at most about 1.5 MB.
function cleanImage(image) {
  if (typeof image !== 'string' || image.length > 2_000_000) return null;
  return /^data:image\/(jpeg|png|webp);base64,/.test(image) ? image : null;
}

function friendlyError(err) {
  const text = String(err?.message || err);
  if (/customer_verification_required|payment method/i.test(text)) {
    return 'The AI Gateway wants a payment method on your Vercel team before it uses the free credit. Add one in Vercel, then try again.';
  }
  if (/free tier/i.test(text)) return 'This model is not on the free tier. Pick one from vercel.com/ai-gateway/models?freeTier=true and put it in app/config.js, or buy AI Gateway credits.';
  if (/not found|unknown model|deprecated|no longer available/i.test(text)) return 'The AI Gateway does not know this model any more. Pick a current one from ai-gateway.vercel.sh/v1/models and put it in app/config.js.';
  if (/429|rate limit/i.test(text)) return 'The AI service is busy right now. Wait a minute and try again.';
  if (/unauthorized|401|403|api key|authentication/i.test(text)) {
    return 'The AI Gateway did not accept the sign-in. On Vercel this works on its own. On your laptop, add AI_GATEWAY_API_KEY to .env.local.';
  }
  return 'The AI did not answer this time. Try again in a moment.';
}

const fail = (status, code, error, extra = {}) => Response.json({ mode: 'error', code, error, ...extra }, { status });

async function answer(request) {
  let input = '';
  let body = {};
  try {
    body = await request.json();
    input = body.input || '';
  } catch {}
  input = String(input).trim();
  const image = agent.archetype === 'see' ? cleanImage(body.image) : null;
  if (!input && !image) return fail(400, 'empty', 'Type, speak or add a photo first.');

  const user = features.accounts ? userFromRequest(request) : null;
  // `npm run answers` sends your OWNER_TOKEN, so your eval runs get past sign-in and the rate limit. The spend cap still counts them.
  const ownerScript = request.headers.has('authorization') && tokenAllowed(request);
  if (features.accounts && features.requireSignIn && !user && !ownerScript) {
    return fail(401, 'sign_in', 'Sign in first, then ask again.');
  }

  if (features.analytics) await track('answer_asked');

  if (features.rateLimit && !ownerScript) {
    try {
      const rate = await checkRateLimit(whoIsAsking(request, user), limits);
      if (!rate.ok) {
        if (features.analytics) await track('rate_limited');
        const minutes = Math.max(1, Math.ceil(rate.retryAfter / 60));
        return fail(429, 'rate_limited', `You've asked ${rate.limit} times in ${limits.windowMinutes} minutes. Try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`, { retryAfter: rate.retryAfter });
      }
    } catch (err) {
      // If the database is down, let the request through rather than block everyone. The spend cap still protects you.
      console.error('Rate limit check failed:', err?.message || err);
    }
  }

  const trimmed = input.length > settings.maxInputChars;
  if (trimmed) input = input.slice(0, settings.maxInputChars);

  const started = Date.now();
  let usage = null;
  let result;
  const records = await loadRecords();
  if (!settings.useRealAI || !canReachAI()) {
    const examples = await loadExamples();
    const example = examples.find((e) => e.input === input);
    const out = sampleRun({ input, example, records, actions: agent.actions });
    result = {
      mode: 'sample',
      ...out,
      answer: out.answer || NO_SAMPLE,
      notice: !settings.useRealAI
        ? 'This is a sample answer you wrote earlier. Real AI is switched off in app/config.js.'
        : 'Sample answer. Real AI needs an AI Gateway key: on Vercel it works on its own, on your laptop copy .env.example to .env.local and add AI_GATEWAY_API_KEY.',
    };
  } else {
    if (features.spendCap) {
      try {
        const cap = await checkSpendCap(limits);
        if (!cap.ok) {
          if (features.analytics) await track('cap_reached');
          return fail(429, 'cap_reached', "Today's answers are used up. The app opens again tomorrow. This limit keeps the app free to run.");
        }
      } catch (err) {
        // Fail closed: if we can't check the cap, we don't spend money.
        console.error('Spend cap check failed:', err?.message || err);
        return fail(503, 'cap_unknown', 'The app is taking a short break. Try again in a few minutes.');
      }
    }
    try {
      const skill = await readFile(path.join(process.cwd(), 'skills', 'skill.md'), 'utf8');
      // The A/B (npm run ab): only your eval script, with OWNER_TOKEN, may ask for the compare model. Nobody else can.
      const compare = ownerScript && body.model && body.model === settings.compare?.model;
      const model = image ? agent.visionModel : compare ? settings.compare.model : process.env.AI_GATEWAY_MODEL || settings.model;
      const instructions = instructionsFor({ skill, brief: settings.allowBrowserBrief ? body.brief : null, archetype: agent.archetype, actions: agent.actions });
      const out = await runAgent({ input, image, model, instructions, records, actions: agent.actions, maxSteps: agent.maxSteps, maxOutputTokens: settings.maxOutputTokens });
      usage = out.usage;
      if (features.spendCap) await recordSpend(usage.totalTokens);
      result = { mode: 'ai', ...out, model };
    } catch (err) {
      console.error('AI call failed:', err?.message || err);
      if (features.analytics) await track('answer_failed');
      return fail(502, 'ai_failed', friendlyError(err));
    }
  }

  const id = randomUUID();
  const ms = Date.now() - started;
  // Cost and time for this one answer: the screen can ignore them, npm run answers saves them for the eval.
  const price = result.model && result.model === settings.compare?.model ? settings.compare.price : settings.price;
  result.usage = { ms, inputTokens: usage?.inputTokens ?? 0, outputTokens: usage?.outputTokens ?? 0, cost: costUsd(usage, price) };
  if (features.traces) {
    try {
      const skillText = result.mode === 'ai' ? await readFile(path.join(process.cwd(), 'skills', 'skill.md'), 'utf8') : '';
      await saveTrace(makeTrace({
        id, mode: result.mode, model: result.model || settings.model, inputChars: input.length, trimmed,
        skillWords: skillText.split(/\s+/).filter(Boolean).length, ms, usage, price: settings.price,
        answerWords: String(result.answer).split(/\s+/).filter(Boolean).length, guard: result.guard, toolSteps: result.steps,
      }));
    } catch (err) {
      console.error('Could not save the trace:', err?.message || err);
    }
  }
  delete result.guard;
  delete result.executed;
  // Any proposed action stays on the server; the screen gets only an id to approve with (lib/agent/pending.js).
  if (result.pending?.length) {
    try {
      result.pending = await holdPending(result, { brief: settings.allowBrowserBrief ? body.brief : null });
    } catch (err) {
      console.error('Could not hold the action:', err?.message || err);
      result.pending = [];
      result.notice = [result.notice, err?.notice || "The proposed action could not be held for approval (the app can't reach its database), so it was dropped. Nothing was sent."].filter(Boolean).join(' ');
    }
  }
  delete result.messages;
  if (features.analytics) await track('answer_shown');
  if (features.accounts && features.saveHistory && user) {
    try {
      await store.push(`history:${user.id}`, { id, at: new Date().toISOString(), input: input.slice(0, 300), answer: result.answer, mode: result.mode }, limits.historyItems, limits.keepDays * 86400);
    } catch (err) {
      console.error('Could not save the answer:', err?.message || err);
      result.notice = [result.notice, 'This answer could not be saved to your history.'].filter(Boolean).join(' ');
    }
  }
  return Response.json({ ...result, id, trimmed });
}

export const POST = friendly(answer);
