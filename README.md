# Prompt to Production starter

This is your project for Prompt to Production. Over 14 days you turn one problem from your job into a small AI product real people can use: live at a link, with sign-in, saved answers, limits that protect your bill, a privacy page and a feedback loop when you need them. Everything you make is saved here, in your own copy.

You don't need to write code. Your AI coding tool (Claude Code, ChatGPT Codex, Cursor or GitHub Copilot) does the typing, you make the product decisions, and every change shows up as a pull request you accept with one click.

## Set up once, before Session 1: about 10 minutes, all in the browser

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDJN-KRS-2709%2Fprompt-to-product-template&project-name=first-build&repository-name=first-build&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22upstash%22%2C%22productSlug%22%3A%22upstash-kv%22%2C%22protocol%22%3A%22storage%22%7D%5D)

1. Free accounts on [GitHub](https://github.com/signup) and [Vercel](https://vercel.com/signup) (sign up to Vercel with GitHub).
2. Click **Deploy** above. Vercel copies this project into your GitHub as `first-build`, asks you to add a free **Upstash for Redis** database (keep the free plan and click through), and puts it live at a link. Real AI is on from the first minute: on Vercel the app signs in to the AI Gateway on its own, no key to copy. The database is where approvals and limits live, so every copy of your app on Vercel agrees. If your live link shows a "No database connected yet" warning, Lab 0 adds it.
3. Open your link. Click **Make it yours**, type your own problem, and run one example. That is your product, live, with real AI.
4. Connect a coding agent that works on your GitHub repository from the browser: Cursor (cursor.com/agents), Claude Code on the web, ChatGPT Codex or the GitHub Copilot coding agent. Give it access to `first-build`.
5. Say **"Let's start Lab 0"** and merge its pull request.

Prefer your own computer? You can do every lab there too: Node.js 22 or newer, Git, `git clone` your copy, `npm install`, `npm run dev`, and a coding agent on your computer. The labs say which link to open in each case.

If a step fails, message your instructor before Session 1 with the step, what you clicked and the first error line. Never send a key or password.

## What's in here

| Folder or file | What it is | When you use it |
|---|---|---|
| `labs/` | Every lab in the course, one file each. Your AI coding tool reads them, you don't have to | Every lab |
| `spec/voices.md`, `spec/outcome-map.md`, `spec/bet.md`, `spec/brief.md` | Your three voices, your outcome map, your hypothesis and your product brief | Session 1 |
| `spec/loafly-brief.md`, `demo/loafly-launch/` | The worked example from the 5-minute Loafly demo in Session 1. Your labs never build it | Session 1, to look at |
| `public/prototypes/` | Your Session 1 pages for your own problem: the voice page from Lab 1 and your hypothesis page from Lab 2, shown in tabs in `compare.html`. Never part of the app | Session 1 |
| `skills/skill.md` | Your AI skill: the instructions the AI follows on every request | Session 1, then every time you improve it |
| `spec/interviews.md` | Notes from talking to people who have the problem | After Session 1 |
| `spec/examples/` | Your real examples, plus a sample answer for each | Session 2 |
| `app/` | The screen, the Make it yours panel, the approval card and the AI part behind them | From minute one |
| `lib/agent/` | The agent: its tools, your data connector and the one action it may take after a person approves | Lab 4 on |
| `data/` | The data the agent looks things up in: files, plus a Google Sheet if you link one. Public, sample data only | Lab 4 on |
| `DESIGN.md` | Your colors, type and the parts the screen reuses. Your AI coding tool reads it before it changes the look | Session 2 on |
| `app/config.js` | The words on your screen, the real AI switch, the agent (archetype, actions) and the production switches | From minute one |
| `lib/` | Sign-in, saving, limits and counts. You switch them on, you don't edit them | Session 3 on |
| `evals/` | Your eval sheet, your checks, your guardrail tests and the script that scores answers | Session 3 on |
| `log/` | Course log, feedback log, launch checklist, PRD, demo script, next 30 days | Every session |
| `demo/meeting-notes.md` | Sample launch sync notes for the worked example, the launch sync follow-up | Until Lab 3 |
| `AGENTS.md` | The rules your AI coding tool follows in this project, and where it finds each lab (`CLAUDE.md` points to it) | Always. Your agent drafts a short "About my product" in Lab 2 and you check it in Lab 3 |

Right now the project is a working example: a launch sync follow-up agent. Paste the messy notes from a launch sync. It looks the owners up in `data/team.csv`, writes the decisions, owners and open questions, then proposes the follow-up message. Nothing is sent until you click **Approve**. You replace it piece by piece with your own product, starting with **Make it yours** on your live link.

## How the labs work

Open your AI coding tool inside this project and say **"Let's start Lab 0"** (then Lab 1, Lab 2 and so on, as the course goes). It reads the lab from `labs/`, asks you one question at a time, does the work here and opens a pull request you merge. The list of labs is in [`labs/README.md`](labs/README.md).

## How it runs

- **The screen** is `app/page.jsx`, `app/AnswerBox.jsx`, `app/MakeItYours.jsx` and `app/AgentParts.jsx`.
- **The AI part** is `app/api/answer/route.js`. It runs an agent through the Vercel AI Gateway with the AI SDK: `skills/skill.md` is its instructions, `searchData` and `readRecord` are its tools for `data/`, and each action in `agent.actions` is a tool that waits for approval.
- **Approve or Turn down** goes to `app/api/actions/route.js`. Only then does the action run: a dry run by default, or a POST to `ACTION_WEBHOOK_URL` (a Zapier, Make or Slack webhook) once you set one.
- **Three kinds of product**, set with `agent.archetype` in `app/config.js`: `act` (an agent that acts, the default), `copilot` (answers from your data and names the record each fact came from) and `see` (people add a photo or speak).
- **Make it yours** (`allowBrowserBrief: true`) lets you try your own problem before any file says it. Lab 3 writes it into your files and switches the panel off.
- **Real AI** is on (`useRealAI: true`). On Vercel the app signs in to the AI Gateway on its own. On your own computer without `AI_GATEWAY_API_KEY`, the screen shows the sample answers from `spec/examples/`, with the same steps and approval card.
- **The model** is set in `app/config.js`: `openai/gpt-oss-120b`, on the AI Gateway free tier and on no deprecation list when this starter was last checked (Dec 13, 2026). Photos use `agent.visionModel`. Every current model id is at https://ai-gateway.vercel.sh/v1/models.
- **Light and dark:** the screen follows your device setting, and the button in the footer switches it.

## The starter eval fails on purpose

Run `npm run eval` on a fresh copy and it says `Overall: FAIL`. That's on purpose: the saved answer for `weekly-sync` names a customer, Fernquill Foods, and the `no-customer-names` check is a must-never check. The action checks pass: the agent looked the owners up, proposed the follow-up, and proposed nothing on the guardrail tests. Lab 3 has your coding agent run it once, just before it deletes the starter's examples, so you see an eval catch a real problem. After that the starter's checks don't fit your examples, so don't score your own answers with them: Lab 5 replaces them with yours. No AI key is needed for this run: it scores the saved answers.

## Production switches

Every switch is in `app/config.js` and starts off. Each one works on your laptop with a stand-in, so you can try it before you set anything up.

| Switch | What it does | What it needs on Vercel | Stand-in on your laptop |
|---|---|---|---|
| `accounts` | Sign in with GitHub or Google | `AUTH_SECRET`, a client ID and secret (free) | A "Sign in as test user" button |
| `requireSignIn` | Only signed-in people get answers | `accounts` on | Same |
| `saveHistory` | Each person's last answers, with "Delete my answers" | A free Upstash Redis database (Vercel, Storage) | Memory, empties on restart |
| `rateLimit` | A number of answers per person per few minutes | The database, to count across server copies | Memory |
| `spendCap` | A daily ceiling of answers and AI tokens for the whole app | The database | Memory |
| `feedback` | "Was this useful?" with an optional comment | The database | Memory |
| `traces` | Each answer step by step in `/insights`: time, tokens and cost. Never what people typed | The database | Memory |
| `analytics` | Daily counts, no cookies, no personal data | The database | Memory |

`/privacy` writes itself from these switches. `/insights` shows counts and feedback to you only (your email in `OWNER_EMAILS` on Vercel).

Your own scripts on the live link (`npm run answers`, `npm run insights`) need `OWNER_TOKEN`: one long random value, set on Vercel and in your `.env.local`. It gets your eval runs past sign-in and the rate limit. The spend cap still counts them.

The rate limit counts each visitor by the address Vercel gives it. Off Vercel, a visitor could fake that address, so the app counts everyone as one visitor there, unless you set `TRUST_PROXY=1` behind your own proxy.

## Commands

You rarely need these yourself. Your AI coding tool runs them for you.

| Command | What it does |
|---|---|
| `npm install` | Downloads what the app needs, once |
| `npm run dev` | Runs the app on your laptop at http://localhost:3000 |
| `npm run build` | Checks the app builds the way Vercel will build it |
| `npm run lint` | Checks the code for common mistakes |
| `npm test` | Checks the agent and its approval step, sign-in, saving, limits, counts and the compare tabs, without any account or key |
| `npm run doctor` | Shows which switches are on and what each one still needs. Never prints a secret |
| `npm run answers -- <your link>` | Sends every example and guardrail test to your app and saves the answers in `evals/answers/` |
| `npm run eval` | Scores the saved answers with `evals/checks.json`, adds cost and time per answer, and writes `evals/results.md`. Checks marked `"type": "judge"` ask an AI grader (needs `AI_GATEWAY_API_KEY` in `.env.local`); you spot-check its verdicts in `evals/spot-check.md` |
| `npm run insights -- <your link>` | Prints your counts and feedback, ready for `log/user-feedback.md` |

## Rules for the whole course

- Real problems, never real personal or customer data. Remove names, emails and customer details before anything goes in here. This project is public.
- No keys or passwords in the project. On Vercel they go in Environment Variables. On your laptop they go in `.env.local`, which is never saved to GitHub (see `.env.example`). Never paste them into a chat.
- Free tiers by default. The spend cap and the cost per answer in `npm run eval` keep you honest about the bill.
- One change at a time. Look at the result before the next one.

Made for Prompt to Production by Dejan Krstic.
