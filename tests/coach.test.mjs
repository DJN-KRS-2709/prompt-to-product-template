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

test('CI gets a three-line verdict that names the next step', async () => {
  const { verdict } = await import('../scripts/coach.mjs');
  const empty = verdict({ liveLink: '', eval: 'not scored yet', realUsers: 0, changesFromFeedback: 0, prdWritten: false, demoScript: false, demoVideo: '' });
  assert.equal(empty.length, 3);
  assert.match(empty[0], /0 of 6/);
  assert.match(empty[2], /live link/);
  const full = verdict({ liveLink: 'https://x.vercel.app', eval: 'PASS: 5 of 5', realUsers: 3, changesFromFeedback: 1, prdWritten: true, demoScript: true, demoVideo: 'https://v' });
  assert.match(full[0], /6 of 6/);
});

test('the PR comment adds a rubric line for the cards a file can prove', async () => {
  const { rubricLine } = await import('../scripts/coach.mjs');
  assert.match(rubricLine({ liveLink: '', eval: 'not scored yet', realUsers: 0, changesFromFeedback: 0, actions: [] }), /Live and working 0\/4, Trust 0\/4, Real users 0\/4/);
  assert.match(rubricLine({ liveLink: 'https://x.vercel.app', eval: 'PASS: 5 of 5', realUsers: 5, changesFromFeedback: 1, actions: ['send'] }), /Live and working 3\/4, Trust 3\/4, Real users 4\/4/);
});
