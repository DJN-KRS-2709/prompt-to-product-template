import { randomBytes } from 'node:crypto';
import { features } from '../../../config';
import { activeProvider } from '../../../../lib/auth-providers.js';
import { COOKIE, cookieOptions, makeSessionValue } from '../../../../lib/session.js';
import { track } from '../../../../lib/analytics.js';
import { appOrigin, cookie } from '../../../../lib/http.js';

export const runtime = 'nodejs';

export async function GET(request) {
  const origin = appOrigin(request);
  if (!features.accounts) return Response.redirect(`${origin}/?auth=off`, 303);
  const p = activeProvider();

  if (p.mock) {
    // Laptop only: no keys yet, so sign in as a made-up test user.
    const headers = new Headers({ Location: `${origin}/` });
    headers.append('Set-Cookie', cookie(COOKIE, makeSessionValue({ id: 'test:local', name: 'Test user', email: 'test@example.com', provider: 'test' }), cookieOptions));
    if (features.analytics) await track('signed_in');
    return new Response(null, { status: 303, headers });
  }
  if (!p.ready) return Response.redirect(`${origin}/?auth=not_ready`, 303);

  const state = randomBytes(16).toString('hex');
  const url = new URL(p.authorize);
  url.searchParams.set('client_id', process.env[p.idEnv]);
  url.searchParams.set('redirect_uri', `${origin}/api/auth/callback`);
  url.searchParams.set('scope', p.scope);
  url.searchParams.set('state', state);
  url.searchParams.set('response_type', 'code');
  const headers = new Headers({ Location: url.toString() });
  headers.append('Set-Cookie', cookie('p2p_oauth_state', state, { ...cookieOptions, maxAge: 600 }));
  return new Response(null, { status: 303, headers });
}
