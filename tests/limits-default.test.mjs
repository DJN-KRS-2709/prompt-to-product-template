// The live link is public from minute 15, so a rate limit and a spend cap are on from the start, with clear messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { features, limits, settings } from '../app/config.js';
import { _resetMemory } from '../lib/store.js';
import { checkRateLimit, checkSpendCap, recordSpend } from '../lib/limits.js';

test('rate limit and spend cap are on by default, with small numbers and an output cap', () => {
  assert.equal(features.rateLimit, true);
  assert.equal(features.spendCap, true);
  assert.ok(limits.answersPerWindow <= 20 && limits.windowMinutes >= 5);
  assert.ok(limits.answersPerDay <= 200 && limits.tokensPerDay <= 400000);
  assert.ok(settings.maxOutputTokens > 0 && settings.maxOutputTokens <= 2000);
});

test('one visitor hits the limit after the set number of answers', async () => {
  _resetMemory();
  const now = Date.UTC(2026, 11, 15, 12, 0, 0);
  let last;
  for (let i = 0; i <= limits.answersPerWindow; i++) last = await checkRateLimit('net:visitor', limits, now);
  assert.equal(last.ok, false);
  assert.ok(last.retryAfter > 0);
  assert.equal((await checkRateLimit('net:someone-else', limits, now)).ok, true);
});

test('the whole app stops spending after the daily cap', async () => {
  _resetMemory();
  const now = Date.UTC(2026, 11, 15, 12, 0, 0);
  for (let i = 0; i < limits.answersPerDay; i++) await recordSpend(10, now);
  assert.equal((await checkSpendCap(limits, now)).ok, false);
  assert.equal((await checkSpendCap(limits, now + 86400000)).ok, true);
});

test('people see a clear message when a limit is hit, and Approve is limited too', () => {
  const answer = readFileSync(new URL('../app/api/answer/route.js', import.meta.url), 'utf8');
  assert.match(answer, /You've asked \$\{rate\.limit\} times in/);
  assert.match(answer, /Today's answers are used up/);
  const actions = readFileSync(new URL('../app/api/actions/route.js', import.meta.url), 'utf8');
  assert.match(actions, /features\.rateLimit/);
  assert.match(actions, /Too many approvals/);
});
