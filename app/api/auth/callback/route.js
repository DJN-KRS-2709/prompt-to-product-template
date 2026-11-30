import { features } from '../../../config';
import { activeProvider } from '../../../../lib/auth-providers.js';
import { COOKIE, cookieOptions, makeSessionValue } from '../../../../lib/session.js';
import { track } from '../../../../lib/analytics.js';
import { appOrigin, cookie } from '../../../../lib/http.js';

export const runtime = 'nodejs';

export async function GET(request) {
  const origin = appOrigin(request);
  const back = (reason) => Response.redirect(`${origin}/?auth=${reason}`, 303);
  if (!features.accounts) return back('off');
  const p = activeProvider();
  if (!p.ready) return back('not_ready');

  const params = new URL(request.url).searchParams;
  const code = params.get('code');
  const state = params.get('state');
  const saved = (request.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith('p2p_oauth_state='))?.split('=')[1];
  if (!code || !state || state !== saved) return back('failed');

  try {
    const res = await fetch(p.token, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env[p.idEnv],
        client_secret: process.env[p.secretEnv],
        code,
        redirect_uri: `${origin}/api/auth/callback`,
        grant_type: 'authorization_code',
      }),
    });
    const { access_token: accessToken } = await res.json();
    if (!accessToken) return back('failed');
    const user = await p.profile(accessToken);
    const headers = new Headers({ Location: `${origin}/` });
    headers.append('Set-Cookie', cookie(COOKIE, makeSessionValue({ ...user, provider: p.name }), cookieOptions));
    headers.append('Set-Cookie', cookie('p2p_oauth_state', '', { ...cookieOptions, maxAge: 0 }));
    if (features.analytics) await track('signed_in');
    return new Response(null, { status: 303, headers });
  } catch (err) {
    console.error('Sign-in failed:', err?.message || err);
    return back('failed');
  }
}
