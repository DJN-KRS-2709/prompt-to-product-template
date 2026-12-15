// One small place to save data. Used by saved answers, feedback, limits and counts.
//
// With a database: Upstash Redis, free tier. The Deploy button adds it for you, or you add it in Lab 0 (Vercel, your
// project, Storage, Upstash for Redis, free plan, Connect Project). Vercel then sets KV_REST_API_URL and
// KV_REST_API_TOKEN. (UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN work too.) Every server copy then shares
// one store, so an approval made on one copy can be approved on another and the limits count every copy.
// Without one: a stand-in that keeps everything in memory. Fine on your laptop (one copy). On Vercel it forgets on
// every restart and each server copy has its own memory, so the app shows a warning until a database is connected.

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export function storeKind() {
  return url && token ? 'database' : 'memory';
}

// The warning the app shows (and logs once) when it runs on Vercel without a database. Empty when all is well.
export function storeWarning() {
  if (storeKind() === 'database' || !process.env.VERCEL) return '';
  return 'No database connected yet. Approvals and limits only hold on one server copy, so an Approve can come back as expired. Add the free Upstash Redis database: Vercel, your project, Storage, Upstash for Redis, Connect Project. Lab 0 walks you through it.';
}
if (storeWarning() && !globalThis.__p2pStoreWarned) {
  globalThis.__p2pStoreWarned = true;
  console.warn(storeWarning());
}

// ---------- the in-memory stand-in
const mem = globalThis.__p2pStore || (globalThis.__p2pStore = new Map());

function memGet(key) {
  const hit = mem.get(key);
  if (!hit) return null;
  if (hit.expires && hit.expires < Date.now()) {
    mem.delete(key);
    return null;
  }
  return hit.value;
}

function memSet(key, value, seconds) {
  const old = mem.get(key);
  const expires = seconds ? Date.now() + seconds * 1000 : old?.expires || 0;
  mem.set(key, { value, expires });
}

const memory = {
  async incr(key, by, seconds) {
    const next = (Number(memGet(key)) || 0) + by;
    const fresh = memGet(key) === null;
    memSet(key, next, fresh ? seconds : 0);
    return next;
  },
  async get(key) {
    return memGet(key);
  },
  async push(key, value, max, seconds) {
    const list = [value, ...(memGet(key) || [])].slice(0, max);
    memSet(key, list, seconds);
  },
  async list(key, max) {
    return (memGet(key) || []).slice(0, max);
  },
  async del(key) {
    mem.delete(key);
  },
  async set(key, value, seconds) {
    memSet(key, value, seconds);
  },
};

// ---------- Upstash Redis over its REST API (no extra package needed)
async function redis(commands) {
  const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Database answered ${res.status}`);
  const out = await res.json();
  const failed = out.find((r) => r.error);
  if (failed) throw new Error(`Database error: ${failed.error}`);
  return out.map((r) => r.result);
}

const database = {
  async incr(key, by, seconds) {
    const [value] = await redis([['INCRBY', key, String(by)], ['EXPIRE', key, String(seconds), 'NX']]);
    return Number(value);
  },
  async get(key) {
    const [value] = await redis([['GET', key]]);
    return value;
  },
  async push(key, value, max, seconds) {
    await redis([
      ['LPUSH', key, JSON.stringify(value)],
      ['LTRIM', key, '0', String(max - 1)],
      ['EXPIRE', key, String(seconds)],
    ]);
  },
  async list(key, max) {
    const [items] = await redis([['LRANGE', key, '0', String(max - 1)]]);
    return (items || []).map((x) => {
      try {
        return JSON.parse(x);
      } catch {
        return null;
      }
    }).filter(Boolean);
  },
  async del(key) {
    await redis([['DEL', key]]);
  },
  async set(key, value, seconds) {
    await redis([['SET', key, value, 'EX', String(seconds)]]);
  },
};

const backend = () => (storeKind() === 'database' ? database : memory);

// Every key starts with the app's prefix, so one free database can hold more than one app.
const prefix = (process.env.STORE_PREFIX || 'p2p') + ':';

export const store = {
  incr: (key, by = 1, seconds = 86400) => backend().incr(prefix + key, by, seconds),
  get: (key) => backend().get(prefix + key),
  push: (key, value, max = 50, seconds = 30 * 86400) => backend().push(prefix + key, value, max, seconds),
  list: (key, max = 50) => backend().list(prefix + key, max),
  del: (key) => backend().del(prefix + key),
  // A text value that expires after `seconds`.
  set: (key, value, seconds = 900) => backend().set(prefix + key, String(value), seconds),
};

// For tests only.
export function _resetMemory() {
  mem.clear();
}
