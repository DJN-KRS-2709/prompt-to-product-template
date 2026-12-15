// The agent's data connector. It reads two kinds of source:
// 1. Every file in data/ (CSV, Markdown, JSON or plain text), except data/README.md.
// 2. Optional: one Google Sheet published as CSV, when DATA_SHEET_CSV_URL is set (on Vercel or in .env.local).
// Each row of a CSV, each section of a Markdown file and each item of a JSON list becomes one record the agent can search.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const STOP = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'who', 'are', 'was', 'not', 'but', 'you', 'our', 'any', 'all']);

// A small CSV reader: commas, quotes and new lines inside quotes.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell); cell = '';
      if (row.some((c) => c.trim())) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim())) rows.push(row);
  const [head = [], ...body] = rows;
  const keys = head.map((h) => h.trim());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
}

const flat = (fields) => Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join(' | ');

// Turns one file into records with an id like "team.csv#2" or "projects.md#reminders-feature".
export function toRecords(source, text) {
  const ext = path.extname(source).toLowerCase();
  if (ext === '.csv') {
    return parseCsv(text).map((fields, i) => ({ id: `${source}#${i + 1}`, source, fields, text: flat(fields) }));
  }
  if (ext === '.json') {
    let data;
    try { data = JSON.parse(text); } catch { return []; }
    const list = Array.isArray(data) ? data : [data];
    return list.map((item, i) => {
      const fields = item && typeof item === 'object' ? item : { value: item };
      return { id: `${source}#${i + 1}`, source, fields, text: flat(fields) };
    });
  }
  // Markdown and text: one record per "## " section (or per paragraph when there are no sections).
  const parts = /^## /m.test(text) ? text.split(/^(?=## )/m) : text.split(/\n\s*\n/);
  return parts
    .map((p) => p.replace(/^# .*$/m, '').trim())
    .filter(Boolean)
    .map((p, i) => {
      const title = (p.match(/^## (.+)$/m) || [])[1];
      const slug = title ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : String(i + 1);
      return { id: `${source}#${slug}`, source, fields: title ? { title } : {}, text: p.replace(/^## .+$/m, '').trim() };
    });
}

let cache = null;
// Reads data/ and the optional sheet. Cached for one minute so every answer doesn't reread the files.
export async function loadRecords({ folder = path.join(process.cwd(), 'data'), sheetCsvUrl = process.env.DATA_SHEET_CSV_URL, fresh = false } = {}) {
  if (!fresh && cache && cache.until > Date.now() && cache.folder === folder) return cache.records;
  const records = [];
  let files = [];
  try { files = (await readdir(/* turbopackIgnore: true */ folder)).filter((f) => /\.(csv|md|json|txt)$/i.test(f) && f.toLowerCase() !== 'readme.md').sort(); } catch {}
  for (const f of files) records.push(...toRecords(f, await readFile(path.join(/* turbopackIgnore: true */ folder, f), 'utf8')));
  if (sheetCsvUrl) {
    try {
      const res = await fetch(sheetCsvUrl, { signal: AbortSignal.timeout(5000) });
      if (res.ok) records.push(...toRecords('sheet.csv', await res.text()));
    } catch (err) {
      console.error('Could not read the Google Sheet:', err?.message || err);
    }
  }
  cache = { folder, records, until: Date.now() + 60_000 };
  return records;
}

const words = (s) => String(s).toLowerCase().match(/[a-z0-9][a-z0-9'-]{1,}/g)?.filter((w) => w.length > 2 && !STOP.has(w)) || [];

// Keyword search: the records that share the most words with the query, best first.
export function search(records, query, limit = 5) {
  const q = new Set(words(query));
  if (q.size === 0) return [];
  return records
    .map((r) => {
      const hay = words(`${r.source} ${r.text}`);
      let score = 0;
      for (const w of hay) if (q.has(w)) score += 1;
      return { r, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ r }) => ({ id: r.id, source: r.source, text: r.text.slice(0, 400) }));
}

export function getRecord(records, id) {
  const r = records.find((x) => x.id === id);
  return r ? { id: r.id, source: r.source, fields: r.fields, text: r.text } : null;
}
