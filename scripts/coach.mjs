// The evidence for the coach (.agents/skills/coach/SKILL.md): what your files already prove against the Final Project
// rubric (spec/rubric.md). It reads files only, never calls the AI, and changes nothing. Run: npm run coach
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { settings, showcase, agent } from '../app/config.js';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const read = async (f) => {
  try {
    return await readFile(path.join(root, f), 'utf8');
  } catch {
    return '';
  }
};

// Table rows that hold something: a real row has text in its second cell.
export function filledRows(md, heading) {
  const part = heading ? md.split(heading)[1]?.split(/\n## /)[0] || '' : md;
  return part.split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l)).slice(1).filter((l) => (l.split('|')[2] || '').trim()).length;
}

export function liveLink(log) {
  const m = log.match(/Live link:\s*(https?:\/\/\S+)/);
  return m ? m[1] : '';
}

export async function evidence() {
  const log = await read('log/course-log.md');
  const feedback = await read('log/user-feedback.md');
  const prd = await read('log/prd.md');
  const demo = await read('log/demo.md');
  const video = await read('log/demo-video.md');
  let score = null;
  try {
    score = JSON.parse(await read('evals/score.json'));
  } catch {}
  return {
    product: settings.productName,
    archetype: agent.archetype,
    actions: agent.actions.map((a) => a.id),
    liveLink: liveLink(log),
    eval: score ? `${score.verdict}: ${score.passed} of ${score.total} pass (${score.rate}%, needed ${score.neededRate}%), ${score.mustNeverFailures} must-never failures, scored ${score.scoredAt.slice(0, 10)}` : 'not scored yet (npm run eval)',
    realUsers: filledRows(feedback, '## Watching people use it'),
    changesFromFeedback: filledRows(feedback, '## Changes I made because of this'),
    prdWritten: /^##? ?1\.|Summary:/m.test(prd) && prd.length > 1500,
    demoScript: demo.split('\n').filter((l) => l.trim() && !l.startsWith('#')).length > 8,
    demoVideo: showcase.demoVideoUrl || (video.match(/- Link:[ \t]*(\S+)/) || [])[1] || '',
    completionPagePublic: showcase.public,
  };
}

// Three lines for every pull request (CI puts them on top of the summary): how far along, what is shown, what is next.
// The full score against spec/rubric.md still comes from the coach skill ("Coach").
export function verdict(e) {
  const checks = [
    ['a live link', Boolean(e.liveLink), 'put your live link in log/course-log.md (Live link: https://...)'],
    ['the eval passes', /^PASS/.test(e.eval), 'run npm run eval until it passes, then commit evals/score.json'],
    ['real people used it', e.realUsers >= 2, 'watch two people use it and log it in log/user-feedback.md'],
    ['a change from feedback', e.changesFromFeedback >= 1, 'make one change because of what people did, and log it'],
    ['a PRD', e.prdWritten, 'ask your coding agent for Lab 11 to extract log/prd.md'],
    ['a demo script and video', e.demoScript && Boolean(e.demoVideo), 'write log/demo.md and add the 90-second video link'],
  ];
  const done = checks.filter((c) => c[1]);
  const next = checks.find((c) => !c[1]);
  return [
    `Coach verdict: ${done.length} of ${checks.length} demo-day checks shown.`,
    `Shown: ${done.map((c) => c[0]).join(', ') || 'nothing yet'}.`,
    next ? `Next: ${next[2]}.` : 'Next: rehearse the 3-minute demo once, out loud, with a timer.',
  ];
}

// A rubric line from the files alone, for the three cards a file can prove (spec/rubric.md, 0 to 4 each).
// Problem and Bet need a person to judge them: the coach skill scores all five.
export function rubricLine(e) {
  const live = e.liveLink ? (e.actions?.length ? 3 : 2) : 0;
  const trust = /^PASS/.test(e.eval) ? 3 : /^FAIL/.test(e.eval) ? 1 : 0;
  const users = e.realUsers >= 5 && e.changesFromFeedback >= 1 ? 4 : e.realUsers >= 2 ? (e.changesFromFeedback >= 1 ? 3 : 2) : e.realUsers >= 1 ? 1 : 0;
  return `Rubric from your files: Live and working ${live}/4, Trust ${trust}/4, Real users ${users}/4. Problem and Bet: say "Coach" for the full score.`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const e = await evidence();
  if (process.argv.includes('--verdict')) {
    console.log([...verdict(e), rubricLine(e)].join('\n'));
    process.exit(0);
  }
  const rows = Object.entries(e).map(([k, v]) => `| ${k} | ${Array.isArray(v) ? v.join(', ') || 'none' : v === '' ? 'missing' : v} |`);
  console.log(['| Evidence | Value |', '|---|---|', ...rows].join('\n'));
  console.log('\nThe coach scores this against spec/rubric.md. Say "Coach" to your coding agent.');
}
