// Prints your app's counts and latest feedback, ready to paste into log/user-feedback.md.
// Run: npm run insights -- https://your-app.vercel.app
// The live link needs OWNER_TOKEN: the same long random value on Vercel and in .env.local. Your laptop needs none.
import { numbers } from '../lib/analytics.js';

const base = (process.argv[2] || process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
const headers = process.env.OWNER_TOKEN ? { Authorization: `Bearer ${process.env.OWNER_TOKEN}` } : {};

let data;
try {
  const res = await fetch(`${base}/api/insights`, { headers });
  data = await res.json();
  if (!res.ok) throw new Error(data.error || res.status);
} catch (err) {
  console.log(`Could not read insights from ${base}: ${err.message}`);
  const down = /fetch failed|ECONNREFUSED|ENOTFOUND/i.test(`${err.message} ${err.cause?.code || ''}`);
  if (down && /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(base)) console.log('Run npm run dev first: start the app in another terminal, wait until it says Ready, then run npm run insights again.');
  else if (down) console.log('Check the link, or run npm run dev first and leave the link off to read your laptop.');
  else console.log('On the live link, set OWNER_TOKEN on Vercel and in .env.local (the same value), then redeploy.');
  process.exit(1);
}

console.log(`# Insights from ${base}\n`);
console.log(`Saved in: ${data.store === 'database' ? 'the database' : 'memory (resets on restart)'}\n`);
if (data.counts.length) {
  const n = numbers(data.counts);
  console.log(`Your numbers, last ${data.counts.length} days: ${n.visits} visits, ${n.answers} answers, ${n.upRate === null ? 'no thumbs yet' : `${n.upRate}% thumbs up (of ${n.votes})`}, ${n.returns} came back.\n`);
  const keys = Object.keys(data.counts[0]).filter((k) => k !== 'day');
  console.log(`| Day | ${keys.join(' | ')} |`);
  console.log(`|---|${keys.map(() => '---').join('|')}|`);
  for (const c of data.counts) console.log(`| ${c.day} | ${keys.map((k) => c[k]).join(' | ')} |`);
} else {
  console.log('Counts are off (analytics: false in app/config.js).');
}
if (data.cap) console.log(`\nSpend cap today: ${data.cap.answers} of ${data.cap.answersPerDay} answers, ${data.cap.tokens} of ${data.cap.tokensPerDay} tokens.`);
console.log('\n## Feedback\n');
if (!data.features.feedback) console.log('Feedback is off (feedback: false in app/config.js).');
else if (!data.feedback.length) console.log('No feedback yet.');
else for (const f of data.feedback) console.log(`- ${f.at.slice(0, 16).replace('T', ' ')} UTC · ${f.vote === 'up' ? 'useful' : 'not useful'} · ${f.mode}${f.comment ? ` · "${f.comment}"` : ''}`);
