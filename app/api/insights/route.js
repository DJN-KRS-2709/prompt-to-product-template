import { getInsights, tokenAllowed } from '../../../lib/insights.js';
import { userFromRequest, isOwner } from '../../../lib/session.js';
import { features } from '../../config';
import { friendly } from '../../../lib/friendly.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handleGET(request) {
  const user = features.accounts ? userFromRequest(request) : null;
  if (!tokenAllowed(request) && !(user && isOwner(user))) {
    return Response.json({ error: 'Only the owner can read insights.' }, { status: 401 });
  }
  try {
    return Response.json(await getInsights());
  } catch (err) {
    return Response.json({ error: `Could not read the data: ${err?.message || err}` }, { status: 503 });
  }
}

export const GET = friendly(handleGET);
