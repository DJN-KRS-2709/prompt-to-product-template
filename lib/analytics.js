// Lab 9. Privacy-friendly counts: how many times something happened, per day. That's all.
// No cookies, no IDs, no IP addresses, no text people typed. You read the counts at /insights.
import { store } from './store.js';

export const EVENTS = ['page_view', 'return_visit', 'answer_asked', 'answer_shown', 'answer_failed', 'rate_limited', 'cap_reached', 'feedback_up', 'feedback_down', 'action_approved', 'action_declined', 'signed_in'];

// Session 4 opens with these four numbers, per product: visitors, answers, the thumbs up rate and return visits.
export function numbers(counts) {
  const sum = (e) => counts.reduce((n, c) => n + (Number(c[e]) || 0), 0);
  const up = sum('feedback_up');
  const votes = up + sum('feedback_down');
  return { visits: sum('page_view'), answers: sum('answer_shown'), upRate: votes ? Math.round((100 * up) / votes) : null, votes, returns: sum('return_visit') };
}

const day = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);

export async function track(event, now = Date.now()) {
  if (!EVENTS.includes(event)) return;
  try {
    await store.incr(`count:${day(now)}:${event}`, 1, 90 * 86400);
  } catch (err) {
    console.error('Could not save a count:', err?.message || err);
  }
}

export async function countsForDays(days = 7, now = Date.now()) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = day(now - i * 86400000);
    const values = await Promise.all(EVENTS.map((e) => store.get(`count:${d}:${e}`)));
    out.push({ day: d, ...Object.fromEntries(EVENTS.map((e, j) => [e, Number(values[j]) || 0])) });
  }
  return out;
}
