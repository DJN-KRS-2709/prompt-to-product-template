'use client';

import { useState } from 'react';

// A first draft of the post for LinkedIn. You change it before you post it, and you post it yourself.
export default function CopyPost({ name, problem, video }) {
  const [done, setDone] = useState(false);
  async function copy() {
    const link = window.location.origin;
    const text = `I built ${name} from scratch in two weeks: ${problem}\n\nTry it: ${link}${video ? `\nThe 90-second demo: ${video}` : ''}\nHow I built it: ${link}/done`;
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
    } catch {}
  }
  return (
    <div className="actions">
      <button type="button" className="btn outline small" onClick={copy}>{done ? 'Copied' : 'Copy a draft post'}</button>
      <span className="hint">You edit it and post it yourself.</span>
    </div>
  );
}
