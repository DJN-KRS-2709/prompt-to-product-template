// Checks lib/store.js against a stand-in for the Upstash REST API (same commands, no account needed).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeUpstash } from './fake-upstash.mjs';

const fake = await startFakeUpstash('test-token');
process.env.KV_REST_API_URL = fake.url;
process.env.KV_REST_API_TOKEN = 'test-token';
const { store, storeKind } = await import('../lib/store.js');
after(() => fake.server.close());

test('uses the database when the two Vercel variables are set', async () => {
  assert.equal(storeKind(), 'database');
  assert.equal(await store.incr('n'), 1);
  assert.equal(await store.incr('n', 2), 3);
  assert.equal(await store.get('n'), '3');
  await store.push('h', { a: 1 }, 2);
  await store.push('h', { a: 2 }, 2);
  await store.push('h', { a: 3 }, 2);
  assert.deepEqual(await store.list('h'), [{ a: 3 }, { a: 2 }]);
  await store.del('h');
  assert.deepEqual(await store.list('h'), []);
  assert.ok([...fake.data.keys()].every((k) => k.startsWith('p2p:')), 'every key has the app prefix');
});

test('approvals held in the database run once', async () => {
  const { savePending, takePending } = await import('../lib/agent/pending.js');
  const id = await savePending({ mode: 'sample', action: 'send_note', input: { to: 'Mila' } });
  const first = await takePending(id);
  assert.equal(first.ok, true);
  assert.deepEqual(first.item.input, { to: 'Mila' });
  assert.equal((await takePending(id)).code, 'used');
});

test('a wrong token is an error, not silent data loss', async () => {
  process.env.KV_REST_API_TOKEN = 'wrong';
  const fresh = await import('../lib/store.js?wrong');
  await assert.rejects(() => fresh.store.incr('x'), /401/);
});
