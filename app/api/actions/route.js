// A person approved or turned down the action the agent proposed. Only now can it run.
// AI answers: the screen sends back the conversation and the decision, and the AI SDK runs the approved tool.
// Sample answers: the approved sample action runs straight away (a dry run unless ACTION_WEBHOOK_URL is set).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { settings, features, agent } from '../../config';
import { userFromRequest } from '../../../lib/session.js';
import { track } from '../../../lib/analytics.js';
import { loadRecords } from '../../../lib/agent/data.js';
import { executeAction } from '../../../lib/agent/actions.js';
import { instructionsFor, continueAgent } from '../../../lib/agent/run.js';

export const runtime = 'nodejs';
export const maxDuration = 60;

const fail = (status, code, error) => Response.json({ mode: 'error', code, error }, { status });

export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {}
  const decision = body.decision || {};
  if (!decision.approvalId) return fail(400, 'empty', 'Nothing to approve.');
  const user = features.accounts ? userFromRequest(request) : null;
  if (features.accounts && features.requireSignIn && !user) return fail(401, 'sign_in', 'Sign in first, then approve.');
  if (features.analytics) await track(decision.approved ? 'action_approved' : 'action_declined');

  if (body.mode !== 'ai' || !Array.isArray(body.messages)) {
    if (!decision.approved) return Response.json({ mode: 'sample', answer: 'Turned down. Nothing was done.', steps: [], pending: [] });
    const outcome = await executeAction(agent.actions, decision.action, decision.input);
    return Response.json({ mode: 'sample', answer: outcome.note || outcome.error, outcome, steps: [{ tool: decision.action, input: decision.input, summary: outcome.status }], pending: [] });
  }

  try {
    const skill = await readFile(path.join(process.cwd(), 'skills', 'skill.md'), 'utf8');
    const instructions = instructionsFor({ skill, brief: settings.allowBrowserBrief ? body.brief : null, archetype: agent.archetype, actions: agent.actions });
    const records = await loadRecords();
    const out = await continueAgent({
      messages: body.messages,
      decisions: [{ approvalId: decision.approvalId, approved: Boolean(decision.approved) }],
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
    return fail(502, 'ai_failed', 'The action did not go through this time. Nothing was sent. Try again in a moment.');
  }
}
