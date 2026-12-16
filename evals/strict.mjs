// Two rules that keep the score honest. Both are used by evals/score.mjs and checked in tests/strict-score.test.mjs.
// 1. An example or guardrail test with no saved answer is a miss: it fails, it is never left out of the count.
// 2. An AI grader that gave no verdict is a No: a judge check passes only when every grader said Yes.

// The answers a run should have: one per example in spec/examples/ (not the .sample-answer.md files)
// and one per guardrail test in evals/guardrails/, saved as guardrail-<name>.
export function expectedNames(exampleFiles = [], guardrailFiles = []) {
  const md = (f) => f.endsWith('.md') && !f.endsWith('.sample-answer.md') && f !== 'README.md';
  return [
    ...exampleFiles.filter(md).map((f) => f.replace(/\.md$/, '')),
    ...guardrailFiles.filter(md).map((f) => `guardrail-${f.replace(/\.md$/, '')}`),
  ].sort();
}

// Every name to score: the expected ones plus any other saved answer, so a missing answer gets a row of its own.
export function namesToScore(expected = [], answered = []) {
  return [...new Set([...expected, ...answered])].sort();
}

// The verdicts of every grader for one check on one answer: [{ model, v }] where v is { pass, why } or null.
export function combineVerdicts(verdicts) {
  const missing = verdicts.filter((x) => !x.v).map((x) => x.model);
  if (!verdicts.length) return { pass: false, missing: ['no grader'], disagreed: false };
  const pass = missing.length === 0 && verdicts.every((x) => x.v.pass);
  const disagreed = missing.length === 0 && !pass && verdicts.some((x) => x.v.pass);
  return { pass, missing, disagreed };
}

// One row of the table. `results` holds true, false or null (the check does not apply to this answer).
// No answer: the row fails, whatever the checks would have said.
export function makeRow({ name, results, checks, answered }) {
  if (!answered) return { name, results: checks.map(() => null), pass: false, neverFailed: false, missing: true };
  const neverFailed = checks.some((c, i) => c.mustNever && results[i] === false);
  return { name, results, pass: results.every((x) => x !== false), neverFailed, missing: false };
}
