// Everything /insights shows, in one place. Used by the page and by `npm run insights`.
import { timingSafeEqual } from 'node:crypto';
import { features, limits } from '../app/config.js';
import { store, storeKind } from './store.js';
import { countsForDays } from './analytics.js';
import { checkSpendCap } from './limits.js';
import { onVercel } from './env.js';
import { listTraces } from './traces.js';

export async function getInsights(days = 7) {
  return {
    store: storeKind(),
    features,
    counts: features.analytics ? await countsForDays(days) : [],
    feedback: features.feedback ? await store.list('feedback', 100) : [],
    cap: features.spendCap ? await checkSpendCap(limits) : null,
    traces: features.traces ? await listTraces(20) : [],
  };
}

// For your own scripts (npm run answers, npm run insights): a long random OWNER_TOKEN, set on Vercel and in .env.local.
// On your laptop every request counts as yours.
export function tokenAllowed(request) {
  if (!onVercel()) return true;
  const want = process.env.OWNER_TOKEN || '';
  const got = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (want.length < 24 || got.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(want), Buffer.from(got));
}
