import { features } from '../../config';
import { track } from '../../../lib/analytics.js';
import { friendly } from '../../../lib/friendly.js';

export const runtime = 'nodejs';

// The screen sends one "page_view" when it opens, plus "return_visit" when this browser came on an earlier day.
// Only those two are accepted from the browser. Nothing identifies the person: the earlier day stays in their browser.
async function handlePOST(request) {
  if (!features.analytics) return new Response(null, { status: 204 });
  let body = {};
  try {
    body = await request.json();
  } catch {}
  if (body.event === 'page_view' || body.event === 'return_visit') await track(body.event);
  return new Response(null, { status: 204 });
}

export const POST = friendly(handlePOST);
