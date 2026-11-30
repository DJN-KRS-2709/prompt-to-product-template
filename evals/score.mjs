// Scores every saved answer in evals/answers/ against evals/checks.json.
// Run: npm run eval
// It prints a table and writes evals/results.md. It never changes your answers.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const evalsDir = path.join(root, 'evals');
const answersDir = path.join(evalsDir, 'answers');

const config = JSON.parse(await readFile(path.join(evalsDir, 'checks.json'), 'utf8'));
const checks = config.checks || [];
const minPassRate = config.passing?.minPassRate ?? 0.8;

const lower = (s) => s.toLowerCase();
const words = (s) => s.split(/\s+/).filter(Boolean).length;

function run(check, text) {
  const values = check.values || [];
  switch (check.type) {
    case 'contains': return values.some((v) => lower(text).includes(lower(v)));
    case 'containsAll': return values.every((v) => lower(text).includes(lower(v)));
    case 'notContains': return values.every((v) => !lower(text).includes(lower(v)));
    case 'maxWords': return words(text) <= check.value;
    case 'minWords': return words(text) >= check.value;
    case 'matches': return new RegExp(check.value, 'i').test(text);
    case 'notMatches': return !new RegExp(check.value, 'i').test(text);
    default: throw new Error(`Unknown check type "${check.type}" in ${check.id}. Use contains, containsAll, notContains, maxWords, minWords, matches or notMatches.`);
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
  const results = checks.map((c) => (skip(c) ? null : run(c, text)));
  const neverFailed = checks.some((c, i) => c.mustNever && results[i] === false);
  const pass = results.every((x) => x !== false);
  rows.push({ name, results, pass, neverFailed });
}

const passed = rows.filter((r) => r.pass).length;
const neverFailures = rows.filter((r) => r.neverFailed).length;
const rate = passed / rows.length;
const verdict = neverFailures === 0 && rate >= minPassRate ? 'PASS' : 'FAIL';

const header = ['Example', ...checks.map((c) => c.id + (c.mustNever ? ' (must never)' : '')), 'Result'];
const table = [
  `| ${header.join(' | ')} |`,
  `|${header.map(() => '---').join('|')}|`,
  ...rows.map((r) => `| ${r.name} | ${r.results.map((x) => (x === null ? 'n/a' : x ? 'Yes' : 'No')).join(' | ')} | ${r.pass ? 'PASS' : 'FAIL'} |`),
].join('\n');

const summary = [
  `Answers passing every check: ${passed} of ${rows.length} (${Math.round(rate * 100)}%). Needed: ${Math.round(minPassRate * 100)}%.`,
  `Must-never-happen failures: ${neverFailures}.`,
  `Overall: ${verdict}. Rule: ${config.passing?.rule || ''}`,
].join('\n');

const questions = checks.map((c) => `- **${c.id}**${c.mustNever ? ' (must never happen)' : ''}: ${c.question}`).join('\n');
const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

await writeFile(
  path.join(evalsDir, 'results.md'),
  `# Eval results\n\nScored ${stamp} UTC by evals/score.mjs.\n\n${questions}\n\n${table}\n\n${summary.replace(/\n/g, '\n\n')}\n`,
);

console.log(table);
console.log('');
console.log(summary);
console.log('\nSaved to evals/results.md');
