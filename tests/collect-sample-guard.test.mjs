// With no AI key, npm run answers never replaces saved answers with sample or placeholder text,
// and a missing dev server gets "run npm run dev first", not a bare "fetch failed".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, copyFile, writeFile, readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import os from 'node:os';
import path from 'node:path';

const run = promisify(execFile);
const here = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const NO_SAMPLE = 'Sample answer. There is no sample written for this input yet. Try one of the examples, or add AI_GATEWAY_API_KEY to .env.local for real AI.';

async function project() {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'collect-guard-'));
  for (const d of ['app', 'evals/answers', 'evals/guardrails', 'spec/examples', 'scripts', 'lib']) await mkdir(path.join(dir, d), { recursive: true });
  await copyFile(path.join(here, 'app/config.js'), path.join(dir, 'app/config.js'));
  await copyFile(path.join(here, 'evals/collect.mjs'), path.join(dir, 'evals/collect.mjs'));
  return dir;
}
const freePort = () => new Promise((r) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });

test('sample mode keeps saved answers, saves new samples, never saves the placeholder', async () => {
  const dir = await project();
  await writeFile(path.join(dir, 'spec/examples/launch-check.md'), 'launch notes\n');
  await writeFile(path.join(dir, 'spec/examples/mine.md'), 'my notes\n');
  await writeFile(path.join(dir, 'spec/examples/other.md'), 'other notes\n');
  await writeFile(path.join(dir, 'evals/answers/launch-check.md'), 'The committed real answer.\n');
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const { input } = JSON.parse(body);
      const answer = input === 'other notes' ? NO_SAMPLE : `Sample for ${input}`;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ mode: 'sample', answer, steps: [], pending: [] }));
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    const { stdout } = await run('node', [path.join(dir, 'evals/collect.mjs'), `http://127.0.0.1:${server.address().port}`], { cwd: dir, env: { ...process.env, AI_GATEWAY_API_KEY: '' } });
    assert.match(stdout, /launch-check\.md: kept your saved answer/);
    assert.match(stdout, /other\.md: not saved/);
    assert.equal(await readFile(path.join(dir, 'evals/answers/launch-check.md'), 'utf8'), 'The committed real answer.\n');
    assert.equal(await readFile(path.join(dir, 'evals/answers/mine.md'), 'utf8'), 'Sample for my notes\n');
    assert.ok(!(await readdir(path.join(dir, 'evals/answers'))).includes('other.md'));
  } finally {
    server.close();
  }
});

test('an AI answer still replaces a saved answer', async () => {
  const dir = await project();
  await writeFile(path.join(dir, 'spec/examples/launch-check.md'), 'launch notes\n');
  await writeFile(path.join(dir, 'evals/answers/launch-check.md'), 'old\n');
  const server = createServer((req, res) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ mode: 'ai', answer: 'A real answer', steps: [], pending: [] })); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    await run('node', [path.join(dir, 'evals/collect.mjs'), `http://127.0.0.1:${server.address().port}`], { cwd: dir });
    assert.equal(await readFile(path.join(dir, 'evals/answers/launch-check.md'), 'utf8'), 'A real answer\n');
  } finally {
    server.close();
  }
});

test('no dev server: answers says run npm run dev first and changes nothing', async () => {
  const dir = await project();
  await writeFile(path.join(dir, 'spec/examples/launch-check.md'), 'launch notes\n');
  await writeFile(path.join(dir, 'evals/answers/launch-check.md'), 'The committed real answer.\n');
  const port = await freePort();
  const err = await run('node', [path.join(dir, 'evals/collect.mjs'), `http://127.0.0.1:${port}`], { cwd: dir }).then(() => null, (e) => e);
  assert.ok(err, 'exits non-zero');
  assert.match(err.stdout, /Run npm run dev first/);
  assert.equal((err.stdout.match(/Could not reach/g) || []).length, 1);
  assert.equal(await readFile(path.join(dir, 'evals/answers/launch-check.md'), 'utf8'), 'The committed real answer.\n');
});

test('no dev server: insights says run npm run dev first', async () => {
  const port = await freePort();
  const err = await run('node', [path.join(here, 'scripts/insights.mjs'), `http://localhost:${port}`], { cwd: here }).then(() => null, (e) => e);
  assert.ok(err, 'exits non-zero');
  assert.match(err.stdout, /Run npm run dev first/);
  assert.doesNotMatch(err.stdout, /OWNER_TOKEN/);
});
