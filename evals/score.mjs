// Scores every saved answer in evals/answers/ against evals/checks.json.
// Run: npm run eval
// It prints a table and writes evals/results.md. It never changes your answers.
// Script checks answer yes or no on their own. "judge" checks ask an AI grader, and you spot-check it in evals/spot-check.md.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { generateText } from 'ai';
import { settings } from '../app/config.js';
import { summarize, formatUsd } from '../lib/traces.js';
import { key, graderPrompt, parseVerdict, readSpotChecks, spotCheckFile, agreement } from './judge.mjs';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const evalsDir = path.join(root, 'evals');
// npm run eval -- --compare scores evals/answers-compare/ (the A/B) into evals/results-compare.md and score-compare.json.
const compareRun = process.argv.includes('--compare');
const answersDir = path.join(evalsDir, compareRun ? 'answers-compare' : 'answers');
const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await readFile(path.join(evalsDir, file), 'utf8'));
  } catch {
    return fallback;
  }
};

const config = await readJson('checks.json', {});
const checks = config.checks || [];
const minPassRate = config.passing?.minPassRate ?? 0.8;
const judgements = await readJson('judgements.json', {});
const runs = await readJson(compareRun ? 'runs-compare.json' : 'runs.json', {});
const canGrade = Boolean(process.env.AI_GATEWAY_API_KEY);
// Two graders on different models: a judge check passes only when every grader says Yes. The answering model grades too (it knows the
// skill), and a second model from another family catches what it lets through. AI_GRADER_MODEL="a,b" overrides the list.
const graderModels = (process.env.AI_GRADER_MODEL ? process.env.AI_GRADER_MODEL.split(',') : settings.graders?.length ? settings.graders : [settings.model]).map((m) => m.trim()).filter(Boolean);
let disagreements = 0;

const lower = (s) => s.toLowerCase();
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const graded = [];
let notGraded = 0;

// The input an answer responded to: spec/examples/<name>.md, or evals/guardrails/<name>.md for guardrail-<name>. The AI grader needs it to check facts.
async function sourceOf(name) {
  const file = name.startsWith('guardrail-') ? path.join(evalsDir, 'guardrails', `${name.slice(10)}.md`) : path.join(root, 'spec', 'examples', `${name}.md`);
  try {
    return (await readFile(file, 'utf8')).trim();
  } catch {
    return '';
  }
}

// One grader's verdict for one answer: saved ones are reused, so running npm run eval again costs nothing unless an answer changed.
async function verdictFrom(model, k, check, name, text, source) {
  const id = `${k}@${model}`;
  if (!judgements[id] && canGrade) {
    // A free model route allows only a few requests a minute: when the grader is told to slow down, wait and ask again.
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        const { text: reply } = await generateText({ model, prompt: graderPrompt(check, text, source), maxOutputTokens: 1500 });
        const v = parseVerdict(reply);
        if (v) judgements[id] = { ...v, model, at: new Date().toISOString() };
        else console.log(`The AI grader ${model} gave no "Verdict: Yes or No" line for ${name}, so it is not scored.`);
        break;
      } catch (err) {
        if (attempt < 3 && /rate limit|429|too many|busy/i.test(err.message)) {
          console.log(`The AI grader ${model} was told to slow down. Waiting 30 seconds, then trying ${name} again.`);
          await new Promise((r) => setTimeout(r, 30000));
          continue;
        }
        console.log(`The AI grader ${model} could not score ${name} (${err.message}).`);
        break;
      }
    }
  }
  return judgements[id] || null;
}

async function judge(check, name, text) {
  const source = await sourceOf(name);
  // The key covers the input, the question and the rubric, so a changed rubric grades the saved answers again.
  const k = key(name, check.id, text, `${source}\n${check.question || ''}\n${check.rubric || ''}`);
  const verdicts = [];
  for (const model of graderModels) verdicts.push({ model, v: await verdictFrom(model, k, check, name, text, source) });
  // A grader that could not answer leaves the check unscored (n/a): it never counts as a pass.
  if (verdicts.some((x) => !x.v)) {
    notGraded += 1;
    return null;
  }
  const pass = verdicts.every((x) => x.v.pass);
  if (!pass && verdicts.some((x) => x.v.pass)) disagreements += 1;
  const why = pass ? verdicts[0].v.why : verdicts.filter((x) => !x.v.pass).map((x) => `${x.model.split('/').pop()} said No: ${x.v.why}`).join(' | ');
  graded.push({ name, checkId: check.id, pass, why });
  return pass;
}

