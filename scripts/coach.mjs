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

if (import.meta.url === `file://${process.argv[1]}`) {
  const e = await evidence();
  const rows = Object.entries(e).map(([k, v]) => `| ${k} | ${Array.isArray(v) ? v.join(', ') || 'none' : v === '' ? 'missing' : v} |`);
  console.log(['| Evidence | Value |', '|---|---|', ...rows].join('\n'));
  console.log('\nThe coach scores this against spec/rubric.md. Say "Coach" to your coding agent.');
}
