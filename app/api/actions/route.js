// A person approved or turned down the action the agent proposed. Only now can it run.
// The browser sends only the approval id. The server looks up what the agent proposed (lib/agent/pending.js) and runs
// exactly that, once. Whatever else a request carries (an action name, fields, a conversation) is ignored, so a
// hand-written or edited request can't make the app send anything.
// AI answers: the AI SDK runs the approved tool from the saved conversation. Sample answers: the saved sample action runs
// (a dry run unless ACTION_WEBHOOK_URL is set).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { settings, features, limits, agent } from '../../config';
import { userFromRequest } from '../../../lib/session.js';
import { track } from '../../../lib/analytics.js';
import { whoIsAsking, checkRateLimit } from '../../../lib/limits.js';
import { loadRecords } from '../../../lib/agent/data.js';
import { executeAction } from '../../../lib/agent/actions.js';
import { decideApproval } from '../../../lib/agent/pending.js';
import { friendly } from '../../../lib/friendly.js';
import { instructionsFor, continueAgent } from '../../../lib/agent/run.js';

export const runtime = 'nodejs';
export const maxDuration = 60;

const fail = (status, code, error) => Response.json({ mode: 'error', code, error }, { status });

async function approve(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {}
  const decision = body.decision || {};
  if (!decision.approvalId) return fail(400, 'empty', 'Nothing to approve.');
  const user = features.accounts ? userFromRequest(request) : null;
  if (features.accounts && features.requireSignIn && !user) return fail(401, 'sign_in', 'Sign in first, then approve.');

  if (features.rateLimit) {
    try {
      const rate = await checkRateLimit(`act:${whoIsAsking(request, user)}`, limits);
      if (!rate.ok) return fail(429, 'rate_limited', `Too many approvals in ${limits.windowMinutes} minutes. Try again in a few minutes.`);
    } catch (err) {
      console.error('Rate limit check failed:', err?.message || err);
    }
  }

  const held = await decideApproval(decision.approvalId);
  if (!held.ok) return fail(held.status, held.code, held.error);
  const item = held.item;
  if (features.analytics) await track(decision.approved ? 'action_approved' : 'action_declined');

  if (item.mode !== 'ai') {
    if (!decision.approved) return Response.json({ mode: 'sample', answer: 'Turned down. Nothing was done.', steps: [], pending: [] });
    const outcome = await executeAction(agent.actions, item.action, item.input);
    return Response.json({ mode: 'sample', answer: outcome.note || outcome.error, outcome, steps: [{ tool: item.action, input: item.input, summary: outcome.status }], pending: [] });
  }

  try {
    const skill = await readFile(path.join(process.cwd(), 'skills', 'skill.md'), 'utf8');
    const instructions = instructionsFor({ skill, brief: item.brief, archetype: agent.archetype, actions: agent.actions });
    const records = await loadRecords();
    const out = await continueAgent({
      messages: item.messages,
      decisions: [{ approvalId: item.approvalId, approved: Boolean(decision.approved) }],
      model: process.env.AI_GATEWAY_MODEL || settings.model,
      instructions,
      records,
      actions: agent.actions,
      maxSteps: agent.maxSteps,
      maxOutputTokens: settings.maxOutputTokens,
    });
    const outcome = out.executed[0]?.result || null;
    return Response.json({ mode: 'ai', answer: out.answer, outcome, steps: out.steps, pending: [] });
  } catch (err) {
    console.error('Approval failed:', err?.message || err);
    return fail(502, 'ai_failed', 'The action did not go through this time. Nothing was sent. Ask again for a fresh approval.');
  }
}

export const POST = friendly(approve);
