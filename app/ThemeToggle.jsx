'use client';

import { useSyncExternalStore } from 'react';

// Light or dark. It starts from the device setting, and remembers what the person picks in this browser.
const read = () => document.documentElement.dataset.theme || 'light';
const subscribe = (fn) => {
  window.addEventListener('themechange', fn);
  return () => window.removeEventListener('themechange', fn);
};

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => '');
  function flip() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {}
    window.dispatchEvent(new Event('themechange'));
  }
  if (!theme) return null;
  return (
    <button type="button" className="theme-toggle" onClick={flip} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
      {theme === 'dark' ? 'Light theme' : 'Dark theme'}
    </button>
  );
}
