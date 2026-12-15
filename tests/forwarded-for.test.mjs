// The rate limit can't be dodged by sending a made-up address in X-Forwarded-For.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clientAddress, whoIsAsking } from '../lib/limits.js';

const req = (headers) => new Request('http://localhost/api/answer', { headers });

test('off Vercel, a spoofed X-Forwarded-For is ignored: every request counts as the same visitor', () => {
  const keys = ['1.1.1.1', '2.2.2.2', '3.3.3.3, 9.9.9.9'].map((ip) => whoIsAsking(req({ 'x-forwarded-for': ip }), null, {}));
  assert.equal(new Set(keys).size, 1);
  assert.equal(clientAddress(req({ 'x-forwarded-for': '1.1.1.1' }), {}), 'local');
});

test('on Vercel, the platform header decides who is asking', () => {
  const env = { VERCEL: '1' };
  assert.equal(clientAddress(req({ 'x-vercel-forwarded-for': '5.5.5.5', 'x-forwarded-for': '5.5.5.5' }), env), '5.5.5.5');
  assert.notEqual(whoIsAsking(req({ 'x-forwarded-for': '1.1.1.1' }), null, env), whoIsAsking(req({ 'x-forwarded-for': '2.2.2.2' }), null, env));
});

test('behind your own proxy, TRUST_PROXY=1 reads the header', () => {
  assert.equal(clientAddress(req({ 'x-forwarded-for': '7.7.7.7, 10.0.0.1' }), { TRUST_PROXY: '1' }), '7.7.7.7');
});

test('a signed-in person is counted by their account, whatever the headers say', () => {
  assert.equal(whoIsAsking(req({ 'x-forwarded-for': '1.1.1.1' }), { id: 'u1' }, {}), 'user:u1');
});
