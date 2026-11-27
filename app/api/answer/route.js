import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { generateText } from 'ai';
import { settings } from '../../config';
import { loadExamples } from '../../examples';

export const runtime = 'nodejs';
export const maxDuration = 30;

const MAX_INPUT = 4000;

// On Vercel the AI SDK signs in to the AI Gateway on its own. On a laptop it needs AI_GATEWAY_API_KEY.
function canReachAI() {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.VERCEL);
}

async function sampleAnswer(input) {
  const examples = await loadExamples();
  const match = examples.find((e) => e.input === input && e.sample);
  if (match) return match.sample;
  return 'Sample answer. There is no sample written for this input yet. Try one of the examples, or switch on real AI in app/config.js.';
}

function friendlyError(err) {
  const text = String(err?.message || err);
  if (/customer_verification_required|payment method/i.test(text)) {
    return 'The AI Gateway wants a payment method on your Vercel team before it uses the free credit. Add one in Vercel, then try again.';
  }
  if (/free tier/i.test(text)) return 'This model is not on the free tier. Pick one from vercel.com/ai-gateway/models?freeTier=true and put it in app/config.js.';
  if (/429|rate limit/i.test(text)) return 'Too many requests right now. Wait a minute and try again.';
  if (/unauthorized|401|403|api key|authentication/i.test(text)) {
    return 'The AI Gateway did not accept the sign-in. On Vercel this works on its own. On your laptop, add AI_GATEWAY_API_KEY to .env.local.';
  }
  return 'The AI did not answer this time. Try again in a moment.';
}

export async function POST(request) {
  let input = '';
  try {
    ({ input = '' } = await request.json());
  } catch {}
  input = String(input).trim();
  if (!input) {
    return Response.json({ error: 'Paste something first.' }, { status: 400 });
  }
  const trimmed = input.length > MAX_INPUT;
  if (trimmed) input = input.slice(0, MAX_INPUT);

  if (!settings.useRealAI) {
    return Response.json({
      mode: 'sample',
      answer: await sampleAnswer(input),
      notice: 'Sample answer. Real AI is off (useRealAI: false in app/config.js).',
      trimmed,
    });
  }

  if (!canReachAI()) {
    return Response.json({
      mode: 'sample',
      answer: await sampleAnswer(input),
      notice: 'Sample answer. Real AI needs an AI Gateway key: on Vercel it works on its own, on your laptop copy .env.example to .env.local and add AI_GATEWAY_API_KEY.',
      trimmed,
    });
  }

  try {
    const skill = await readFile(path.join(process.cwd(), 'skills', 'skill.md'), 'utf8');
    const model = process.env.AI_GATEWAY_MODEL || settings.model;
    const { text } = await generateText({
      model,
      instructions: skill,
      prompt: input,
      maxOutputTokens: 1000,
    });
    return Response.json({ mode: 'ai', answer: text.trim(), model, trimmed });
  } catch (err) {
    console.error('AI call failed:', err?.message || err);
    return Response.json({ mode: 'error', error: friendlyError(err) }, { status: 502 });
  }
}
