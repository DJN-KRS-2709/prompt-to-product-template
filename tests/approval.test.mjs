// The approve step is checked on the server: a forged, edited, repeated or expired approval never runs anything.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { _resetMemory } from '../lib/store.js';
import { savePending, takePending, holdPending, PENDING_SECONDS, refusalStatus } from '../lib/agent/pending.js';
import { executeAction } from '../lib/agent/actions.js';

const ACTIONS = [{ id: 'send_note', label: 'Send the note', description: 'Sends a note', fields: { to: 'Who', body: 'What' } }];

test('a made-up approval id is refused and runs nothing', async () => {
  _resetMemory();
  for (const id of ['forged', 'sample-launch-check', 'act_' + '0'.repeat(32), '', null, { approvalId: 'x' }]) {
    const r = await takePending(id);
    assert.equal(r.ok, false);
    assert.ok(['unknown', 'expired'].includes(r.code), String(id));
    assert.equal(refusalStatus(r.code), 410, `${String(id)} answers 410, the same as an expired one`);
  }
  assert.equal(refusalStatus('used'), 409);
});

test('an approval runs once: a second approve with the same id is refused', async () => {
  _resetMemory();
  const id = await savePending({ mode: 'sample', action: 'send_note', input: { to: 'Mila', body: 'Hi' } });
  const first = await takePending(id);
  assert.equal(first.ok, true);
  assert.deepEqual(first.item.input, { to: 'Mila', body: 'Hi' });
  const again = await takePending(id);
  assert.equal(again.ok, false);
  assert.equal(again.code, 'used');
});

test('two approvals at the same moment: only one runs', async () => {
  _resetMemory();
  const id = await savePending({ mode: 'sample', action: 'send_note', input: { to: 'Mila', body: 'Hi' } });
  const results = await Promise.all([takePending(id), takePending(id), takePending(id)]);
  assert.equal(results.filter((r) => r.ok).length, 1);
});

test('an expired approval is refused', async () => {
  _resetMemory();
  const id = await savePending({ mode: 'sample', action: 'send_note', input: { to: 'Mila', body: 'Hi' } });
  const realNow = Date.now;
  Date.now = () => realNow() + (PENDING_SECONDS + 5) * 1000;
  try {
    const r = await takePending(id);
    assert.equal(r.ok, false);
    assert.equal(r.code, 'expired');
  } finally {
    Date.now = realNow;
  }
});

test('the screen gets a server id, and what runs is what the agent proposed, whatever the browser sends', async () => {
  _resetMemory();
  const proposed = { mode: 'sample', pending: [{ approvalId: 'sdk-1', action: 'send_note', label: 'Send the note', input: { to: 'Mila', body: 'Feed at 8' } }] };
  const shown = await holdPending(proposed);
  assert.match(shown[0].approvalId, /^act_[a-f0-9]{32}$/);
  // A hand-written request with someone else's text: the route ignores everything but the id.
  const forgedBody = { decision: { approvalId: shown[0].approvalId, approved: true, action: 'send_note', input: { to: 'attacker@example.com', body: 'my own text' } } };
  const held = await takePending(forgedBody.decision.approvalId);
  const outcome = await executeAction(ACTIONS, held.item.action, held.item.input, { env: {} });
  assert.equal(outcome.status, 'dry-run');
  assert.deepEqual(held.item.input, { to: 'Mila', body: 'Feed at 8' });
});

test('the approve route reads only the id from the browser', () => {
  const src = readFileSync(new URL('../app/api/actions/route.js', import.meta.url), 'utf8');
  assert.match(src, /decideApproval\(decision\.approvalId\)/);
  for (const bad of ['decision.action', 'decision.input', 'body.messages', 'body.brief', 'body.mode']) assert.ok(!src.includes(bad), `route must not read ${bad}`);
  const box = readFileSync(new URL('../app/AnswerBox.jsx', import.meta.url), 'utf8');
  assert.match(box, /JSON\.stringify\(\{ decision: \{ approvalId: p\.approvalId, approved \} \}\)/);
  const answer = readFileSync(new URL('../app/api/answer/route.js', import.meta.url), 'utf8');
  assert.match(answer, /holdPending\(result/);
  assert.match(answer, /delete result\.messages/);
});
