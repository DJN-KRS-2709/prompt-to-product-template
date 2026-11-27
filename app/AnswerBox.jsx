'use client';

import { useState } from 'react';

export default function AnswerBox({ settings, examples }) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function ask() {
    setBusy(true);
    setResult(null);
    setCopied(false);
    try {
      const res = await fetch('/api/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      });
      setResult(await res.json());
    } catch {
      setResult({ mode: 'error', error: 'Could not reach the app. Check your connection and try again.' });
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

  return (
    <section className="card">
      {examples.length > 0 && (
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

      <label htmlFor="input" className="field-label">{settings.inputLabel}</label>
      <textarea
        id="input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={settings.placeholder}
        rows={9}
      />
      <div className="actions">
        <button type="button" className="btn brand" onClick={ask} disabled={busy || !input.trim()}>
          {busy ? 'Working on it' : settings.buttonLabel}
        </button>
        <span className="hint">{input.length} / 4000 characters</span>
      </div>

      {result?.error && <p className="error" role="alert">{result.error}</p>}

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
          {result.notice && <p className="notice">{result.notice}</p>}
          {result.trimmed && <p className="notice">Your input was longer than 4,000 characters, so only the first part was used.</p>}
        </div>
      )}
    </section>
  );
}
