// Shows which features are on and what each one still needs. It never prints a secret, only whether it is set.
// Run: npm run doctor
// It reads .env.local on your laptop. For the live app, compare with Vercel: Project, Settings, Environment Variables.
import { readFile } from 'node:fs/promises';
import { settings, features, limits, agent } from '../app/config.js';
import { liveLink } from './coach.mjs';

const has = (k) => Boolean(process.env[k]);
const set = (k) => `${k} ${has(k) ? 'is set' : 'is missing'}`;
const lines = [];
const row = (name, on, needs, note = '') => lines.push(`${on ? 'ON ' : 'off'}  ${name.padEnd(14)} ${on ? needs : ''}${note ? ` ${note}` : ''}`.trimEnd());

const db = has('KV_REST_API_URL') || has('UPSTASH_REDIS_REST_URL');

// The live link from log/course-log.md, opened from here: does it still show the "No database connected yet" warning?
async function checkLive() {
  let link = '';
  try {
    link = liveLink(await readFile('log/course-log.md', 'utf8'));
  } catch {}
  if (!link) return 'no live link in log/course-log.md yet (Live link: https://...).';
  try {
    const res = await fetch(link, { signal: AbortSignal.timeout(10000), redirect: 'follow' });
    const html = await res.text();
    if (!res.ok) return `${link} answered ${res.status}. Open it yourself and check.`;
    return html.includes('No database connected yet')
      ? `${link} shows "No database connected yet": add the database (Lab 0, step 5), Redeploy, then run npm run doctor again.`
      : `${link} is up and shows no database warning.`;
  } catch {
    return `could not open ${link} from here. Open it yourself and look for "No database connected yet" at the top.`;
  }
}
row('database', true, db ? 'connected: every server copy shares approvals, limits and saved answers.' : 'not set here. Fine on a laptop. On your live link, a warning at the top means it is missing: Vercel, your project, Storage, Upstash for Redis, free plan, Connect Project (Lab 0).');
row('live link', true, await checkLive());
row('real AI', settings.useRealAI, has('AI_GATEWAY_API_KEY') ? 'laptop key is set.' : 'on Vercel it signs in on its own. On your laptop it needs AI_GATEWAY_API_KEY.', `Model: ${process.env.AI_GATEWAY_MODEL || settings.model}.`);
row('agent', true, `${agent.archetype}: looks things up in data/${has('DATA_SHEET_CSV_URL') ? ' and your Google Sheet' : ''}. Actions: ${agent.actions.map((a) => a.id).join(', ') || 'none'}, each after a person approves. ${has('ACTION_WEBHOOK_URL') ? 'ACTION_WEBHOOK_URL is set: approved actions are sent.' : 'ACTION_WEBHOOK_URL is missing: approved actions are a dry run.'}`);
row('make it yours', settings.allowBrowserBrief, 'the screen lets anyone try their own problem with real AI. Lab 3 switches it off.');
const provider = (process.env.AUTH_PROVIDER || 'github').toLowerCase();
const idKey = provider === 'google' ? 'AUTH_GOOGLE_ID' : 'AUTH_GITHUB_ID';
const secretKey = provider === 'google' ? 'AUTH_GOOGLE_SECRET' : 'AUTH_GITHUB_SECRET';
row('accounts', features.accounts, `provider ${provider}. ${set(idKey)}, ${set(secretKey)}, ${set('AUTH_SECRET')}. Without them, your laptop uses a test sign-in and the live link refuses sign-in.`);
row('requireSignIn', features.accounts && features.requireSignIn, 'only signed-in people get answers.');
row('saveHistory', features.accounts && features.saveHistory, db ? 'database is set.' : 'no database: kept in memory, lost on restart. Add Upstash Redis in Vercel, Storage.', `Keeps ${limits.historyItems} answers for ${limits.keepDays} days.`);
row('rateLimit', features.rateLimit, `${limits.answersPerWindow} answers per ${limits.windowMinutes} minutes per person.${db ? '' : ' Needs the database on Vercel to count across server copies.'}`);
row('spendCap', features.spendCap, `${limits.answersPerDay} answers and ${limits.tokensPerDay} tokens per day for the whole app.${db ? '' : ' Needs the database on Vercel.'}`);
row('feedback', features.feedback, db ? 'saved in the database.' : 'saved in memory only until you add the database.');
row('traces', features.traces, `time, tokens and cost per answer, 7 days.${db ? '' : ' Kept in memory until you add the database.'}`);
row('analytics', features.analytics, db ? 'counts saved in the database.' : 'counts in memory only until you add the database.');
lines.push('');
lines.push(`Insights: /insights on your laptop. On the live link: accounts on and OWNER_EMAILS ${has('OWNER_EMAILS') ? 'is set' : 'set on Vercel'}, or OWNER_TOKEN for npm run insights (${has('OWNER_TOKEN') ? 'set here' : 'not set here'}). OWNER_TOKEN also lets npm run answers past sign-in and the rate limit.`);
if (features.requireSignIn && !features.accounts) lines.push('Warning: requireSignIn is on but accounts is off, so it does nothing.');
if (features.saveHistory && !features.accounts) lines.push('Warning: saveHistory needs accounts on, so it does nothing.');
console.log(lines.join('\n'));
