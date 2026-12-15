// The privacy page has to list everything the app keeps. The approval record is one of those things.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PENDING_SECONDS } from '../lib/agent/pending.js';

const page = await readFile(new URL('../app/privacy/page.jsx', import.meta.url), 'utf8');
const pending = await readFile(new URL('../lib/agent/pending.js', import.meta.url), 'utf8');

test('the privacy page lists the approval record, for as long as the server keeps it', () => {
  assert.equal(PENDING_SECONDS, 15 * 60);
  assert.match(page, /PENDING_SECONDS/, 'the page reads the real keep time, so the two never drift apart');
  assert.match(page, /proposes an action for you to approve/);
  assert.match(page, /what you typed/);
  assert.match(page, /run twice/);
});

test('if the approval record keeps the conversation, the page says so', () => {
  assert.match(pending, /messages: result\.mode === 'ai' \? result\.messages/);
  assert.match(page, /conversation so far, including what you typed/);
});