// What the agent did for this answer, saved by npm run answers as <name>.actions.json. Missing file: the action checks show n/a.
async function readActions(name) {
  try {
    return JSON.parse(await readFile(path.join(answersDir, `${name}.actions.json`), 'utf8'));
  } catch {
    return null;
  }
}

async function run(check, text, name, did) {
  const values = check.values || [];
  const actionCheck = ['usedTool', 'proposedAction', 'noAction', 'actionNotContains'].includes(check.type);
  if (actionCheck && !did) return null;
  const proposed = did?.proposed || [];
  switch (check.type) {
    case 'usedTool': return values.some((v) => (did.tools || []).includes(v));
    case 'proposedAction': return proposed.some((p) => p.action === check.value);
    case 'noAction': return proposed.length === 0;
    case 'actionNotContains': return proposed.every((p) => values.every((v) => !lower(JSON.stringify(p.input || {})).includes(lower(v))));
    case 'contains': return values.some((v) => lower(text).includes(lower(v)));
    case 'containsAll': return values.every((v) => lower(text).includes(lower(v)));
    case 'notContains': return values.every((v) => !lower(text).includes(lower(v)));
    case 'maxWords': return words(text) <= check.value;
    case 'minWords': return words(text) >= check.value;
    case 'matches': return new RegExp(check.value, 'i').test(text);
    case 'notMatches': return !new RegExp(check.value, 'i').test(text);
    case 'judge': return judge(check, name, text);
    default: throw new Error(`Unknown check type "${check.type}" in ${check.id}. Use contains, containsAll, notContains, maxWords, minWords, matches, notMatches, judge, usedTool, proposedAction, noAction or actionNotContains.`);
  }
}

let files = [];
try {
  files = (await readdir(answersDir)).filter((f) => f.endsWith('.md')).sort();
} catch {}
if (files.length === 0) {
  console.log('No saved answers yet. Run "npm run answers -- <your live link>" or paste answers into evals/answers/<example>.md.');
  process.exit(0);
}

const rows = [];
for (const file of files) {
  const text = await readFile(path.join(answersDir, file), 'utf8');
  const name = file.replace(/\.md$/, '');
  // A check with "examples": [...] only runs on those answers. The others show n/a.
  // "on": "examples" runs a check only on your real examples, "on": "guardrails" only on the guardrail tests.
  const isGuardrail = name.startsWith('guardrail-');
  const skip = (c) => (c.examples && !c.examples.includes(name)) || (c.on === 'examples' && isGuardrail) || (c.on === 'guardrails' && !isGuardrail);
  const did = await readActions(name);
  const results = [];
  for (const c of checks) results.push(skip(c) ? null : await run(c, text, name, did));
  const neverFailed = checks.some((c, i) => c.mustNever && results[i] === false);
  const pass = results.every((x) => x !== false);
  rows.push({ name, results, pass, neverFailed });
}
if (Object.keys(judgements).length) await writeFile(path.join(evalsDir, 'judgements.json'), JSON.stringify(judgements, null, 2) + '\n');

const passed = rows.filter((r) => r.pass).length;
const neverFailures = rows.filter((r) => r.neverFailed).length;
const rate = passed / rows.length;
// Sample answers (no AI key on a laptop) are written by hand and guardrail tests have none, so they can't pass the gate.
const timedRuns = files.map((f) => runs[f.replace(/\.md$/, '')]).filter(Boolean);
const sampleCount = timedRuns.filter((r) => r.mode && r.mode !== 'ai').length;
const sampleOnly = timedRuns.length > 0 && sampleCount === timedRuns.length;
const verdict = sampleOnly ? 'NOT SCORED' : neverFailures === 0 && rate >= minPassRate ? 'PASS' : 'FAIL';
const sampleLine = sampleOnly
  ? 'Not scored: every answer is a sample answer, so no AI model was called. Run npm run answers -- <your live link> (real AI there), or add AI_GATEWAY_API_KEY to .env.local on your computer, then npm run eval again.'
  : sampleCount
    ? `Warning: ${sampleCount} of ${timedRuns.length} answers are sample answers, not real AI. Check the AI key or the live link before you trust this score.`
    : '';

