// The actions your agent may take. An action never runs on its own: the agent proposes it, the screen shows it,
// and a person clicks Approve. Only then does it run.
// With ACTION_WEBHOOK_URL set (on Vercel or in .env.local), an approved action is sent there as JSON, for example to a
// Zapier, Make or Slack webhook that sends the email or creates the task. Without it, it is a dry run: it is logged
// in /insights and nothing leaves the app.
import { store } from '../store.js';

export function findAction(actions, id) {
  return (actions || []).find((a) => a.id === id) || null;
}

// Checks an action before it runs: it must be one of yours, and every field must be filled in and short enough.
export function validateAction(actions, id, input) {
  const action = findAction(actions, id);
  if (!action) return { ok: false, error: `"${id}" is not one of this app's actions.` };
  if (!input || typeof input !== 'object') return { ok: false, error: 'The action has no details.' };
  for (const field of Object.keys(action.fields || {})) {
    const value = input[field];
    if (typeof value !== 'string' || !value.trim()) return { ok: false, error: `The action is missing "${field}".` };
    if (value.length > 4000) return { ok: false, error: `"${field}" is too long.` };
  }
  return { ok: true, action };
}

export async function executeAction(actions, id, input, { env = process.env, fetchImpl = fetch } = {}) {
  const check = validateAction(actions, id, input);
  if (!check.ok) return { status: 'refused', error: check.error };
  const record = { action: id, input, at: new Date().toISOString() };
  if (env.ACTION_WEBHOOK_URL) {
    try {
      const res = await fetchImpl(env.ACTION_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record), signal: AbortSignal.timeout(8000) });
      if (!res.ok) return { status: 'failed', error: `The webhook answered ${res.status}. Nothing was sent.` };
      await logAction({ ...record, status: 'sent' });
      return { status: 'sent', note: `${check.action.label}: done.` };
    } catch (err) {
      return { status: 'failed', error: `Could not reach the webhook (${err?.message || err}). Nothing was sent.` };
    }
  }
  await logAction({ ...record, status: 'dry-run' });
  return { status: 'dry-run', note: `${check.action.label}: approved. Dry run, so nothing left the app. Add ACTION_WEBHOOK_URL on Vercel to make it real.` };
}

async function logAction(record) {
  try {
    // Keeps which action ran and when, not the message itself.
    await store.push('actions', { action: record.action, status: record.status, at: record.at }, 50, 7 * 86400);
  } catch (err) {
    console.error('Could not log the action:', err?.message || err);
  }
}

export async function listActions(max = 20) {
  return store.list('actions', max);
}
