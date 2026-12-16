// Two fixes the app makes to every AI answer before anyone sees it, whatever the model wrote.
// 1. A JSON block at the very end (a model sometimes adds its "action" as JSON) is cut off: the action is proposed by the
//    app's own step, never by text in the answer.
// 2. A person's name stays the way the request gives it: "Otto" never becomes "Otto Brimley" because the data has his last name.

// Cuts a trailing JSON block, fenced (```json ... ```) or bare ({...} or [...] on its own lines), when other text comes before it.
export function stripTrailingJson(text) {
  const s = String(text ?? '');
  const parses = (body) => {
    const t = body.trim();
    if (!/^[[{]/.test(t)) return false;
    try {
      const v = JSON.parse(t);
      return v !== null && typeof v === 'object';
    } catch {
      return false;
    }
  };
  const fenced = /\n?[ \t]*```[a-z]*[ \t]*\n([\s\S]*?)\n[ \t]*```\s*$/i.exec(s);
  if (fenced && parses(fenced[1]) && s.slice(0, fenced.index).trim()) return s.slice(0, fenced.index).trimEnd();
  // Bare JSON: the earliest line start from which the rest of the text is one JSON object or array.
  const starts = [...s.matchAll(/(^|\n)[ \t]*[[{]/g)].map((m) => m.index + m[1].length);
  for (const at of starts) {
    if (s.slice(0, at).trim() && parses(s.slice(at))) return s.slice(0, at).trimEnd();
  }
  return s;
}

const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The full names of the people in your data ("name" column), for example "Otto Brimley".
export function fullNames(records = []) {
  const out = new Set();
  for (const r of records) {
    const n = String(r?.fields?.name ?? '').trim().replace(/\s+/g, ' ');
    if (/^\p{Lu}[\p{L}'-]+( \p{Lu}[\p{L}'-]+)+$/u.test(n)) out.add(n);
  }
  return [...out];
}

// "Otto Brimley" in the answer becomes "Otto" when the request says "Otto" and never "Brimley".
export function namesAsInRequest(answer, input, records = []) {
  let text = String(answer ?? '');
  const request = String(input ?? '');
  for (const full of fullNames(records)) {
    const [first, ...rest] = full.split(' ');
    const last = rest.join(' ');
    const has = (w) => new RegExp(`(^|[^\\p{L}])${escape(w)}(?![\\p{L}])`, 'iu').test(request);
    if (!has(first) || has(last)) continue;
    text = text.replace(new RegExp(`(^|[^\\p{L}])${escape(full)}(?![\\p{L}])`, 'gu'), `$1${first}`);
  }
  return text;
}

export function cleanAnswer(answer, { input = '', records = [] } = {}) {
  return namesAsInRequest(stripTrailingJson(answer), input, records);
}
