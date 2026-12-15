import { settings, features } from '../config';
import { currentUser, isOwner } from '../../lib/session.js';
import { EVENTS, numbers } from '../../lib/analytics.js';
import { getInsights } from '../../lib/insights.js';
import { summarize, formatUsd } from '../../lib/traces.js';
import { listActions } from '../../lib/agent/actions.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: `Insights · ${settings.productName}`, robots: { index: false } };

const NAMES = {
  page_view: 'Visits', return_visit: 'Came back', answer_asked: 'Asked', answer_shown: 'Answers', answer_failed: 'AI errors', rate_limited: 'Slowed down',
  cap_reached: 'Cap hit', feedback_up: 'Useful', feedback_down: 'Not useful', signed_in: 'Sign-ins', action_approved: 'Approved', action_declined: 'Turned down',
};

// Lab 9 and Lab 10. Only you can open this page on the live link: sign in with an email listed in OWNER_EMAILS on Vercel.
export default async function Insights() {
  const user = features.accounts ? await currentUser() : null;
  if (!isOwner(user)) {
    return (
      <main className="page prose">
        <p className="label">Insights</p>
        <h1 className="title">Only for the owner</h1>
        <p>{features.accounts ? 'Sign in with the account listed in OWNER_EMAILS on Vercel.' : 'Switch on accounts (Lab 6) and add your email to OWNER_EMAILS on Vercel to open this page on the live link.'}</p>
      </main>
    );
  }

  let data = { store: 'memory', counts: [], feedback: [], cap: null, traces: [] };
  let problem = '';
  try {
    data = await getInsights(7);
  } catch (err) {
    problem = `Could not read the data: ${err?.message || err}`;
  }
  const { counts, feedback, cap } = data;
  const traces = data.traces || [];
  const sum = summarize(traces);
  let actions = [];
  try {
    actions = await listActions(20);
  } catch {}

  return (
    <main className="page prose wide">
      <p className="label">Insights · saved in {data.store === 'database' ? 'the database' : 'memory (resets on restart)'}</p>
      <h1 className="title">{"How it's going"}</h1>
      {problem && <p className="error">{problem}</p>}

      {features.analytics && (() => {
        const n = numbers(counts);
        return (
          <section aria-label="Your numbers, last 7 days">
            <h2>Your numbers, last 7 days</h2>
            <div className="numbers">
              <div><b>{n.visits}</b><small>Visits</small></div>
              <div><b>{n.answers}</b><small>Answers</small></div>
              <div><b>{n.upRate === null ? 'None yet' : `${n.upRate}%`}</b><small>Thumbs up{n.votes ? ` of ${n.votes}` : ''}</small></div>
              <div><b>{n.returns}</b><small>Came back</small></div>
            </div>
          </section>
        );
      })()}

      <h2>Last 7 days</h2>
      {!features.analytics ? (
        <p>Counts are off. Switch on <code>analytics</code> in app/config.js (Lab 9).</p>
      ) : (
        <div className="scroll">
          <table>
            <thead><tr><th>Day</th>{EVENTS.map((e) => <th key={e}>{NAMES[e]}</th>)}</tr></thead>
            <tbody>{counts.map((c) => <tr key={c.day}><td>{c.day}</td>{EVENTS.map((e) => <td key={e}>{c[e]}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}

      {cap && (
        <>
          <h2>{"Today's spend cap"}</h2>
          <p>{cap.answers} of {cap.answersPerDay} answers, {cap.tokens} of {cap.tokensPerDay} tokens.</p>
        </>
      )}

      <h2>Answers, step by step</h2>
      {!features.traces ? (
        <p>Traces are off. Switch on <code>traces</code> in app/config.js (Lab 5).</p>
      ) : traces.length === 0 ? (
        <p>No answers traced yet. Ask one on the screen, then reload this page.</p>
      ) : (
        <>
          <p>Last {sum.count} answers: {sum.avgMs} ms on average, {sum.maxMs} ms the slowest, {formatUsd(sum.avgCost)} per answer on average.</p>
          <ol className="trace-list">
            {traces.map((t) => (
              <li key={t.id}>
                <details>
                  <summary>{t.at.slice(0, 16).replace('T', ' ')} UTC · {t.mode === 'ai' ? t.model : 'sample'} · {t.ms} ms · {formatUsd(t.cost)}</summary>
                  <ol className="trace-steps">
                    {t.steps.map((s, i) => <li key={i}><b>{s.step}</b> {s.detail}{Number.isFinite(s.ms) ? ` · ${s.ms} ms` : ''}</li>)}
                  </ol>
                </details>
              </li>
            ))}
          </ol>
        </>
      )}

      <h2>Actions people approved</h2>
      {actions.length === 0 ? (
        <p>No approved actions yet. Which action ran and when shows here, never the message itself.</p>
      ) : (
        <ul className="feedback-list">
          {actions.map((a, i) => (
            <li key={i}><b>{a.action}</b> · {a.status === 'dry-run' ? 'dry run, nothing sent' : a.status} · {String(a.at).slice(0, 16).replace('T', ' ')} UTC</li>
          ))}
        </ul>
      )}

      <h2>Latest feedback</h2>
      {!features.feedback ? (
        <p>Feedback is off. Switch on <code>feedback</code> in app/config.js (Lab 9).</p>
      ) : feedback.length === 0 ? (
        <p>No feedback yet.</p>
      ) : (
        <ul className="feedback-list">
          {feedback.map((f, i) => (
            <li key={i}><b>{f.vote === 'up' ? 'Useful' : 'Not useful'}</b> · {f.at.slice(0, 16).replace('T', ' ')} UTC · {f.mode === 'ai' ? 'AI answer' : 'sample'}{f.comment ? `: ${f.comment}` : ''}</li>
          ))}
        </ul>
      )}
      <p className="hint">Copy what you see here into log/user-feedback.md, or ask your AI coding tool to run <code>npm run insights</code>.</p>
    </main>
  );
}
