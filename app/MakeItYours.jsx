'use client';

// "Make it yours" (Lab 0): type your own problem and try it with real AI, before any file says it.
// The brief stays in this browser (localStorage) and in the share link (?b=). The server turns it into a skill for
// that one request (lib/agent/run.js, briefSkill). Lab 3 writes it into your files and switches this panel off.
import { useEffect, useState } from 'react';

const KEY = 'p2p-brief';
const FIELDS = [
  ['name', 'What it is called', 'Shift swap helper', 60],
  ['who', 'Who it is for', 'Nurses on my ward who need to swap a shift', 160],
  ['job', 'What it does, in one sentence', 'Reads a swap request and drafts the message to the people who could cover it', 300],
  ['good', 'What a good answer looks like', 'Three names who are free, a short friendly message, never more than 80 words', 300],
  ['example', 'One real example input (optional)', 'Paste a real request here, with names changed', 1500],
];

const encode = (b) => btoa(unescape(encodeURIComponent(JSON.stringify(b)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const decode = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));

export function readBrief() {
  try {
    const fromLink = new URLSearchParams(window.location.search).get('b');
    if (fromLink) {
      const b = decode(fromLink);
      localStorage.setItem(KEY, JSON.stringify(b));
      return b;
    }
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function briefMarkdown(b) {
  return [
    `# ${b.name}`,
    '',
    `Who it is for: ${b.who}`,
    `What it does: ${b.job}`,
    `What a good answer looks like: ${b.good}`,
    b.example ? `\nOne real example input:\n\n${b.example}` : '',
  ].join('\n').trim();
}

export default function MakeItYours({ brief, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(brief || {});
  const [copied, setCopied] = useState('');
  const ready = ['name', 'who', 'job'].every((k) => String(draft[k] || '').trim());
  // While your problem is live, it takes the place of the example's title (see .hero in globals.css).
  useEffect(() => {
    if (brief) document.body.dataset.brief = 'on';
    else delete document.body.dataset.brief;
  }, [brief]);

  // Your example input fills the box, so one click on Run it shows your problem working.
  function save() {
    const clean = Object.fromEntries(FIELDS.map(([k, , , max]) => [k, String(draft[k] || '').trim().slice(0, max)]));
    localStorage.setItem(KEY, JSON.stringify(clean));
    window.history.replaceState(null, '', `?b=${encode(clean)}`);
    onChange(clean);
    setOpen(false);
  }

  function clear() {
    localStorage.removeItem(KEY);
    window.history.replaceState(null, '', window.location.pathname);
    setDraft({});
    onChange(null);
  }

  async function copyText(text, what) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {}
  }

  return (
    <section className="card yours" aria-label="Make it yours">
      {brief && !open ? (
        <div className="yours-live">
          <p className="label">Live now with your problem</p>
          <h2>{brief.name}</h2>
          <p className="hint">{brief.job}</p>
          <div className="actions">
            <button type="button" className="btn outline small" onClick={() => { setDraft(brief); setOpen(true); }}>Change it</button>
            <button type="button" className="btn outline small" onClick={() => copyText(window.location.href, 'link')}>{copied === 'link' ? 'Link copied' : 'Copy share link'}</button>
            <button type="button" className="btn outline small" onClick={() => copyText(briefMarkdown(brief), 'brief')}>{copied === 'brief' ? 'Brief copied' : 'Copy brief for your coding agent'}</button>
            <button type="button" className="btn outline small" onClick={clear}>Back to the example</button>
          </div>
        </div>
      ) : (
        <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
          <summary><span className="label">Make it yours</span> <span className="hint">Type your own problem. On your live link it runs with real AI right away.</span></summary>
          <div className="yours-form">
            {FIELDS.map(([k, label, hint, max]) => (
              <label key={k} className="yours-field">
                <span className="field-label">{label}</span>
                {k === 'example' ? (
                  <textarea rows={4} maxLength={max} placeholder={hint} value={draft[k] || ''} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
                ) : (
                  <input maxLength={max} placeholder={hint} value={draft[k] || ''} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
                )}
              </label>
            ))}
            <div className="actions">
              <button type="button" className="btn brand" disabled={!ready} onClick={save}>Run it with my problem</button>
              <span className="hint">Stays in this browser and in the link. Leave out real names and private data.</span>
            </div>
          </div>
        </details>
      )}
    </section>
  );
}
