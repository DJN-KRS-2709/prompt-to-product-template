// Everything /insights shows, in one place. Used by the page and by `npm run insights`.
import { timingSafeEqual } from 'node:crypto';
import { features, limits } from '../app/config.js';
import { store, storeKind } from './store.js';
import { countsForDays } from './analytics.js';
import { checkSpendCap } from './limits.js';
import { onVercel } from './env.js';

export async function getInsights(days = 7) {
  return {
    store: storeKind(),
    features,
    counts: features.analytics ? await countsForDays(days) : [],
    feedback: features.feedback ? await store.list('feedback', 100) : [],
    cap: features.spendCap ? await checkSpendCap(limits) : null,
  };
}

// For `npm run insights`: a long random INSIGHTS_TOKEN, set on Vercel and in your .env.local.
export function tokenAllowed(request) {
  if (!onVercel()) return true;
  const want = process.env.INSIGHTS_TOKEN || '';
  const got = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (want.length < 24 || got.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(want), Buffer.from(got));
}
