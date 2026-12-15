import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filledRows, liveLink } from '../scripts/coach.mjs';

test('the coach counts only filled rows, under the right heading', () => {
  const md = '## Watching people use it\n\n| Date | Who | Task |\n|---|---|---|\n| 1 Dec | Baker | Check a jar |\n|  |  |  |\n\n## Changes I made because of this\n\n| Date | What |\n|---|---|\n|  |  |\n';
  assert.equal(filledRows(md, '## Watching people use it'), 1);
  assert.equal(filledRows(md, '## Changes I made because of this'), 0);
});

test('the coach finds the live link in the course log', () => {
  assert.equal(liveLink('## My links\n- Live link: https://loafly.vercel.app\n'), 'https://loafly.vercel.app');
  assert.equal(liveLink('- Live link:\n'), '');
});
