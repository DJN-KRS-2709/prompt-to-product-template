// The A/B: your model against your compare model (compare in app/config.js), on the same eval. Quality against cost, the way a PM decides it.
// 1. npm run answers -- <your live link>             (your model, evals/answers/)
// 2. npm run answers -- <your live link> --compare   (settings.compare.model, evals/answers-compare/)
// 3. npm run eval  and  npm run eval -- --compare
// 4. npm run ab    writes evals/ab.md
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const evalsDir = path.dirname(new URL(import.meta.url).pathname);
const read = async (f) => {
  try {
    return JSON.parse(await readFile(path.join(evalsDir, f), 'utf8'));
  } catch {
    return null;
  }
};

export function compareRuns(a, b) {
  const per1000 = (x) => (x.avgCost == null ? null : x.avgCost * 1000);
  const ratio = a.avgCost && b.avgCost ? b.avgCost / a.avgCost : null;
  const gain = b.rate - a.rate;
  let read = 'Same quality: keep your model, it costs less.';
  if (b.mustNeverFailures < a.mustNeverFailures) read = 'The compare model breaks fewer must-never rules. Fix your skill and guardrails first, then decide.';
  else if (gain > 0) read = `The compare model passes ${gain} points more${ratio ? `, at about ${Math.round(ratio)} times the cost` : ''}. Worth it only if those answers matter to the people using it.`;
  else if (gain < 0) read = 'Your model passes more of your checks. Keep it.';
  else if (ratio != null && ratio < 1) read = 'Same quality, and the compare model costs less. Worth trying on more examples before you switch.';
  return { gain, ratio, read, rows: [a, b].map((x) => ({ model: x.model, rate: x.rate, passed: `${x.passed} of ${x.total}`, never: x.mustNeverFailures, per1000: per1000(x), ms: x.avgMs })) };
}

const money = (n) => (n == null ? 'n/a' : `$${n.toFixed(2)}`);

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = await read('score.json');
  const b = await read('score-compare.json');
  if (!a || !b) {
    console.log('Run both evals first: npm run eval, then npm run eval -- --compare (see the steps at the top of evals/ab.mjs).');
    process.exit(0);
  }
  // Two runs of sample answers compare nothing: no model was called.
  const noModel = [a, b].filter((x) => x.verdict === 'NOT SCORED' || (x.sampleAnswers && x.sampleAnswers >= x.total));
  if (noModel.length) {
    const msg = '# A/B: not run\n\nNo AI model was called: at least one side is sample answers only. Run npm run answers -- <your live link> and npm run answers -- <your live link> --compare (real AI there), then both evals, then npm run ab.\n';
    await writeFile(path.join(evalsDir, 'ab.md'), msg);
    console.log(msg);
    process.exit(0);
  }
  const c = compareRuns(a, b);
  const table = ['| Model | Passing | Answers | Must-never failures | Cost per 1,000 answers | Time per answer |', '|---|---|---|---|---|---|',
    ...c.rows.map((r) => `| ${r.model} | ${r.rate}% | ${r.passed} | ${r.never} | ${money(r.per1000)} | ${r.ms == null ? 'n/a' : `${r.ms} ms`} |`)].join('\n');
  const out = `# A/B: your model against your compare model\n\n${table}\n\n${c.read}\n`;
  await writeFile(path.join(evalsDir, 'ab.md'), out);
  console.log(out);
}
