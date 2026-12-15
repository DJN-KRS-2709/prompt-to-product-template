// Actions waiting for a person's approval, kept on the server.
// The agent proposes an action; the server saves exactly what it proposed (the action, every field and, for real AI,
// the conversation) under a random id that expires after 15 minutes. The screen gets the id and a copy to show.
// Approve sends back only the id. The server then runs the saved action, once. An edited, made-up, repeated or
// expired request is refused, because nothing the browser sends can change what runs.
// With the database (added by the Deploy button or in Lab 0) this works across server copies. Without one, an
// approval that lands on another copy is refused as expired, which is safe (ask again), and the app shows a warning.
import { randomBytes } from 'node:crypto';
import { store } from '../store.js';

export const PENDING_SECONDS = 15 * 60;

// The answer the approve route gives for each refusal. 409: this id was already used. 410 for everything else
// (made up, malformed, expired or never made here): the approval is gone, nothing ran, ask the agent again.
export function refusalStatus(code) {
  return code === 'used' ? 409 : 410;
}
const ID = /^act_[a-f0-9]{32}$/;

export async function savePending(item) {
  const id = `act_${randomBytes(16).toString('hex')}`;
  await store.set(`pending:${id}`, JSON.stringify({ ...item, savedAt: Date.now() }), PENDING_SECONDS);
  return id;
}

// Returns { ok: true, item } the first time a real, unexpired id is used, and { ok: false, code, error } otherwise.
export async function takePending(id) {
  if (typeof id !== 'string' || !ID.test(id)) return { ok: false, code: 'unknown', error: 'That approval is not one this app made. Nothing was done.' };
  // Counts uses before reading, so two clicks at the same moment can never both run it.
  const uses = await store.incr(`pending-used:${id}`, 1, PENDING_SECONDS * 2);
  if (uses > 1) return { ok: false, code: 'used', error: 'That action was already approved or turned down. Nothing more was done.' };
  const raw = await store.get(`pending:${id}`);
  if (!raw) return { ok: false, code: 'expired', error: 'That approval expired or is unknown. Nothing was done. Ask again for a fresh one.' };
  await store.del(`pending:${id}`);
  try {
    return { ok: true, item: typeof raw === 'string' ? JSON.parse(raw) : raw };
  } catch {
    return { ok: false, code: 'unknown', error: 'That approval could not be read. Nothing was done.' };
  }
}

// Swaps each pending action's id for a server id and keeps the details on the server. Returns what the screen may see.
export async function holdPending(result, { brief } = {}) {
  const out = [];
  for (const p of result.pending || []) {
    const id = await savePending({ mode: result.mode, action: p.action, input: p.input, approvalId: p.approvalId, messages: result.mode === 'ai' ? result.messages : undefined, brief: brief || null });
    out.push({ approvalId: id, action: p.action, label: p.label, input: p.input });
  }
  return out;
}
