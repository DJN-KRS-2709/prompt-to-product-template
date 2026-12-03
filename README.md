# Prompt to Production starter

This is your project for Prompt to Production. Over 14 days you turn one problem from your job into a small AI product real people can use: live at a link, with sign-in, saved answers, limits that protect your bill, a privacy page and a feedback loop when you need them. Everything you make is saved here, in your own copy.

You don't need to write code. Your AI coding tool (Claude Code, ChatGPT Codex, Cursor or GitHub Copilot) does the typing, you make the product decisions, and every change shows up as a pull request you accept with one click.

## Set up once, before Session 1

The course pre-work walks you through this. You need it all before Session 1:

1. A free GitHub account, and your own copy of this template (Use this template, name it `first-build`, Public).
2. Node.js 22 or newer and Git on your computer. Check in a terminal: `node -v` shows v22 or higher, `npm -v` and `git --version` show a version.
3. A coding agent that runs on your computer, on a paid plan or with API credit (for example Cursor, Claude Code, Codex or GitHub Copilot in VS Code).
4. Your copy cloned to your computer (`git clone` with the link from the green Code button) and opened in your coding agent.
5. `npm install`, then `npm run dev`, and http://localhost:3000 shows the starter page.
6. Say **"Let's start Lab 0"** and merge its pull request.

If a step fails, message your instructor before Session 1 with the step, what you typed and the first error line. Never send a key or password.

## What's in here

| Folder or file | What it is | When you use it |
|---|---|---|
| `labs/` | Every lab in the course, one file each. Your AI coding tool reads them, you don't have to | Every lab |
| `spec/voices.md`, `spec/outcome-map.md`, `spec/bet.md`, `spec/brief.md` | Your three voices, your outcome map, your hypothesis and your product brief | Session 1 |
| `spec/loafly-brief.md` | Here's the scenario: the one-page Loafly project brief for Session 1 | Session 1 |
| `public/prototypes/` | Your Session 1 launch pages (one per voice, then a hypothesis page) and `compare.html` to flip through them in tabs. Never part of the app | Session 1 |
| `demo/loafly-launch/` | The Loafly brand, launch copy and product shot. Use this, not `DESIGN.md`, for the prototype pages | Session 1 |
| `skills/skill.md` | Your AI skill: the instructions the AI follows on every request | Session 1, then every time you improve it |
| `spec/interviews.md` | Notes from talking to people who have the problem | After Session 1 |
| `spec/examples/` | Your real examples, plus a sample answer for each | Session 2 |
| `app/` | The screen and the small AI part behind it | Session 2 on |
| `DESIGN.md` | Your colors, type and the parts the screen reuses. Your AI coding tool reads it before it changes the look | Session 2 on |
| `app/config.js` | The words on your screen, the real AI switch, and the production switches | Session 2 on |
| `lib/` | Sign-in, saving, limits and counts. You switch them on, you don't edit them | Session 3 on |
| `evals/` | Your eval sheet, your checks, your guardrail tests and the script that scores answers | Session 3 on |
| `log/` | Course log, feedback log, launch checklist, PRD, demo script, next 30 days | Every session |
| `demo/meeting-notes.md` | Sample meeting notes for the worked example, the meeting recap tool | Until Lab 3 |
| `AGENTS.md` | The rules your AI coding tool follows in this project, and where it finds each lab (`CLAUDE.md` points to it) | Always. Your agent drafts a short "About my product" in Lab 2 and you check it in Lab 3 |

Right now the project is a working example: a meeting recap tool. Paste messy meeting notes, get decisions, owners and open questions. You replace it piece by piece with your own product.

## How the labs work

Open your AI coding tool inside this project and say **"Let's start Lab 0"** (then Lab 1, Lab 2 and so on, as the course goes). It reads the lab from `labs/`, asks you one question at a time, does the work here and opens a pull request you merge. In Session 1 you also say **"Let's score my problems"** for a three-minute warm-up that saves your three problems, scored, in `spec/problems.md`. The list of labs is in [`labs/README.md`](labs/README.md).

## How it runs

- **The screen** is `app/page.jsx` and `app/AnswerBox.jsx`.
- **The AI part** is `app/api/answer/route.js`. It sends your input to an AI model through the Vercel AI Gateway, with `skills/skill.md` as the instructions.
- **Before real AI is on** (`useRealAI: false` in `app/config.js`), the screen shows the sample answers from `spec/examples/`.
- **On Vercel** the app signs in to the AI Gateway on its own. You don't copy any key.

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
| `analytics` | Daily counts, no cookies, no personal data | The database | Memory |

`/privacy` writes itself from these switches. `/insights` shows counts and feedback to you only (your email in `OWNER_EMAILS` on Vercel).

Your own scripts on the live link (`npm run answers`, `npm run insights`) need `OWNER_TOKEN`: one long random value, set on Vercel and in your `.env.local`. It gets your eval runs past sign-in and the rate limit. The spend cap still counts them.

## Commands

You rarely need these yourself. Your AI coding tool runs them for you.

| Command | What it does |
|---|---|
| `npm install` | Downloads what the app needs, once |
| `npm run dev` | Runs the app on your laptop at http://localhost:3000 |
| `npm run build` | Checks the app builds the way Vercel will build it |
| `npm run lint` | Checks the code for common mistakes |
| `npm test` | Checks sign-in, saving, limits and counts, without any account |
| `npm run doctor` | Shows which switches are on and what each one still needs. Never prints a secret |
| `npm run answers -- <your link>` | Sends every example and guardrail test to your app and saves the answers in `evals/answers/` |
| `npm run eval` | Scores the saved answers with `evals/checks.json` and writes `evals/results.md` |
| `npm run insights -- <your link>` | Prints your counts and feedback, ready for `log/user-feedback.md` |

## Rules for the whole course

- Real problems, never real personal or customer data. Remove names, emails and customer details before anything goes in here. This project is public.
- No keys or passwords in the project. On Vercel they go in Environment Variables. On your laptop they go in `.env.local`, which is never saved to GitHub (see `.env.example`). Never paste them into a chat.
- Free tiers only. The spend cap keeps it that way.
- One change at a time. Look at the result before the next one.

Made for Prompt to Production by Dejan Krstic.
