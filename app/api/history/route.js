import { features, limits } from '../../config';
import { userFromRequest } from '../../../lib/session.js';
import { store } from '../../../lib/store.js';
import { friendly } from '../../../lib/friendly.js';

export const runtime = 'nodejs';

async function handleGET(request) {
  if (!features.accounts || !features.saveHistory) return Response.json({ items: [] });
  const user = userFromRequest(request);
  if (!user) return Response.json({ error: 'Sign in to see your answers.' }, { status: 401 });
  try {
    return Response.json({ items: await store.list(`history:${user.id}`, limits.historyItems) });
  } catch (err) {
    console.error('Could not read history:', err?.message || err);
    return Response.json({ error: 'Your saved answers could not be loaded right now.' }, { status: 503 });
  }
}

// "Delete my answers": people can remove everything the app saved about them.
async function handleDELETE(request) {
  const user = userFromRequest(request);
  if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 });
  await store.del(`history:${user.id}`);
  return Response.json({ ok: true });
}

export const GET = friendly(handleGET);

export const DELETE = friendly(handleDELETE);
