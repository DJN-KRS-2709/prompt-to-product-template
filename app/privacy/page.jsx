import Link from 'next/link';
import { settings, features, limits, agent } from '../config';
import { PENDING_SECONDS } from '../../lib/agent/pending.js';

export const metadata = { title: `Privacy · ${settings.productName}` };

// This page writes itself from the switches in app/config.js, so it stays true when you change them.
// Read it before you send your link to anyone. Ask your AI coding tool to add anything your company requires.
export default function Privacy() {
  const keeps = [];
  if (features.accounts) keeps.push('Your name and email address from the sign-in provider, inside a signed cookie in your own browser. They are not saved in a database.');
  if (features.accounts && features.saveHistory) keeps.push(`If you are signed in: the first 300 characters of what you typed and the answer, for your last ${limits.historyItems} answers, for ${limits.keepDays} days. You can delete them at any time with "Delete my answers".`);
  if (features.feedback) keeps.push(`If you use "Was this useful?": your yes or no and your comment, without your name, for ${limits.keepDays} days.`);
  if (features.rateLimit) keeps.push('A counter of how many answers you asked for in the last few minutes. When you are not signed in, it uses a scrambled version of your network address that cannot be turned back into the address. It deletes itself after the time window.');
  if (agent.actions?.length) keeps.push(`When the app proposes an action for you to approve: the action, the text it would send${settings.useRealAI ? ', and the conversation so far, including what you typed' : ''}${settings.allowBrowserBrief ? ', and the Make it yours description, if you filled it in' : ''}, for ${PENDING_SECONDS / 60} minutes, ${process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL ? 'in the app\'s database' : 'on the server'}. It is deleted as soon as you approve or turn it down, or when the ${PENDING_SECONDS / 60} minutes run out. A marker with no content stays ${(PENDING_SECONDS * 2) / 60} minutes so the same approval can't run twice.`);
  if (features.traces) keeps.push('For each answer: how long it took, how many tokens it used and what it cost, for 7 days. Never what you typed and never the answer.');
  if (features.analytics) keeps.push('Daily totals, such as how many answers were shown today. They contain nothing about you.');

  return (
    <main className="page prose">
      <p className="label">Privacy</p>
      <h1 className="title">What {settings.productName} keeps</h1>
      <p className="lead">Short version: {keeps.length ? 'as little as it can.' : 'nothing about you.'}</p>

      <h2>What happens to what you type</h2>
      <p>
        {settings.useRealAI
          ? 'What you type is sent to an AI model through the Vercel AI Gateway to write the answer. Do not paste personal or confidential information.'
          : 'Right now the app shows sample answers. What you type is not sent to any AI model.'}
      </p>

      <h2>What the app keeps</h2>
      {keeps.length === 0 ? (
        <p>Nothing. No account, no saved answers, no tracking, no cookies.</p>
      ) : (
        <ul>{keeps.map((k) => <li key={k}>{k}</li>)}</ul>
      )}

      <h2>What the app never does</h2>
      <ul>
        <li>No advertising cookies and no tracking across other websites.</li>
        <li>No selling or sharing of what you type.</li>
      </ul>

      <h2>Questions or deletion</h2>
      <p>Ask the person who sent you this link. They built it and can delete anything it saved.</p>
      <p><Link href="/">Back to {settings.productName}</Link></p>
    </main>
  );
}
