// Everything about your product that you are likely to change lives here.
// Lab 0: you try your own problem live, from "Make it yours" on the screen. Lab 3: your coding agent writes the screen
// words and the skill into the files. Lab 4: your data, your one action and its approval. Labs 6 to 9: production features.
export const settings = {
  productName: 'Launch Sync Follow-up',
  oneLiner: 'Paste your launch sync notes. Get who owns what by when, what blocks the launch, and a follow-up to approve.',
  inputLabel: 'Launch sync notes',
  placeholder: 'Paste the notes from your launch sync here. Remove names of customers first.',
  buttonLabel: 'Find owners and blockers',

  // true: real AI whenever the app can reach the Vercel AI Gateway. On Vercel that is always: it signs in on its own,
  // no key needed. On a laptop without AI_GATEWAY_API_KEY in .env.local, the screen falls back to the sample answers.
  // false: sample answers only (the ones in spec/examples), for example to rehearse without spending anything.
  useRealAI: true,
  // true: "Make it yours" on the screen lets you type your own problem and try it with real AI before your files
  // say it (Lab 0). It stays in your browser and in the share link. Lab 3 sets this to false once your files hold it.
  allowBrowserBrief: true,

  // The AI model, through the Vercel AI Gateway. Checked Dec 13, 2026: on the free tier list and on no deprecation list.
  // Free tier list: https://vercel.com/ai-gateway/models?freeTier=true . Every model id: https://ai-gateway.vercel.sh/v1/models
  // Once your team buys AI Gateway credits you can switch to a bigger model, for example 'openai/gpt-6.1-terra'.
  model: 'openai/gpt-oss-120b',
  // The AI graders for npm run eval (judge checks). Two models from different families: a check passes only when both say Yes.
  // Both are on the free list, and a grader that is refused or fails counts as No for that check (evals/strict.mjs). Change them when you change model.
  graders: ['openai/gpt-oss-120b', 'google/gemini-2.5-flash'],
  // What the model costs, in US dollars per million tokens, from the AI Gateway model list. Used for the cost per answer
  // in /insights and in npm run eval. Change both numbers when you change the model.
  price: { inputPerMillion: 0.1, outputPerMillion: 0.5 },
  // Lab 5, the A/B: the same eval on a stronger model, so you can weigh quality against cost (npm run ab).
  // Only your own eval script can ask for it (it sends OWNER_TOKEN); the screen always uses model above.
  // A stronger model that works on the same AI Gateway credit as the free list (checked Dec 15, 2026 with a one-token request on a free-tier key).
  // If the Gateway refuses it ("Free tier users do not have access"), pick another from vercel.com/ai-gateway/models, put its id and
  // its prices here, and run npm run answers -- <link> --compare again. A frontier model, for example 'anthropic/claude-sonnet-5.5',
  // needs AI Gateway credit you buy ($2 and $10 per million tokens).
  compare: { model: 'openai/gpt-5-mini', price: { inputPerMillion: 0.25, outputPerMillion: 2 } },

  // The longest input the app accepts, in characters. Longer input is cut, and the screen says so.
  maxInputChars: 4000,
  // The most the AI may write in one step, in tokens (a token is about three quarters of a word). It includes the model's
  // thinking: a reasoning model like gpt-5-mini can spend 1,000 tokens thinking and then have none left for the answer.
  maxOutputTokens: 2000,
  // The guard for the skill's "a customer" rule (lib/agent/redact.js): the app itself replaces customer, company and code
  // names in the answer and the proposed action. Turn it off if your product must keep such names.
  redactCustomerNames: true,
};

// What kind of AI product this is, what data it reads and the one action it may take (Lab 0 and Lab 4).
export const agent = {
  // 'act': an agent that acts. It looks things up in your data, writes the answer, then proposes one action you approve.
  // 'copilot': a copilot on your data. It answers from your data and names the record each fact came from.
  // 'see': photo or voice in. People add a photo or speak instead of typing. Uses visionModel for photos.
  archetype: 'act',
  // The data connector: every file in data/ (CSV, Markdown, JSON, text). Set DATA_SHEET_CSV_URL on Vercel to add a
  // Google Sheet published as CSV. See data/README.md.
  // The one action the agent may take. It never runs on its own: the screen shows it and a person clicks Approve.
  // Without ACTION_WEBHOOK_URL it is a dry run, logged in /insights. With it, the approved action is posted there as
  // JSON (a Zapier, Make or Slack webhook that sends the email or creates the task).
  actions: [
    {
      id: 'send_follow_up',
      label: 'Send the follow-up',
      description: 'Send the follow-up to the owners of the action items.',
      fields: {
        to: 'Who gets it: full names from data/team.csv, separated by commas',
        subject: 'A one-line subject like "Recap: weekly sync", with no company, customer or code name',
        body: 'The message, under 150 words',
      },
    },
  ],
  // At most this many steps (a step is one model call, with the tools it used) per answer.
  maxSteps: 5,
  // The model for photos, when archetype is 'see'. It has to read images. Checked Dec 13, 2026 on ai-gateway.vercel.sh/v1/models.
  visionModel: 'google/gemini-2.5-flash-lite',
};

// Lab 12 and demo day: your completion page at /done, which is also your certificate. It shows your live product,
// your eval score (from evals/score.json, written by npm run eval), how many real people used it and your demo video.
// It stays private until you set public: true. Nothing here is a secret: the repository is public.
export const showcase = {
  public: false,
  builder: '', // your name, the way you want it on the page
  role: '', // one line, for example 'Product manager, payments'
  cohort: 'Prompt to Production',
  problem: '', // one sentence: the problem and who has it
  demoVideoUrl: '', // your 90-second demo video: a YouTube, Loom or Vimeo link (unlisted is fine). Script: log/demo-video.md
  realUsers: 0, // people who have the problem and used it, from log/user-feedback.md
  finishedOn: '', // the date of demo day, for example '2027-01-28'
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

  // On from the start, with small numbers (see limits below), because your link is public from minute 15.
  // A limit on how many answers one person (or one network, when nobody is signed in) gets in a time window.
  // It also covers Approve. Lab 7 sets your own numbers.
  rateLimit: true,
  // A daily ceiling for the whole app, so a shared link or a misuse can't run up your AI bill. Lab 7 sets your own.
  spendCap: true,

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
  answersPerDay: 100,
  tokensPerDay: 200000,
  // saveHistory: how many answers to keep per person, and for how many days.
  historyItems: 10,
  keepDays: 30,
};

// Who can open /insights (feedback and counts) on the live link is set on Vercel, not here:
// OWNER_EMAILS, the email addresses you sign in with, separated by commas. The repository is public, so emails stay out of it.
// On your laptop, /insights always opens.
