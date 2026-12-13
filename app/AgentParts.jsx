'use client';

// The agent's working: what it looked up, the action it wants to take, and photo or voice input.
import { useState } from 'react';

export function AgentSteps({ steps }) {
  if (!steps?.length) return null;
  return (
    <details className="steps">
      <summary className="hint">What the agent did ({steps.length} {steps.length === 1 ? 'step' : 'steps'})</summary>
      <ol>
        {steps.map((s, i) => (
          <li key={i}>
            <span className="step-tool">{s.tool}</span> <span className="hint">{s.summary}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function PendingAction({ pending, onDecide }) {
  const [busy, setBusy] = useState('');
  async function go(approved) {
    setBusy(approved ? 'approve' : 'decline');
    await onDecide(pending, approved);
  }
  return (
    <div className="pending" role="group" aria-label={`Waiting for your approval: ${pending.label}`}>
      <p className="label">Waiting for your approval</p>
      <p className="pending-title">{pending.label}</p>
      <dl>
        {Object.entries(pending.input || {}).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{String(v)}</dd>
          </div>
        ))}
      </dl>
      <div className="actions">
        <button type="button" className="btn brand" disabled={Boolean(busy)} onClick={() => go(true)}>{busy === 'approve' ? 'Sending' : 'Approve'}</button>
        <button type="button" className="btn outline" disabled={Boolean(busy)} onClick={() => go(false)}>Turn down</button>
        <span className="hint">Nothing happens until you choose.</span>
      </div>
    </div>
  );
}

// Photos are shrunk in the browser to 1024 px JPEG before they leave the phone. Voice uses the browser's own dictation.
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

export function PhotoAndVoice({ image, onImage, onText }) {
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState('');

  function speak() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) return setNote('This browser has no dictation. Try Chrome or Safari, or type instead.');
    const rec = new Rec();
    rec.lang = navigator.language || 'en-US';
    rec.onresult = (e) => onText(Array.from(e.results).map((r) => r[0].transcript).join(' '));
    rec.onend = () => setListening(false);
    rec.onerror = () => { setListening(false); setNote('Could not hear that. Check the microphone, or type instead.'); };
    setListening(true);
    setNote('');
    rec.start();
  }

  return (
    <div className="media">
      <label className="btn outline small">
        {image ? 'Change photo' : 'Add a photo'}
        <input type="file" accept="image/*" capture="environment" hidden onChange={async (e) => e.target.files?.[0] && onImage(await shrink(e.target.files[0]))} />
      </label>
      <button type="button" className="btn outline small" onClick={speak} disabled={listening} aria-pressed={listening}>{listening ? 'Listening' : 'Speak'}</button>
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- a data URL preview, nothing to optimize */}
          <img src={image} alt="The photo you added" className="thumb" />
          <button type="button" className="btn outline small" onClick={() => onImage(null)}>Remove photo</button>
        </>
      )}
      {note && <p className="notice">{note}</p>}
    </div>
  );
}
