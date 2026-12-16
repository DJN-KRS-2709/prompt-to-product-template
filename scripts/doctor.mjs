// Shows which features are on and what each one still needs. It never prints a secret, only whether it is set.
// Run: npm run doctor
// It reads .env.local on your laptop. For the live app, compare with Vercel: Project, Settings, Environment Variables.
import { readFile } from 'node:fs/promises';
import { settings, features, limits, agent } from '../app/config.js';
import { liveLink } from './coach.mjs';

const has = (k) => Boolean(process.env[k]);
const set = (k) => `${k} ${has(k) ? 'is set' : 'is missing'}`;
const lines = [];
// The first word says what the line means, so nothing missing ever reads as ready:
// ON = on and ready. TODO = on, but something it needs is missing. NOTE = fine on your laptop, check it on the live link. off = switched off.
const LABEL = { on: 'ON  ', todo: 'TODO', note: 'NOTE', off: 'off ' };
const row = (name, state, needs, note = '') => lines.push(`${LABEL[state]}  ${name.padEnd(14)} ${state === 'off' ? '' : needs}${note && state !== 'off' ? ` ${note}` : ''}`.trimEnd());
const sw = (on, ready = true) => (!on ? 'off' : ready ? 'on' : 'todo');
lines.push('ON = on and ready. TODO = on, but something is missing. NOTE = fine on your laptop, check it on the live link. off = switched off.', '');

const db = has('KV_REST_API_URL') || has('UPSTASH_REDIS_REST_URL');

// The live link from log/course-log.md, opened from here: does it still show the "No database connected yet" warning?
async function checkLive() {
  let link = '';
  try {
    link = liveLink(await readFile('log/course-log.md', 'utf8'));
  } catch {}
  if (!link) return ['note', 'no live link in log/course-log.md yet (Live link: https://...).'];
  try {
    const res = await fetch(link, { signal: AbortSignal.timeout(10000), redirect: 'follow' });
    const html = await res.text();
    if (!res.ok) return ['todo', `${link} answered ${res.status}. Open it yourself and check.`];
    return html.includes('No database connected yet')
      ? ['todo', `${link} shows "No database connected yet": add the database (Lab 0, step 5), Redeploy, then run npm run doctor again.`]
      : ['on', `${link} is up and shows no database warning.`];
  } catch {
    return ['note', `could not open ${link} from here. Open it yourself and look for "No database connected yet" at the top.`];
  }
}
row('database', db ? 'on' : 'note', db ? 'connected: every server copy shares approvals, limits and saved answers.' : 'not set here. Fine on a laptop. On your live link, a warning at the top means it is missing: Vercel, your project, Storage, Upstash for Redis, free plan, Connect Project (Lab 0).');
const [liveState, liveText] = await checkLive();
row('live link', liveState, liveText);
row('real AI', !settings.useRealAI ? 'off' : has('AI_GATEWAY_API_KEY') ? 'on' : 'note', has('AI_GATEWAY_API_KEY') ? 'laptop key is set.' : 'on your live link it signs in on its own. On this computer there is no AI_GATEWAY_API_KEY in .env.local, so answers here are sample answers.', `Model: ${process.env.AI_GATEWAY_MODEL || settings.model}.`);
row('agent', 'on', `${agent.archetype}: looks things up in data/${has('DATA_SHEET_CSV_URL') ? ' and your Google Sheet' : ''}. Actions: ${agent.actions.map((a) => a.id).join(', ') || 'none'}, each after a person approves. ${has('ACTION_WEBHOOK_URL') ? 'ACTION_WEBHOOK_URL is set: approved actions are sent.' : 'ACTION_WEBHOOK_URL is missing: approved actions are a dry run.'}`);
row('make it yours', sw(settings.allowBrowserBrief), 'the screen lets anyone try their own problem (real AI on the live link, sample answers here without a key). Lab 3 switches it off.');
const provider = (process.env.AUTH_PROVIDER || 'github').toLowerCase();
const idKey = provider === 'google' ? 'AUTH_GOOGLE_ID' : 'AUTH_GITHUB_ID';
const secretKey = provider === 'google' ? 'AUTH_GOOGLE_SECRET' : 'AUTH_GITHUB_SECRET';
const authReady = has(idKey) && has(secretKey) && has('AUTH_SECRET');
row('accounts', features.accounts ? (authReady ? 'on' : 'todo') : 'off', `provider ${provider}. ${set(idKey)}, ${set(secretKey)}, ${set('AUTH_SECRET')}. Without them, your laptop uses a test sign-in and the live link refuses sign-in.`);
row('requireSignIn', sw(features.accounts && features.requireSignIn), 'only signed-in people get answers.');
row('saveHistory', !(features.accounts && features.saveHistory) ? 'off' : db ? 'on' : 'note', db ? 'database is set.' : 'no database: kept in memory, lost on restart. Add Upstash Redis in Vercel, Storage.', `Keeps ${limits.historyItems} answers for ${limits.keepDays} days.`);
row('rateLimit', !features.rateLimit ? 'off' : db ? 'on' : 'note', `${limits.answersPerWindow} answers per ${limits.windowMinutes} minutes per person.${db ? '' : ' Needs the database on Vercel to count across server copies.'}`);
row('spendCap', !features.spendCap ? 'off' : db ? 'on' : 'note', `${limits.answersPerDay} answers and ${limits.tokensPerDay} tokens per day for the whole app.${db ? '' : ' Needs the database on Vercel.'}`);
row('feedback', !features.feedback ? 'off' : db ? 'on' : 'note', db ? 'saved in the database.' : 'saved in memory only until you add the database.');
row('traces', !features.traces ? 'off' : db ? 'on' : 'note', `time, tokens and cost per answer, 7 days.${db ? '' : ' Kept in memory until you add the database.'}`);
row('analytics', !features.analytics ? 'off' : db ? 'on' : 'note', db ? 'counts saved in the database.' : 'counts in memory only until you add the database.');
lines.push('');
lines.push(`Insights: /insights on your laptop. On the live link: accounts on and OWNER_EMAILS ${has('OWNER_EMAILS') ? 'is set' : 'set on Vercel'}, or OWNER_TOKEN for npm run insights (${has('OWNER_TOKEN') ? 'set here' : 'not set here'}). OWNER_TOKEN also lets npm run answers past sign-in and the rate limit.`);
if (features.requireSignIn && !features.accounts) lines.push('Warning: requireSignIn is on but accounts is off, so it does nothing.');
if (features.saveHistory && !features.accounts) lines.push('Warning: saveHistory needs accounts on, so it does nothing.');
console.log(lines.join('\n'));
