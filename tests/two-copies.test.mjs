// Two server copies, one shared database. On Vercel a click can land on a different copy of the app than the one that
// showed the answer. Each copy here is its own Node process (its own memory), and both talk to one stand-in for the
// Upstash REST API, the way the Deploy button or Lab 0 connects it.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { startFakeUpstash } from './fake-upstash.mjs';

const run = promisify(execFile);
const COPY = fileURLToPath(new URL('./fixtures/copy.mjs', import.meta.url));
const fake = await startFakeUpstash('two-copies-token');
after(() => fake.server.close());

const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(KV_|UPSTASH_|VERCEL)/.test(k)));
const withDb = { ...clean, KV_REST_API_URL: fake.url, KV_REST_API_TOKEN: 'two-copies-token', VERCEL: '1' };
const noDb = { ...clean, VERCEL: '1' };

async function copy(env, ...args) {
  const { stdout } = await run(process.execPath, [COPY, ...args], { env });
  return JSON.parse(stdout.trim().split('\n').pop());
}

test('with the database: an approval made on copy A is approved on copy B, once', async () => {
  const { id } = await copy(withDb, 'save');
  const onB = await copy(withDb, 'take', id);
  assert.deepEqual(onB, { ok: true, code: null, status: 200, to: 'Mila' });
  const againOnA = await copy(withDb, 'take', id);
  assert.equal(againOnA.status, 409, 'a second approve on the other copy is refused');
});

test('with the database: the rate limit counts every copy', async () => {
  const a = await copy(withDb, 'rate', '6');
  const b = await copy(withDb, 'rate', '5');
  assert.deepEqual(a.results, [true, true, true, true, true, true]);
  assert.deepEqual(b.results, [true, true, true, true, false], 'the 11th answer is refused, even on another copy');
});

test('with the database: the spend cap counts every copy', async () => {
  await copy(withDb, 'spend', '2');
  await copy(withDb, 'spend', '1');
  const cap = await copy(withDb, 'cap');
  assert.equal(cap.answers, 3);
  assert.equal(cap.ok, false, 'the daily cap of 3 is reached across both copies');
});

test('with the database: no warning', async () => {
  assert.deepEqual(await copy(withDb, 'warn'), { kind: 'database', warning: '' });
});

test('without a database on Vercel: approvals fail closed (no Approve offered, Approve answers 503), and the app warns', async () => {
  const hold = await copy(noDb, 'hold');
  assert.equal(hold.held, 0, 'the proposal is not held for approval');
  assert.match(hold.notice, /approvals are off until this app has a database/);
  const { id } = await copy(noDb, 'save');
  const decide = await copy(noDb, 'decide', id);
  assert.deepEqual([decide.ok, decide.status, decide.code], [false, 503, 'no_database']);
  assert.match(decide.error, /Nothing was done/);
  const w = await copy(noDb, 'warn');
  assert.equal(w.kind, 'memory');
  assert.match(w.warning, /No database connected yet/);
  assert.match(w.warning, /Upstash Redis/);
});

test('database set but down: Approve answers 503 with a plain message, nothing runs, nothing throws', async () => {
  const deadDb = { ...clean, KV_REST_API_URL: 'http://127.0.0.1:9', KV_REST_API_TOKEN: 'x', VERCEL: '1' };
  const decide = await copy(deadDb, 'decide', 'act_' + 'a'.repeat(32));
  assert.deepEqual([decide.ok, decide.status, decide.code], [false, 503, 'store_down']);
  assert.match(decide.error, /can't reach its database/);
});

test('on a laptop without a database: approvals work (one copy, memory is fine)', async () => {
  const hold = await copy(clean, 'hold');
  assert.equal(hold.held, 1);
});

test('without a database on a laptop: no warning (one copy, memory is fine)', async () => {
  const w = await copy(clean, 'warn');
  assert.deepEqual(w, { kind: 'memory', warning: '' });
});