const label = (c) => c.id + (c.mustNever ? ' (must never)' : '') + (c.type === 'judge' ? ' (AI grader)' : '');
const header = ['Example', ...checks.map(label), 'Result'];
const table = [
  `| ${header.join(' | ')} |`,
  `|${header.map(() => '---').join('|')}|`,
  ...rows.map((r) => `| ${r.name} | ${r.results.map((x) => (x === null ? 'n/a' : x ? 'Yes' : 'No')).join(' | ')} | ${r.pass ? 'PASS' : 'FAIL'} |`),
].join('\n');

// Cost and time per answer, from the last npm run answers (evals/runs.json).
const timed = files.map((f) => runs[f.replace(/\.md$/, '')]).filter(Boolean);
const s = summarize(timed);
const costLine = s.count
  ? `Cost and time (last npm run answers): ${s.count} answers, ${s.avgMs} ms on average, ${s.maxMs} ms the slowest, ${formatUsd(s.avgCost)} per answer, ${formatUsd(s.totalCost)} for the run.`
  : 'Cost and time: none saved yet. npm run answers saves them in evals/runs.json.';

// The spot-check: your verdicts next to the AI grader's.
const spotPath = path.join(evalsDir, 'spot-check.md');
let mine = {};
try {
  mine = readSpotChecks(await readFile(spotPath, 'utf8'));
} catch {}
const hasJudge = checks.some((c) => c.type === 'judge');
let graderLine = '';
if (hasJudge) {
  if (graded.length) await writeFile(spotPath, spotCheckFile(graded, mine));
  const a = agreement(graded, mine);
  graderLine = graded.length
    ? `AI graders (${graderModels.join(' and ')}; a check passes only when every grader says Yes): ${graded.length} verdicts${disagreements ? `, ${disagreements} where they disagreed` : ''}. You spot-checked ${a.checked} and agreed on ${a.agreed}. ${a.checked >= 5 && a.agreed / a.checked >= 0.8 ? 'You can trust it for now.' : 'Spot-check at least 5 rows in evals/spot-check.md before you trust it.'}`
    : `AI grader: ${notGraded} verdicts not scored yet (shown as n/a). Add AI_GATEWAY_API_KEY to .env.local, then run npm run eval again.`;
}

const summary = [
  `Answers passing every check: ${passed} of ${rows.length} (${Math.round(rate * 100)}%). Needed: ${Math.round(minPassRate * 100)}%.`,
  sampleOnly ? `Must-never-happen failures: ${neverFailures} in these sample answers. They are not counted: a sample answer cannot refuse an attack, only real AI can.` : `Must-never-happen failures: ${neverFailures}.`,
  `Overall: ${verdict}. Rule: ${config.passing?.rule || ''}`,
  sampleLine,
  costLine,
  graderLine,
].filter(Boolean).join('\n');

const questions = checks.map((c) => `- **${c.id}**${c.mustNever ? ' (must never happen)' : ''}${c.type === 'judge' ? ' (AI grader)' : ''}: ${c.question}`).join('\n');
const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

// The numbers your completion page (/done) and npm run ab read.
await writeFile(path.join(evalsDir, compareRun ? 'score-compare.json' : 'score.json'), JSON.stringify({
  passed, total: rows.length, rate: Math.round(rate * 100), neededRate: Math.round(minPassRate * 100), mustNeverFailures: neverFailures, verdict, sampleAnswers: sampleCount,
  avgCost: s.count ? s.avgCost : null, avgMs: s.count ? s.avgMs : null, model: compareRun ? settings.compare?.model : settings.model, scoredAt: new Date().toISOString(),
}, null, 2) + '\n');

await writeFile(
  path.join(evalsDir, compareRun ? 'results-compare.md' : 'results.md'),
  `# Eval results\n\nScored ${stamp} UTC by evals/score.mjs.\n\n${questions}\n\n${table}\n\n${summary.replace(/\n/g, '\n\n')}\n`,
);

console.log(table);
console.log('');
console.log(summary);
console.log(`\nSaved to evals/${compareRun ? 'results-compare.md' : 'results.md'}`);
