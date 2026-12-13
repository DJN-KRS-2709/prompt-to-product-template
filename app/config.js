// Everything about your product that you are likely to change lives here.
// Lab 3: your AI coding tool rewrites the screen words to match your brief.
// Lab 4: you switch on real AI. Labs 6 to 9: you switch on the production features, one at a time.
export const settings = {
  productName: 'Meeting Recap',
  oneLiner: 'Paste raw meeting notes. Get the decisions, the owners and the open questions.',
  inputLabel: 'Meeting notes',
  placeholder: 'Paste your meeting notes here. Remove names of customers first.',
  buttonLabel: 'Write the recap',

  // false: the screen shows the sample answers in spec/examples (Lab 3).
  // true: the screen asks a real AI model, using skills/skill.md as its instructions (Lab 4).
  useRealAI: false,

  // The AI model, through the Vercel AI Gateway. Checked Dec 13, 2026: on the free tier list and on no deprecation list.
  // Free tier list: https://vercel.com/ai-gateway/models?freeTier=true . Every model id: https://ai-gateway.vercel.sh/v1/models
  // Once your team buys AI Gateway credits you can switch to a bigger model, for example 'openai/gpt-6.1-terra'.
  model: 'openai/gpt-oss-120b',
  // What the model costs, in US dollars per million tokens, from the AI Gateway model list. Used for the cost per answer
  // in /insights and in npm run eval. Change both numbers when you change the model.
  price: { inputPerMillion: 0.1, outputPerMillion: 0.5 },

  // The longest input the app accepts, in characters. Longer input is cut, and the screen says so.
  maxInputChars: 4000,
  // The longest answer the AI may write, in tokens (a token is about three quarters of a word).
  maxOutputTokens: 1000,
};

// Production features. Every one is off until you switch it on in a lab.
// Each one works on your laptop without any account or key (it uses a stand-in), so you can try it first.
// Run `npm run doctor` to see which features are on and what each one still needs.
export const features = {
  // Lab 6. Sign in with GitHub or Google. Needs AUTH_SECRET and a client ID and secret on Vercel.
  // On your laptop, without those, a "Sign in as test user" button stands in.
  accounts: false,
  // Lab 6. With accounts on: only signed-in people can ask for answers.
  requireSignIn: false,
  // Lab 6. Keep each signed-in person's last answers, so they can find them again.
  // Uses the database (KV_REST_API_URL and KV_REST_API_TOKEN). Without one it keeps them in memory, which empties on every restart.
  saveHistory: false,

  // Lab 7. A limit on how many answers one person (or one network, when nobody is signed in) gets in a time window.
  rateLimit: false,
  // Lab 7. A daily ceiling for the whole app, so a busy day or a misuse can't run up your AI bill.
  spendCap: false,

  // Lab 9. A "Was this useful?" thumbs up or down, with an optional comment, under every answer.
  feedback: false,
  // Lab 5. A trace for each answer: how long it took, how many tokens it used and what it cost, step by step, in /insights.
  // It never keeps what people typed or the answer, only sizes, times and cost, for 7 days.
  traces: false,

  // Lab 9. Privacy-friendly counts: page views, answers, errors, thumbs. No cookies, no personal data, no IP addresses.
  analytics: false,
};

export const limits = {
  // rateLimit: answers per person (or per network) per window.
  answersPerWindow: 10,
  windowMinutes: 10,
  // spendCap: answers and AI tokens for the whole app per day (days reset at midnight UTC).
  answersPerDay: 200,
  tokensPerDay: 400000,
  // saveHistory: how many answers to keep per person, and for how many days.
  historyItems: 10,
  keepDays: 30,
};

// Who can open /insights (feedback and counts) on the live link is set on Vercel, not here:
// OWNER_EMAILS, the email addresses you sign in with, separated by commas. The repository is public, so emails stay out of it.
// On your laptop, /insights always opens.
