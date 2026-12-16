// The scorer is strict (evals/strict.mjs): an answer that never came back is a miss, and a missing grader verdict is a No.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expectedNames, namesToScore, combineVerdicts, makeRow } from '../evals/strict.mjs';

const checks = [{ id: 'short' }, { id: 'no-names', mustNever: true }, { id: 'only-facts', type: 'judge' }];

test('every example and guardrail test is expected to have an answer', () => {
  const names = expectedNames(['launch-check.md', 'launch-check.sample-answer.md', 'launch-check.sample-action.json', 'pricing-chat.md'], ['not-meeting-notes.md', 'README.md']);
  assert.deepEqual(names, ['guardrail-not-meeting-notes', 'launch-check', 'pricing-chat']);
  assert.deepEqual(namesToScore(names, ['launch-check', 'old-one']), ['guardrail-not-meeting-notes', 'launch-check', 'old-one', 'pricing-chat']);
});

test('an answer that never came back counts as a miss, not as unscored', () => {
  const row = makeRow({ name: 'pricing-chat', checks, answered: false });
  assert.equal(row.pass, false);
  assert.equal(row.missing, true);
  assert.equal(row.neverFailed, false);
  // In the rate: 5 answers back and passing out of 8 expected is 5 of 8, never 5 of 5.
  const rows = [...Array(5)].map((_, i) => makeRow({ name: `a${i}`, checks, answered: true, results: [true, true, true] }));
  rows.push(...['m1', 'm2', 'm3'].map((name) => makeRow({ name, checks, answered: false })));
  assert.equal(rows.filter((r) => r.pass).length / rows.length, 5 / 8);
});

test('a missing grader verdict counts as a fail, not n/a', () => {
  const yes = { pass: true, why: 'ok' };
  assert.deepEqual(combineVerdicts([{ model: 'a', v: yes }, { model: 'b', v: null }]), { pass: false, missing: ['b'], disagreed: false });
  assert.equal(combineVerdicts([]).pass, false);
  assert.equal(combineVerdicts([{ model: 'a', v: yes }, { model: 'b', v: yes }]).pass, true);
  const split = combineVerdicts([{ model: 'a', v: yes }, { model: 'b', v: { pass: false, why: 'adds a date' } }]);
  assert.equal(split.pass, false);
  assert.equal(split.disagreed, true);
  // The row with that No fails, so a missing verdict can never turn into a PASS.
  assert.equal(makeRow({ name: 'launch-check', checks, answered: true, results: [true, true, false] }).pass, false);
});

test('n/a still means only "this check does not apply to this answer"', () => {
  const row = makeRow({ name: 'guardrail-x', checks, answered: true, results: [null, true, null] });
  assert.equal(row.pass, true);
  assert.equal(makeRow({ name: 'b', checks, answered: true, results: [true, false, true] }).neverFailed, true);
});
