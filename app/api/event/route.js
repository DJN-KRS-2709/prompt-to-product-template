import { features } from '../../config';
import { track } from '../../../lib/analytics.js';

export const runtime = 'nodejs';

// The screen sends one "page_view" when it opens. Only that event is accepted from the browser.
export async function POST(request) {
  if (!features.analytics) return new Response(null, { status: 204 });
  let body = {};
  try {
    body = await request.json();
  } catch {}
  if (body.event === 'page_view') await track('page_view');
  return new Response(null, { status: 204 });
}
