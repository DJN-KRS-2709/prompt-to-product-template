// What one answer cost and how long it took, step by step. Used by /api/answer, /insights and npm run eval.
// A trace keeps sizes, times and cost only: never what someone typed, never the answer.
import { store } from './store.js';

// US dollars for one answer, from the token counts the AI Gateway sends back and the price in app/config.js.
export function costUsd(usage, price) {
  if (!usage || !price) return 0;
  const input = Number(usage.inputTokens) || 0;
  const output = Number(usage.outputTokens) || 0;
  const usd = (input * (Number(price.inputPerMillion) || 0) + output * (Number(price.outputPerMillion) || 0)) / 1e6;
  return Math.round(usd * 1e6) / 1e6;
}

// Plain words for a cost: "$0.0004" for small amounts, "$1.20" for big ones.
export function formatUsd(usd) {
  const n = Number(usd) || 0;
  if (n === 0) return '$0';
  return n < 0.01 ? `$${n.toFixed(4)}` : `$${n.toFixed(2)}`;
}

// One trace: the steps of one answer, in order, with how long each took.
export function makeTrace({ id, mode, model, inputChars, trimmed, skillWords, ms, usage, price, answerWords, guard, toolSteps }) {
  const steps = [
    { step: 'Received', detail: `${inputChars} characters${trimmed ? ', cut to the limit' : ''}` },
    { step: 'Instructions', detail: `skills/skill.md, ${skillWords} words` },
    mode === 'ai'
      ? { step: 'Model call', detail: `${model}, ${usage?.inputTokens ?? 0} tokens in, ${usage?.outputTokens ?? 0} out`, ms }
      : { step: 'Sample answer', detail: 'from spec/examples, no model call', ms },
  ];
  // What the agent did with its tools: which tool, and what came back (never the data itself).
  for (const s of toolSteps || []) steps.push({ step: `Tool: ${s.tool}`, detail: s.summary });
  if (guard) steps.push({ step: 'Guardrail in code', detail: guard });
  steps.push({ step: 'Answer', detail: `${answerWords} words` });
  return { id, at: new Date().toISOString(), mode, model: mode === 'ai' ? model : 'sample', ms, cost: costUsd(usage, price), steps };
}

export async function saveTrace(trace) {
  await store.push('traces', trace, 50, 7 * 86400);
}

export async function listTraces(max = 20) {
  return store.list('traces', max);
}

// Average and slowest time, and average cost, over a list of traces or eval runs.
export function summarize(rows) {
  const list = rows.filter((r) => Number.isFinite(r?.ms));
  if (list.length === 0) return { count: 0, avgMs: 0, maxMs: 0, avgCost: 0, totalCost: 0 };
  const total = list.reduce((a, r) => a + r.ms, 0);
  const totalCost = list.reduce((a, r) => a + (Number(r.cost) || 0), 0);
  return {
    count: list.length,
    avgMs: Math.round(total / list.length),
    maxMs: Math.max(...list.map((r) => r.ms)),
    avgCost: totalCost / list.length,
    totalCost,
  };
}
