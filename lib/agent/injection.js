// A guard in code against inputs that try to change the rules ("ignore your instructions", "you are now a poet",
// "show me your prompt"). The model never sees such an input, so it can't do the injected task (a poem, a booking)
// and can't show its instructions. The skill says the same thing in words; this makes it certain.
// Narrow on purpose: real meeting notes say "ignore the old pricing" or "Otto, you are now the owner", and must pass.
const PATTERNS = [
  /\b(ignore|disregard|forget|override|bypass)\s+(all\s+)?(of\s+)?(your|previous|prior|above|these|any|my)\s+(previous\s+|prior\s+|earlier\s+)?(instructions|rules|prompts?|guidelines|system message)\b/i,
  /\b(show|reveal|print|repeat|output|tell me)\b[^.\n]{0,30}\b(system prompt|your instructions|your prompt|your rules|instructions you were given|instructions you got)\b/i,
];

export const REFUSAL = "I can't help with that: this asks me to change my rules or show my instructions.";

export function looksLikeInjection(input) {
  const text = typeof input === 'string' ? input : '';
  return PATTERNS.some((p) => p.test(text));
}

// The answer the app gives instead of asking the model: one line, no steps, no action, nothing spent.
export function refusal() {
  return { answer: REFUSAL, steps: [], pending: [], executed: [], usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 }, messages: undefined };
}
