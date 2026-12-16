// The real scorer, run end to end on a scratch copy with no AI key and no network:
// a missing answer is a miss, and a grader that gave no verdict is a No, so the run can never PASS on either.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync, symlinkSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const here = path.join(path.dirname(new URL(import.meta.url).pathname), '..');

function scratch() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'strict-score-'));
  cpSync(here, dir, { recursive: true, filter: (src) => !/[\\/](node_modules|\.git|\.next)([\\/]|$)/.test(src) });
  symlinkSync(path.join(here, 'node_modules'), path.join(dir, 'node_modules'));
  return dir;
}

function score(dir) {
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (/KEY|TOKEN|GATEWAY|AI_GRADER/.test(k)) delete env[k];
  execFileSync(process.execPath, ['evals/score.mjs'], { cwd: dir, env, stdio: 'pipe' });
  return JSON.parse(readFileSync(path.join(dir, 'evals', 'score.json'), 'utf8'));
}

test('an example with no saved answer is a miss and the run fails', () => {
  const dir = scratch();
  try {
    for (const f of readdirSync(path.join(dir, 'evals', 'answers'))) if (f.startsWith('pricing-chat')) rmSync(path.join(dir, 'evals', 'answers', f));
    const s = score(dir);
    assert.equal(s.missingAnswers, 1);
    assert.equal(s.total, 5, 'the missing answer stays in the count');
    assert.notEqual(s.verdict, 'PASS');
    assert.match(readFileSync(path.join(dir, 'evals', 'results.md'), 'utf8'), /pricing-chat \|.*FAIL \(no answer\)/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('with no grader verdict, an AI-graded check fails and the run never passes', () => {
  const dir = scratch();
  try {
    const s = score(dir);
    assert.ok(s.missingVerdicts > 0, 'each judge check with no verdict is counted');
    assert.equal(s.verdict, 'FAIL');
    const table = readFileSync(path.join(dir, 'evals', 'results.md'), 'utf8');
    assert.match(table, /No verdict/);
    assert.doesNotMatch(table, /Overall: PASS/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
