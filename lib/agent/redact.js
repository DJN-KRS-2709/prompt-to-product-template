// The guard behind the skill rule "write 'a customer' instead of a customer, company or code name".
// The model is told the rule, and still copies a name now and then. So the app checks the answer and the proposed
// action itself, before a person sees them, and replaces any such name with "a customer".
// What counts as such a name: a capitalised word in the request that is not a person (not in your data and not on a
// "ppl:" line), not a day or month, and either sits in the middle of a sentence ("the Fernquill Foods account") or
// starts a line together with a second capitalised word ("Oakridge Health asked..."). All-caps words (QA, SSO, OPEN) are kept.
const CAP = /^[A-Z][a-z]+[A-Za-z]*$/;
const KEEP = new Set(
  'I Mon Tue Tues Wed Thu Thur Thurs Fri Sat Sun Monday Tuesday Wednesday Thursday Friday Saturday Sunday Jan Feb Mar Apr Jun Jul Aug Sep Sept Oct Nov Dec January February March April May June July August September October November December'.split(' ')
);
const PEOPLE_LINE = /^\s*(ppl|people|attendees|present|with)\s*:/i;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function peopleIn(input, records = []) {
  const people = new Set();
  const add = (s) => String(s || '').split(/[^A-Za-z'-]+/).filter(Boolean).forEach((w) => people.add(w.toLowerCase()));
  for (const r of records) add(r?.fields?.name ?? r?.name);
  for (const line of String(input || '').split('\n')) if (PEOPLE_LINE.test(line)) add(line.replace(PEOPLE_LINE, ''));
  return people;
}

// The customer, company or code names in a request, longest first (e.g. ["Fernquill Foods", "Glowmint"]).
export function customerNames(input, records = []) {
  const people = peopleIn(input, records);
  const isName = (w) => CAP.test(w) && !KEEP.has(w) && !people.has(w.toLowerCase());
  const found = new Set();
  for (const line of String(input || '').split('\n')) {
    if (PEOPLE_LINE.test(line)) continue;
    // sentences inside the line: after a bullet, a full stop, a colon, a question or exclamation mark
    for (const sentence of line.replace(/^\s*[-*•]\s*/, '').split(/(?<=[.!?:])\s+/)) {
      const words = sentence.split(/\s+/).map((w) => w.replace(/^[("'“]+|[)"'”,.;:!?]+$/g, ''));
      for (let i = 0; i < words.length; i++) {
        if (!isName(words[i])) continue;
        let j = i;
        while (j + 1 < words.length && CAP.test(words[j + 1]) && !KEEP.has(words[j + 1]) && !people.has(words[j + 1].toLowerCase())) j++;
        const run = words.slice(i, j + 1);
        if (i > 0 || run.length > 1) found.add(run.join(' '));
        i = j;
      }
    }
  }
  return [...found].sort((a, b) => b.length - a.length);
}

// Replaces every name (and its first word on its own, in any case) with "a customer". "the X account" becomes "a customer".
export function redactNames(text, names) {
  if (typeof text !== 'string' || !names.length) return text;
  let out = text;
  const terms = [...new Set(names.flatMap((n) => [n, n.split(' ')[0]]))].sort((a, b) => b.length - a.length);
  for (const t of terms) {
    const re = new RegExp(`\\b(?:(?:the|an?)\\s+)?${escape(t)}(?:'s)?(?:\\s+(?:account|team|customer))?\\b`, 'gi');
    out = out.replace(re, 'a customer');
  }
  return out.replace(/\b(a|the) a customer\b/gi, 'a customer');
}

// The same, for every text field of an action's input.
export function redactInput(input, names) {
  if (!input || typeof input !== 'object' || !names.length) return input;
  return Object.fromEntries(Object.entries(input).map(([k, v]) => [k, typeof v === 'string' ? redactNames(v, names) : v]));
}
