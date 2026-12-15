import { features, limits } from '../../config';
import { track } from '../../../lib/analytics.js';
import { store } from '../../../lib/store.js';
import { friendly } from '../../../lib/friendly.js';

export const runtime = 'nodejs';

// Saves a thumbs up or down and an optional comment. No name, no email, no IP address.
// A comment arrives as a second entry (followUp), so the thumbs are only counted once.
async function handlePOST(request) {
  if (!features.feedback) return Response.json({ error: 'Feedback is off.' }, { status: 404 });
  let body = {};
  try {
    body = await request.json();
  } catch {}
  const vote = body.vote === 'up' ? 'up' : body.vote === 'down' ? 'down' : null;
  if (!vote) return Response.json({ error: 'Pick thumbs up or down.' }, { status: 400 });
  const entry = {
    at: new Date().toISOString(),
    vote,
    comment: String(body.comment || '').trim().slice(0, 500),
    answerId: String(body.id || '').slice(0, 40),
    mode: body.mode === 'ai' ? 'ai' : 'sample',
  };
  try {
    await store.push('feedback', entry, 500, limits.keepDays * 86400);
    if (features.analytics && !body.followUp) await track(vote === 'up' ? 'feedback_up' : 'feedback_down');
    return Response.json({ ok: true });
  } catch (err) {
    console.error('Could not save feedback:', err?.message || err);
    return Response.json({ error: 'Thanks. Your feedback could not be saved right now.' }, { status: 503 });
  }
}

export const POST = friendly(handlePOST);
