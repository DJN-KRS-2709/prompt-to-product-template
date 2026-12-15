// An unexpected error in an API route answers with JSON the screen can show, never a bare 500 page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { friendly, friendlyError } from '../lib/friendly.js';

test('a database error becomes a 503 with a plain message', async () => {
  const route = friendly(async () => { throw new Error('Database answered 401'); });
  const res = await route(new Request('http://localhost/api/answer', { method: 'POST' }));
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.code, 'store_down');
  assert.match(body.error, /can't reach its database/);
});

test('a refused connection to a wrong database address counts as the database being down', () => {
  const err = new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } });
  assert.equal(friendlyError(err).code, 'store_down');
});

test('any other error is a 500 with a plain message, and the route still answers JSON', async () => {
  const route = friendly(async () => { throw new Error('boom'); });
  const res = await route(new Request('http://localhost/api/answer'));
  assert.equal(res.status, 500);
  assert.equal((await res.json()).code, 'server_error');
});

test('a working route is untouched', async () => {
  const route = friendly(async () => Response.json({ ok: true }));
  assert.deepEqual(await (await route(new Request('http://localhost/'))).json(), { ok: true });
});
