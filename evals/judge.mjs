// The AI grader for checks only a careful reader can answer ("type": "judge" in evals/checks.json),
// and the spot-check file where you mark whether you agree with it.
// A judge check needs an AI Gateway key (AI_GATEWAY_API_KEY in .env.local). A grader that gives no verdict, or no key, counts as No.
// Every verdict is saved in evals/judgements.json, so running npm run eval again costs nothing unless an answer changed.
import { createHash } from 'node:crypto';

export const key = (name, checkId, text, source = '') => `${name}::${checkId}::${createHash('sha256').update(source ? `${source}\n---\n${text}` : text).digest('hex').slice(0, 12)}`;

// `source` is the input the answer responded to (the example or guardrail test). Without it the grader can't check a fact against the notes.
export function graderPrompt(check, text, source = '') {
  return [
    'You grade one answer from an AI product. Answer one yes or no question about it, strictly.',
    `Question: ${check.question}`,
    check.rubric ? `A yes means: ${check.rubric}` : '',
    source ? 'The input the answer responded to (use it to check facts):\n"""\n' + source.trim() + '\n"""' : '',
    // The app replaces customer names on purpose (skills/skill.md and lib/agent/redact.js). Without this line a grader reads that as a changed fact.
    source ? 'The app replaces every customer, company, account and code name from the input with "a customer" on purpose. "a customer" in place of such a name is not a changed, missing or invented fact.' : '',
    'Answer to grade:',
    '"""',
    text.trim(),
    '"""',
    'Reply in exactly two lines:',
    'Verdict: Yes or No',
    'Why: one short sentence that points at the words in the answer.',
  ].filter(Boolean).join('\n');
}

export function parseVerdict(reply) {
  const v = String(reply).match(/Verdict:\s*(yes|no)\b/i);
  const why = String(reply).match(/Why:\s*(.+)/i);
  if (!v) return null;
  return { pass: v[1].toLowerCase() === 'yes', why: why ? why[1].trim().slice(0, 200) : '' };
}

// The spot-check table: one row per AI-graded verdict. Your column survives every run.
const ROW = /^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(Yes|No)\s*\|[^|]*\|\s*(yes|no)?\s*\|\s*$/i;

export function readSpotChecks(md) {
  const out = {};
  for (const line of String(md || '').split('\n')) {
    const m = line.match(ROW);
    if (m && m[4]) out[`${m[1]}::${m[2]}`] = m[4].toLowerCase();
  }
  return out;
}

export function spotCheckFile(rows, mine) {
  const lines = rows.map((r) => `| ${r.name} | ${r.checkId} | ${r.pass ? 'Yes' : 'No'} | ${r.why.replace(/\|/g, '/')} | ${mine[`${r.name}::${r.checkId}`] || ''} |`);
  return [
    '# Spot-check the AI grader',
    '',
    'npm run eval writes one row for every answer the AI grader scored. Read the answer in evals/answers/, then write yes or no in the last column: would you give the same verdict? Check at least five rows. npm run eval keeps your column and tells you how often you agree.',
    '',
    'Trust a judge check only when you agree on at least 4 of 5. If you agree less, sharpen its question or "rubric" in evals/checks.json.',
    '',
    '| Answer | Check | Grader said | Why | I agree (yes or no) |',
    '|---|---|---|---|---|',
    ...lines,
    '',
  ].join('\n');
}

export function agreement(rows, mine) {
  let checked = 0;
  let agreed = 0;
  for (const r of rows) {
    const v = mine[`${r.name}::${r.checkId}`];
    if (!v) continue;
    checked += 1;
    if (v === 'yes') agreed += 1;
  }
  return { checked, agreed };
}
