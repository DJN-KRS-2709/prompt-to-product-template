// Everything about your one screen that you are likely to change lives here.
// In Lab 2 your AI coding tool rewrites these lines to match your spec. In Lab 3 you switch on real AI.
export const settings = {
  productName: 'Meeting Recap',
  oneLiner: 'Paste raw meeting notes. Get the decisions, the owners and the open questions.',
  inputLabel: 'Meeting notes',
  placeholder: 'Paste your meeting notes here. Remove names of customers first.',
  buttonLabel: 'Write the recap',

  // false: the screen shows the sample answers in spec/examples (Session 2).
  // true: the screen asks a real AI model, using skills/skill.md as its instructions (Session 3).
  useRealAI: false,

  // The AI model, through the Vercel AI Gateway. It is on the free tier list:
  // https://vercel.com/ai-gateway/models?freeTier=true
  model: 'openai/gpt-5-mini',
};
