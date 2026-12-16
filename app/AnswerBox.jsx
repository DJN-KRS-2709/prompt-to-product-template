'use client';

import { useEffect, useState } from 'react';
import MakeItYours, { readBrief } from './MakeItYours';
import { AgentSteps, PendingAction, PhotoAndVoice } from './AgentParts';

// What the screen says for each kind of problem. Every error has a next step.
const STATES = {
  sign_in: { title: 'Sign in first', action: 'signin' },
  rate_limited: { title: 'Slow down a little', action: null },
  cap_reached: { title: 'Closed for today', action: null },
  cap_unknown: { title: 'Short break', action: 'retry' },
  ai_failed: { title: 'No answer this time', action: 'retry' },
  store_down: { title: "Can't reach the database", action: 'retry' },
  server_error: { title: 'Something went wrong', action: 'retry' },
  network: { title: 'You seem to be offline', action: 'retry' },
  empty: { title: 'Nothing to work on', action: null },
};

export default function AnswerBox({ settings, features, signedIn, examples, agent }) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const [image, setImage] = useState(null);
  const [brief, setBrief] = useState(null);

  useEffect(() => {
    if (features.analytics) {
      const send = (event) => fetch('/api/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event }), keepalive: true }).catch(() => {});
      send('page_view');
      // A return visit: this browser opened the product on an earlier day. Only the date is kept, in this browser.
      try {
        const today = new Date().toISOString().slice(0, 10);
        const last = localStorage.getItem('p2p-last-visit');
        if (last && last !== today) send('return_visit');
        localStorage.setItem('p2p-last-visit', today);
      } catch {}
    }
    if (features.accounts && features.saveHistory && signedIn) loadHistory();
    // After the first paint: the brief lives in this browser, so the server cannot render it.
    if (settings.allowBrowserBrief) Promise.resolve().then(() => applyBrief(readBrief()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadHistory() {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(data.items || []);
    } catch {}
  }

  async function ask() {
    setBusy(true);
    setResult(null);
    setCopied(false);
    try {
      const res = await fetch('/api/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, image, brief }),
      });
      let data;
      try {
        data = await res.json();
      } catch {
        data = { mode: 'error', code: 'ai_failed', error: 'The app sent back something it should not have. Try again.' };
      }
      setResult(data);
      if (data.answer && features.saveHistory && signedIn) loadHistory();
    } catch {
      setResult({ mode: 'error', code: 'network', error: 'Could not reach the app. Check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
    } catch {}
  }

  function applyBrief(b) {
    setBrief(b);
    setResult(null);
    if (b?.example) setInput(b.example);
  }

  // The person approved or turned down the action the agent proposed. Only now does it run.
  async function decide(p, approved) {
    const res = await fetch('/api/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Only the id goes back. The server runs what it saved for that id, once (lib/agent/pending.js).
      body: JSON.stringify({ decision: { approvalId: p.approvalId, approved } }),
    });
    let data;
    try {
      data = await res.json();
    } catch {
      data = { error: 'Could not reach the app. Nothing was sent.' };
    }
    setResult((r) => ({
      ...r,
      pending: [],
      steps: [...(r.steps || []).filter((s) => s.summary !== 'waiting for your approval'), ...(data.steps || [])],
      outcome: data.error || data.outcome?.error || data.answer || data.outcome?.note || (approved ? 'Done.' : 'Turned down. Nothing was done.'),
    }));
  }

  const state = result?.error ? STATES[result.code] || STATES.ai_failed : null;
  const tooLong = input.length > settings.maxInputChars;

  return (
    <>
      {settings.allowBrowserBrief && <MakeItYours brief={brief} onChange={applyBrief} />}
      <section className="card">
        {examples.length > 0 && !brief && (
          <div className="examples">
            <span className="label">Try an example</span>
            <div className="chips">
              {examples.map((e) => (
                <button key={e.name} type="button" className="chip" onClick={() => setInput(e.input)}>
                  {e.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <label htmlFor="input" className="field-label">{brief ? `What ${brief.name} gets from you` : settings.inputLabel}</label>
        <textarea
          id="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={brief ? 'Paste or type one real example. Change any names first.' : settings.placeholder}
          rows={9}
        />
        {agent.archetype === 'see' && <PhotoAndVoice image={image} onImage={setImage} onText={(t) => setInput((v) => (v ? `${v} ${t}` : t))} />}
        <div className="actions">
          <button type="button" className="btn brand" onClick={ask} disabled={busy || (!input.trim() && !image)}>
            {busy ? 'Working on it' : brief ? 'Run it' : settings.buttonLabel}
          </button>
          <span className={tooLong ? 'hint warn' : 'hint'}>
            {input.length} / {settings.maxInputChars} characters{tooLong ? '. Only the first part will be used.' : ''}
          </span>
        </div>

        {busy && <p className="notice" aria-live="polite">Working on it. This usually takes a few seconds.</p>}

        {state && (
          <div className="state" role="alert">
            <p className="state-title">{state.title}</p>
            <p>{result.error}</p>
            {state.action === 'retry' && (
              <button type="button" className="btn outline small" onClick={ask} disabled={busy}>Try again</button>
            )}
            {state.action === 'signin' && (
              <a className="btn outline small" href="/api/auth/signin">Sign in</a>
            )}
          </div>
        )}

        {result?.answer && (
          <div className="answer" aria-live="polite">
            <div className="answer-bar">
              <span className={result.mode === 'ai' ? 'badge ai' : 'badge'}>
                {result.mode === 'ai' ? 'AI answer' : 'Sample answer'}
              </span>
              <button type="button" className="btn outline small" onClick={copy}>
                {copied ? 'Copied' : 'Copy answer'}
              </button>
            </div>
            <div className="answer-text">{result.answer}</div>
            <AgentSteps steps={result.steps} />
            {(result.pending || []).map((p) => <PendingAction key={p.approvalId} pending={p} onDecide={decide} />)}
            {result.outcome && <p className="outcome" role="status">{result.outcome}</p>}
            {result.notice && <p className="notice">{result.notice}</p>}
            {result.trimmed && <p className="notice">Your input was longer than {settings.maxInputChars} characters, so only the first part was used.</p>}
            {features.feedback && <Feedback key={result.id} id={result.id} mode={result.mode} />}
          </div>
        )}
      </section>

      {features.accounts && features.saveHistory && signedIn && (
        <section className="card history">
          <div className="answer-bar">
            <span className="label">Your last answers</span>
            {history.length > 0 && (
              <button
                type="button"
                className="btn outline small"
                onClick={async () => {
                  await fetch('/api/history', { method: 'DELETE' });
                  setHistory([]);
                }}
              >
                Delete my answers
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="hint">Nothing saved yet. Your answers show up here, for you only.</p>
          ) : (
            <ul className="history-list">
              {history.map((h) => (
                <li key={h.id}>
                  <details>
                    <summary>{new Date(h.at).toLocaleString()} · {h.input.slice(0, 60)}{h.input.length > 60 ? '…' : ''}</summary>
                    <div className="answer-text">{h.answer}</div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

function Feedback({ id, mode }) {
  const [vote, setVote] = useState(null);
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState('');

  async function send(v, text = '') {
    setVote(v);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, mode, vote: v, comment: text, followUp: Boolean(text) }),
      });
      const data = await res.json();
      setSent(data.ok ? (text ? 'Thanks, comment sent.' : 'Thanks.') : data.error || 'Could not send.');
    } catch {
      setSent('Could not send. Check your connection.');
    }
  }

  return (
    <div className="feedback">
      <span className="hint">Was this useful?</span>
      <button type="button" className={vote === 'up' ? 'chip on' : 'chip'} aria-pressed={vote === 'up'} onClick={() => send('up')}>Yes</button>
      <button type="button" className={vote === 'down' ? 'chip on' : 'chip'} aria-pressed={vote === 'down'} onClick={() => send('down')}>No</button>
      {vote && (
        <form
          className="feedback-comment"
          onSubmit={(e) => {
            e.preventDefault();
            if (comment.trim()) send(vote, comment);
          }}
        >
          <label htmlFor={`c-${id}`} className="hint">What would make it better? (optional, no names please)</label>
          <div className="actions">
            <input id={`c-${id}`} value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />
            <button type="submit" className="btn outline small" disabled={!comment.trim()}>Send</button>
          </div>
        </form>
      )}
      {sent && <p className="notice" aria-live="polite">{sent}</p>}
    </div>
  );
}
