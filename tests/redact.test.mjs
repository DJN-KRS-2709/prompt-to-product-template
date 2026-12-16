// The "a customer" guard (lib/agent/redact.js): a customer name the model copies never reaches the answer or the action.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MockLanguageModelV4 } from 'ai/test';
import { customerNames, redactNames } from '../lib/agent/redact.js';
import { runAgent } from '../lib/agent/run.js';

const people = [{ fields: { name: 'Tess Calloway' } }, { fields: { name: 'Ines Marlow' } }, { fields: { name: 'Otto Brimley' } }];
const NOTES = 'Launch sync, Glowmint team\nppl: Tess Calloway, Ines Marlow (Wren out sick)\n\n- tess to check with legal, "by friday"\n- Northwind Health asked about SSO again\n- we talked about the Acme Foods account on Thurs. QA is done';

test('finds customer, company and code names, never the people, days or all-caps words', () => {
  assert.deepEqual(customerNames(NOTES, people), ['Northwind Health', 'Acme Foods', 'Glowmint']);
});

test('replaces each name, and "the X account", with "a customer"', () => {
  const names = customerNames(NOTES, people);
  assert.equal(redactNames('Northwind Health asked about SSO. Call northwind back. Tess owns it.', names), 'a customer asked about SSO. Call a customer back. Tess owns it.');
  assert.equal(redactNames('We talked about the Acme Foods account.', names), 'We talked about a customer.');
});

test('a customer name copied into the answer and the follow-up is replaced before anyone sees or approves it', async () => {
  const usage = { inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 5, text: 5, reasoning: 0 } };
  const reply = (content, unified = 'tool-calls') => ({ content, finishReason: { unified, raw: unified }, usage, warnings: [] });
  const call = (id, toolName, input) => ({ type: 'tool-call', toolCallId: id, toolName, input: JSON.stringify(input) });
  let turn = 0;
  const model = new MockLanguageModelV4({
    doGenerate: async () => {
      turn += 1;
      if (turn === 1) return reply([call('c1', 'searchData', { query: 'Tess' })]);
      if (turn === 2) return reply([{ type: 'text', text: 'Decisions\n- Northwind Health asked about SSO again' }], 'stop');
      return reply([call('c2', 'send_follow_up', { to: 'Tess Calloway', subject: 'Recap', body: 'Northwind Health asked about SSO again. Tess checks with legal.' })]);
    },
  });
  const actions = [{ id: 'send_follow_up', label: 'Send', description: 'Send the recap.', fields: { to: 'Who', subject: 'Subject', body: 'Message' } }];
  const out = await runAgent({ input: NOTES, model, instructions: 'Test.', records: people, actions, maxSteps: 5, redact: true });
  assert.ok(!/Northwind/i.test(out.answer));
  assert.equal(out.pending[0].input.body, 'a customer asked about SSO again. Tess checks with legal.');
  assert.equal(out.pending[0].input.to, 'Tess Calloway');
  // the saved conversation the approved action runs from carries the same, fixed text
  assert.ok(!/Northwind/i.test(JSON.stringify(out.messages.filter((m) => m.role === 'assistant'))));
});
