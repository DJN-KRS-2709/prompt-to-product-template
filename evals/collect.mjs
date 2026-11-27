// Sends every example in spec/examples/ to your app and saves each answer in evals/answers/.
// Run: npm run answers -- https://your-app.vercel.app
// Without a link it uses http://localhost:3000 (your laptop, with npm run dev running).
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const examplesDir = path.join(root, 'spec', 'examples');
const answersDir = path.join(root, 'evals', 'answers');
const base = (process.argv[2] || process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');

const files = (await readdir(examplesDir)).filter((f) => f.endsWith('.md') && !f.endsWith('.sample-answer.md')).sort();
if (files.length === 0) {
  console.log('No examples in spec/examples/ yet.');
  process.exit(0);
}
await mkdir(answersDir, { recursive: true });

for (const file of files) {
  const input = (await readFile(path.join(examplesDir, file), 'utf8')).trim();
  try {
    const res = await fetch(`${base}/api/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input }),
    });
    const data = await res.json();
    if (!data.answer) {
      console.log(`${file}: no answer (${data.error || res.status})`);
      continue;
    }
    await writeFile(path.join(answersDir, file), data.answer.trim() + '\n');
    console.log(`${file}: saved (${data.mode === 'ai' ? 'AI answer' : 'sample answer'})`);
  } catch (err) {
    console.log(`${file}: could not reach ${base} (${err.message}). Paste the answer into evals/answers/${file} by hand instead.`);
  }
}
