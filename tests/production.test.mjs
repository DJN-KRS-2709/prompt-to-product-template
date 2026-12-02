// Checks the production features without a browser, a database or an AI key.
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { store, storeKind, _resetMemory } from '../lib/store.js';
import { makeSessionValue, readSessionValue } from '../lib/session.js';
import { checkRateLimit, checkSpendCap, recordSpend, whoIsAsking } from '../lib/limits.js';
import { track, countsForDays } from '../lib/analytics.js';

const req = (headers = {}) => ({ headers: new Headers(headers) });

test('store falls back to memory without a database', async () => {
  _resetMemory();
  assert.equal(storeKind(), 'memory');
  assert.equal(await store.incr('a'), 1);
  assert.equal(await store.incr('a', 4), 5);
  await store.push('l', { n: 1 }, 2);
  await store.push('l', { n: 2 }, 2);
  await store.push('l', { n: 3 }, 2);
  assert.deepEqual(await store.list('l'), [{ n: 3 }, { n: 2 }]);
  await store.del('l');
  assert.deepEqual(await store.list('l'), []);
});

test('a signed session survives, an edited one does not', () => {
  const v = makeSessionValue({ id: 'github:1', name: 'Ana', email: 'ana@example.com', provider: 'github' }, 'secret-1');
  assert.equal(readSessionValue(v, 'secret-1').name, 'Ana');
  assert.equal(readSessionValue(v, 'other-secret'), null);
  const [body, mac] = v.split('.');
  const forged = Buffer.from(JSON.stringify({ id: 'github:2', name: 'Eve', exp: Date.now() + 1e9 })).toString('base64url');
  assert.equal(readSessionValue(`${forged}.${mac}`, 'secret-1'), null);
  assert.equal(readSessionValue(`${body}.${mac}`, 'secret-1', Date.now() + 31 * 86400000), null, 'expires after 30 days');
});

test('rate limit lets 3 through, blocks the 4th, resets next window', async () => {
  _resetMemory();
  const opts = { answersPerWindow: 3, windowMinutes: 10 };
  const t = Date.UTC(2026, 10, 30, 9, 0, 0);
  for (let i = 0; i < 3; i++) assert.equal((await checkRateLimit('net:x', opts, t)).ok, true);
  const blocked = await checkRateLimit('net:x', opts, t);
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfter > 0 && blocked.retryAfter <= 600);
  assert.equal((await checkRateLimit('net:x', opts, t + 600000)).ok, true);
  assert.equal((await checkRateLimit('net:y', opts, t)).ok, true, 'other people are not affected');
});

test('who is asking: signed-in ID, or a hashed network address', () => {
  assert.equal(whoIsAsking(req(), { id: 'google:9' }), 'user:google:9');
  const a = whoIsAsking(req({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }));
  assert.match(a, /^net:[0-9a-f]{16}$/);
  assert.ok(!a.includes('203.0.113.7'), 'the raw address is never kept');
});

test('spend cap closes after the daily answers or tokens run out', async () => {
  _resetMemory();
  const opts = { answersPerDay: 2, tokensPerDay: 1000 };
  const t = Date.UTC(2026, 10, 30, 12);
  assert.equal((await checkSpendCap(opts, t)).ok, true);
  await recordSpend(300, t);
  assert.equal((await checkSpendCap(opts, t)).ok, true);
  await recordSpend(300, t);
  assert.equal((await checkSpendCap(opts, t)).ok, false, '2 answers used');
  _resetMemory();
  await recordSpend(1200, t);
  assert.equal((await checkSpendCap(opts, t)).ok, false, 'tokens used up');
  assert.equal((await checkSpendCap(opts, t + 86400000)).ok, true, 'opens again the next day');
});

test('analytics only counts known events, per day', async () => {
  _resetMemory();
  const t = Date.UTC(2026, 10, 30, 12);
  await track('page_view', t);
  await track('page_view', t);
  await track('someone@example.com', t);
  const [today] = await countsForDays(1, t);
  assert.equal(today.page_view, 2);
  assert.equal(Object.keys(today).some((k) => k.includes('@')), false);
});

test('OWNER_TOKEN: on Vercel only the exact long token counts as the owner', async () => {
  const { tokenAllowed } = await import('../lib/insights.js');
  const before = { v: process.env.VERCEL, t: process.env.OWNER_TOKEN };
  process.env.VERCEL = '1';
  process.env.OWNER_TOKEN = 'a'.repeat(32);
  assert.equal(tokenAllowed(req({ authorization: `Bearer ${'a'.repeat(32)}` })), true);
  assert.equal(tokenAllowed(req({ authorization: 'Bearer laptop' })), false);
  assert.equal(tokenAllowed(req({})), false);
  process.env.OWNER_TOKEN = 'short';
  assert.equal(tokenAllowed(req({ authorization: 'Bearer short' })), false, 'too short is never accepted');
  if (before.v === undefined) delete process.env.VERCEL; else process.env.VERCEL = before.v;
  if (before.t === undefined) delete process.env.OWNER_TOKEN; else process.env.OWNER_TOKEN = before.t;
});

test('the app never imports or links the Session 1 prototypes', async () => {
  const { readdir, readFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))).flat();
  for (const file of (await walk('app')).filter((f) => /\.(jsx?|tsx?)$/.test(f))) {
    assert.ok(!(await readFile(file, 'utf8')).includes('prototypes/'), `${file} must not use public/prototypes/`);
  }
});
