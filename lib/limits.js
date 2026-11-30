// Lab 7. Two limits that protect you and your bill.
// rateLimit: one person (or one network, when nobody is signed in) gets a set number of answers per window.
// spendCap: the whole app gets a set number of answers and AI tokens per day.
import { createHash } from 'node:crypto';
import { store } from './store.js';

const day = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);

// Who is asking. A signed-in person by their ID. Otherwise their network address, scrambled (hashed) so the
// real address is never saved anywhere.
export function whoIsAsking(request, user) {
  if (user?.id) return `user:${user.id}`;
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'local';
  const salt = process.env.AUTH_SECRET || 'prompt-to-production';
  return `net:${createHash('sha256').update(salt + ip).digest('hex').slice(0, 16)}`;
}

export async function checkRateLimit(who, { answersPerWindow, windowMinutes }, now = Date.now()) {
  const windowMs = windowMinutes * 60000;
  const slot = Math.floor(now / windowMs);
  const used = await store.incr(`rate:${who}:${slot}`, 1, windowMinutes * 60);
  const retryAfter = Math.ceil(((slot + 1) * windowMs - now) / 1000);
  return { ok: used <= answersPerWindow, used, limit: answersPerWindow, retryAfter };
}

export async function checkSpendCap({ answersPerDay, tokensPerDay }, now = Date.now()) {
  const d = day(now);
  const [answers, tokens] = await Promise.all([store.get(`cap:answers:${d}`), store.get(`cap:tokens:${d}`)]);
  const a = Number(answers) || 0;
  const t = Number(tokens) || 0;
  return { ok: a < answersPerDay && t < tokensPerDay, answers: a, tokens: t, answersPerDay, tokensPerDay };
}

export async function recordSpend(tokens, now = Date.now()) {
  const d = day(now);
  await Promise.all([store.incr(`cap:answers:${d}`, 1, 2 * 86400), store.incr(`cap:tokens:${d}`, Math.max(0, Math.round(tokens || 0)), 2 * 86400)]);
}
