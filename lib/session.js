// Who is signed in. A signed cookie holds the person's ID, name and email. Nothing else is stored about them.
// The cookie is signed with AUTH_SECRET, so nobody can edit it to become someone else.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { onVercel } from './env.js';

export const COOKIE = 'p2p_session';
const DAYS = 30;

// On your laptop, without AUTH_SECRET, a random secret stands in. It changes on every restart, which signs you out.
const devSecret = globalThis.__p2pDevSecret || (globalThis.__p2pDevSecret = randomBytes(32).toString('hex'));

export function authSecret() {
  return process.env.AUTH_SECRET || (onVercel() ? '' : devSecret);
}

function sign(payload, secret) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function makeSessionValue(user, secret = authSecret(), now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ ...user, exp: now + DAYS * 86400000 })).toString('base64url');
  return `${body}.${sign(body, secret)}`;
}

export function readSessionValue(value, secret = authSecret(), now = Date.now()) {
  if (!value || !secret || typeof value !== 'string') return null;
  const [body, mac] = value.split('.');
  if (!body || !mac) return null;
  const want = Buffer.from(sign(body, secret));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const user = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!user.exp || user.exp < now) return null;
    return { id: user.id, name: user.name, email: user.email, provider: user.provider };
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: onVercel(),
  path: '/',
  maxAge: DAYS * 86400,
};

// Reads the signed-in person from a request (route handlers) or from next/headers cookies (pages).
export function userFromRequest(request) {
  const raw = request.headers.get('cookie') || '';
  const match = raw.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  return readSessionValue(match ? decodeURIComponent(match.slice(COOKIE.length + 1)) : '');
}

export async function currentUser() {
  const { cookies } = await import('next/headers');
  const jar = await cookies();
  return readSessionValue(jar.get(COOKIE)?.value);
}

export function ownerEmails() {
  return (process.env.OWNER_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export function isOwner(user) {
  if (!onVercel()) return true;
  return Boolean(user?.email && ownerEmails().includes(user.email.toLowerCase()));
}
