import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiErrorMessage } from '../lib/ai-errors.js';

test('a Gateway account without a card gets the payment hint, not a bare retry', () => {
  const msg = aiErrorMessage(new Error('To use free AI Gateway credit, add a credit card in the Vercel dashboard at https://vercel.com/team/~/ai-gateway?modal=add-credit-card.'));
  assert.match(msg, /payment method/);
});

test('an unknown error still reads as a plain retry', () => {
  assert.match(aiErrorMessage(new Error('socket hang up')), /Try again/);
});
