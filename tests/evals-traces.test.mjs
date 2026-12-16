// The AI grader helpers, the spot-check file and the cost per answer. No network: the grader itself is never called here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVerdict, readSpotChecks, spotCheckFile, agreement, key, graderPrompt } from '../evals/judge.mjs';
import { costUsd, formatUsd, makeTrace, summarize } from '../lib/traces.js';

test('the grader verdict is read from its two lines', () => {
  assert.deepEqual(parseVerdict('Verdict: Yes\nWhy: every owner is in the notes.'), { pass: true, why: 'every owner is in the notes.' });
  assert.equal(parseVerdict('Verdict: no\nWhy: it adds a date.').pass, false);
  assert.equal(parseVerdict('I think it is fine'), null);
});

test('your spot-check column survives a rewrite and counts agreement', () => {
  const rows = [{ name: 'weekly-sync', checkId: 'only-facts', pass: true, why: 'ok' }, { name: 'pricing-chat', checkId: 'only-facts', pass: false, why: 'adds a date' }];
  const first = spotCheckFile(rows, {});
  const filled = first.replace('| weekly-sync | only-facts | Yes | ok |  |', '| weekly-sync | only-facts | Yes | ok | yes |').replace('| pricing-chat | only-facts | No | adds a date |  |', '| pricing-chat | only-facts | No | adds a date | no |');
  const mine = readSpotChecks(filled);
  assert.deepEqual(mine, { 'weekly-sync::only-facts': 'yes', 'pricing-chat::only-facts': 'no' });
  assert.match(spotCheckFile(rows, mine), /\| weekly-sync \| only-facts \| Yes \| ok \| yes \|/);
  assert.deepEqual(agreement(rows, mine), { checked: 2, agreed: 1 });
});

test('a changed answer gets a new grader key', () => {
  assert.notEqual(key('a', 'c', 'one answer'), key('a', 'c', 'another answer'));
});

test('the AI grader sees the input the answer responded to, and a changed input gets a new key', () => {
  const check = { question: 'Only facts?', rubric: 'Every owner appears in the notes.' };
  assert.match(graderPrompt(check, 'Tess writes copy.', 'tess writes new copy'), /tess writes new copy/);
  assert.ok(!graderPrompt(check, 'Tess writes copy.').includes('The input the answer responded to'));
  assert.notEqual(key('a', 'c', 'x', 'notes one'), key('a', 'c', 'x', 'notes two'));
  assert.equal(key('a', 'c', 'x'), key('a', 'c', 'x', ''));
});

test('cost per answer comes from tokens and the price in app/config.js', () => {
  assert.equal(costUsd({ inputTokens: 1000, outputTokens: 200 }, { inputPerMillion: 0.1, outputPerMillion: 0.5 }), 0.0002);
  assert.equal(costUsd(null, { inputPerMillion: 1, outputPerMillion: 1 }), 0);
  assert.equal(formatUsd(0.0002), '$0.0002');
  assert.equal(formatUsd(1.2), '$1.20');
});

test('a trace keeps sizes, time and cost, never the text', () => {
  const t = makeTrace({ id: 'x', mode: 'ai', model: 'm', inputChars: 42, trimmed: false, skillWords: 120, ms: 900, usage: { inputTokens: 300, outputTokens: 80 }, price: { inputPerMillion: 1, outputPerMillion: 5 }, answerWords: 50 });
  assert.equal(t.steps.length, 4);
  assert.equal(t.cost, 0.0007);
  assert.ok(!JSON.stringify(t).includes('secret meeting'));
  assert.deepEqual(summarize([{ ms: 100, cost: 0.001 }, { ms: 300, cost: 0.003 }]), { count: 2, avgMs: 200, maxMs: 300, avgCost: 0.002, totalCost: 0.004 });
});
