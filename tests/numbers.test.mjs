import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numbers, EVENTS } from '../lib/analytics.js';
import { compareRuns } from '../evals/ab.mjs';

test('Session 4 numbers: visits, answers, thumbs up rate and return visits add up over the days', () => {
  const n = numbers([
    { page_view: 10, answer_shown: 4, feedback_up: 3, feedback_down: 1, return_visit: 2 },
    { page_view: 5, answer_shown: 2, feedback_up: 0, feedback_down: 0, return_visit: 1 },
  ]);
  assert.deepEqual(n, { visits: 15, answers: 6, upRate: 75, votes: 4, returns: 3 });
  assert.equal(numbers([{ page_view: 1 }]).upRate, null);
});

test('approved and turned-down actions and return visits are counted events', () => {
  for (const e of ['return_visit', 'action_approved', 'action_declined']) assert.ok(EVENTS.includes(e), e);
});

test('the A/B reads quality against cost', () => {
  const a = { model: 'small', rate: 80, passed: 4, total: 5, mustNeverFailures: 0, avgCost: 0.0001, avgMs: 900 };
  const b = { model: 'frontier', rate: 100, passed: 5, total: 5, mustNeverFailures: 0, avgCost: 0.002, avgMs: 2100 };
  const c = compareRuns(a, b);
  assert.equal(c.gain, 20);
  assert.equal(Math.round(c.ratio), 20);
  assert.match(c.read, /20 points more, at about 20 times the cost/);
  assert.match(compareRuns(a, { ...a, model: 'same' }).read, /keep your model/);
});

test('the A/B says so when the compare model is as good and cheaper', () => {
  const a = { model: 'mine', rate: 80, passed: 4, total: 5, mustNeverFailures: 0, avgCost: 0.0002, avgMs: 900 };
  assert.match(compareRuns(a, { ...a, model: 'cheaper', avgCost: 0.0001 }).read, /compare model costs less/);
});
