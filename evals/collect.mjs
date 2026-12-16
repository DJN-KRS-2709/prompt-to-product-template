// Sends every example in spec/examples/ and every guardrail test in evals/guardrails/ to your app,
// and saves each answer in evals/answers/ (guardrail answers are named guardrail-<name>.md).
// Next to each answer it saves what the agent did: <name>.actions.json (the tools it used, the action it proposed).
// Nothing is approved here, so no action ever runs during an eval.
// Run: npm run answers -- https://your-app.vercel.app
// Without a link it uses http://localhost:3000 (your laptop, with npm run dev running).
// With no AI key the app gives sample answers only: they never replace an answer already saved in evals/answers/.
// The A/B: npm run answers -- <link> --compare asks your compare model (app/config.js) instead, and saves in evals/answers-compare/.
// If sign-in or the rate limit is on, the live link needs OWNER_TOKEN: the same value on Vercel and in .env.local.
import { readFile, readdir, writeFile, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const examplesDir = path.join(root, 'spec', 'examples');
const guardrailsDir = path.join(root, 'evals', 'guardrails');
const args = process.argv.slice(2);
const compare = args.includes('--compare');
const { settings } = await import('../app/config.js');
const answersDir = path.join(root, 'evals', compare ? 'answers-compare' : 'answers');
const base = (args.find((a) => !a.startsWith('--')) || process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');

const list = async (dir, prefix) => {
  try {
    return (await readdir(dir)).filter((f) => f.endsWith('.md') && !f.endsWith('.sample-answer.md')).sort().map((f) => ({ dir, file: f, out: prefix + f }));
  } catch {
    return [];
  }
};
const files = [...(await list(examplesDir, '')), ...(await list(guardrailsDir, 'guardrail-'))];
if (files.length === 0) {
  console.log('No examples in spec/examples/ yet.');
  process.exit(0);
}
await mkdir(answersDir, { recursive: true });
// An answer whose example or guardrail test is gone (Lab 3 deletes the starter's examples) would still be scored. Remove it.
const keep = new Set(files.map((f) => f.out));
for (const f of await readdir(answersDir)) {
  const md = f.replace(/\.actions\.json$/, '.md');
  if (f !== 'README.md' && (f.endsWith('.md') || f.endsWith('.actions.json')) && !keep.has(md)) {
    await unlink(path.join(answersDir, f));
    console.log(`${f}: removed, its example is gone.`);
  }
}
// Time, tokens and cost for each answer, for the cost and time line in npm run eval.
const runsFile = path.join(root, 'evals', compare ? 'runs-compare.json' : 'runs.json');
const runs = {};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const exists = (p) => readFile(p).then(() => true, () => false);
// The app's stand-in when it has no AI key and no sample for this input. Never saved as an answer.
const NO_SAMPLE = /^Sample answer\. There is no sample written for this input yet/;
const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(base);
let kept = 0;
let unreachable = false;

for (const { dir, file: name, out: file } of files) {
  const input = (await readFile(path.join(dir, name), 'utf8')).trim();
  try {
    // A free model route allows only a few requests a minute. When the app says the AI is busy, wait a minute and ask again.
    let res;
    let data;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      res = await fetch(`${base}/api/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OWNER_TOKEN || 'laptop'}` },
        body: JSON.stringify(compare ? { input, model: settings.compare.model } : { input }),
      });
      data = await res.json();
      if (data.answer || !/busy/i.test(String(data.error)) || attempt === 3) break;
      console.log(`${file}: the AI is busy, waiting a minute, then asking again.`);
      await wait(60000);
    }
    if (!data.answer) {
      console.log(`${file}: no answer (${data.error || 'the AI wrote no answer text; if this repeats, raise maxOutputTokens in app/config.js'}). It counts as a fail in npm run eval.`);
      // An answer from an earlier run must not stand in for this one. In sample mode (no AI key) the saved answers stay as they are.
      if (data.mode !== 'sample') {
        await unlink(path.join(answersDir, file)).catch(() => {});
        await unlink(path.join(answersDir, file.replace(/\.md$/, '.actions.json'))).catch(() => {});
      }
      if (compare && /free tier|not on the free|payment|credit/i.test(String(data.error))) {
        console.log(`The compare model is ${settings.compare.model}. Pick another one the Gateway lets you use (vercel.com/ai-gateway/models), put its id and prices in compare in app/config.js, then run this again.`);
        break;
      }
      if (data.code === 'sign_in' || data.code === 'rate_limited') {
        console.log('Set OWNER_TOKEN on Vercel and in .env.local (the same long random value), redeploy, then run this again.');
        break;
      }
      continue;
    }
    // Without an AI key the app only has sample answers. They never replace an answer you already saved
    // (the starter's committed answers or your real AI answers), so npm run eval keeps its result.
    if (data.mode === 'sample' && NO_SAMPLE.test(data.answer.trim())) {
      console.log(`${file}: not saved. The app has no AI key and no sample answer for this example.`);
      continue;
    }
    if (data.mode === 'sample' && (await exists(path.join(answersDir, file)))) {
      console.log(`${file}: kept your saved answer. The app has no AI key, so it only gave a sample answer.`);
      kept += 1;
      continue;
    }
    await writeFile(path.join(answersDir, file), data.answer.trim() + '\n');
    const did = { tools: (data.steps || []).map((s) => s.tool), proposed: (data.pending || []).map((p) => ({ action: p.action, input: p.input })) };
    await writeFile(path.join(answersDir, file.replace(/\.md$/, '.actions.json')), JSON.stringify(did, null, 2) + '\n');
    if (data.usage) runs[file.replace(/\.md$/, '')] = { mode: data.mode, ...data.usage };
    console.log(`${file}: saved (${data.mode === 'ai' ? 'AI answer' : 'sample answer'})`);
  } catch (err) {
    if (/fetch failed|ECONNREFUSED|ENOTFOUND/i.test(`${err.message} ${err.cause?.code || ''}`)) {
      unreachable = true;
      console.log(`Could not reach ${base} (${err.message}).`);
      if (local) console.log('Run npm run dev first: start the app in another terminal, wait until it says Ready, then run npm run answers again.');
      else console.log('Check the link, or run npm run dev first and leave the link off to use your laptop.');
      break;
    }
    console.log(`${file}: could not reach ${base} (${err.message}). Paste the answer into evals/answers/${file} by hand instead.`);
  }
}
if (kept) console.log(`\nKept ${kept} saved answer${kept === 1 ? '' : 's'}: npm run eval scores the same answers as before. Add AI_GATEWAY_API_KEY (Lab 4) to save real answers.`);
if (unreachable) process.exitCode = 1;

if (Object.keys(runs).length) await writeFile(runsFile, JSON.stringify(runs, null, 2) + '\n');
