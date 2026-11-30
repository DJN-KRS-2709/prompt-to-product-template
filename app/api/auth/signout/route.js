import { COOKIE, cookieOptions } from '../../../../lib/session.js';
import { appOrigin, cookie } from '../../../../lib/http.js';

export const runtime = 'nodejs';

export async function POST(request) {
  const headers = new Headers({ Location: `${appOrigin(request)}/` });
  headers.append('Set-Cookie', cookie(COOKIE, '', { ...cookieOptions, maxAge: 0 }));
  return new Response(null, { status: 303, headers });
}
