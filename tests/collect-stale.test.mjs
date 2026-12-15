// npm run answers removes saved answers whose example is gone, so the eval never scores a deleted example.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, copyFile, writeFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import os from 'node:os';
import path from 'node:path';

const run = promisify(execFile);
const here = path.join(path.dirname(new URL(import.meta.url).pathname), '..');

test('answers for deleted examples are removed, current ones are saved', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'collect-'));
  for (const d of ['app', 'evals/answers', 'evals/guardrails', 'spec/examples']) await mkdir(path.join(dir, d), { recursive: true });
  await copyFile(path.join(here, 'app/config.js'), path.join(dir, 'app/config.js'));
  await copyFile(path.join(here, 'evals/collect.mjs'), path.join(dir, 'evals/collect.mjs'));
  await writeFile(path.join(dir, 'spec/examples/mine.md'), 'my notes\n');
  await writeFile(path.join(dir, 'evals/answers/launch-check.md'), 'old\n');
  await writeFile(path.join(dir, 'evals/answers/launch-check.actions.json'), '{}\n');
  await writeFile(path.join(dir, 'evals/answers/README.md'), 'keep\n');
  const server = createServer((req, res) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ mode: 'sample', answer: 'An answer', steps: [], pending: [] })); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    const { stdout } = await run('node', [path.join(dir, 'evals/collect.mjs'), `http://127.0.0.1:${server.address().port}`], { cwd: dir });
    assert.match(stdout, /launch-check\.md: removed/);
    const left = (await readdir(path.join(dir, 'evals/answers'))).sort();
    assert.deepEqual(left.filter((f) => f.endsWith('.md')), ['README.md', 'mine.md']);
    assert.ok(!left.includes('launch-check.actions.json'));
  } finally {
    server.close();
  }
});
