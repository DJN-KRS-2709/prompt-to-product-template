# Prompt to Product starter

This is your project for Prompt to Product. Over 14 days you turn one problem from your job into a small AI product, live at a link you can send. Everything you make is saved here, in your own copy.

You don't need to write code. Your AI coding tool (Claude Code, ChatGPT Codex, Cursor or GitHub Copilot) does the typing, you make the product decisions, and every change shows up as a pull request you accept with one click.

## What's in here

| Folder or file | What it is | When you use it |
|---|---|---|
| `spec/spec.md` | Your one-page spec | Session 1 |
| `skills/skill.md` | Your AI skill: the instructions the AI follows on every request | Session 1, then every time you improve it |
| `spec/examples/` | Your real examples, plus a sample answer for each | Session 2 |
| `app/` | The one screen and the small AI part behind it | Sessions 2 and 3 |
| `app/config.js` | The words on your screen, and the switch for real AI | Sessions 2 and 3 |
| `evals/` | Your rubric, your checks and the script that scores saved answers | Session 4 |
| `log/course-log.md` | Three bullets after every session | Every session |
| `demo/meeting-notes.md` | Made-up meeting notes for the Session 1 demo | Session 1 |
| `AGENTS.md` | The rules your AI coding tool follows in this project (`CLAUDE.md` points to it) | Always, you don't edit it |

Right now the project is a working example: a meeting recap tool. Paste messy meeting notes, get decisions, owners and open questions. You replace it piece by piece with your own product.

## How it runs

- **The screen** is `app/page.jsx` and `app/AnswerBox.jsx`.
- **The AI part** is `app/api/answer/route.js`. It sends your input to an AI model through the Vercel AI Gateway, with `skills/skill.md` as the instructions.
- **Before real AI is on** (`useRealAI: false` in `app/config.js`), the screen shows the sample answers from `spec/examples/`. That's Session 2.
- **On Vercel** the app signs in to the AI Gateway on its own. You don't copy any key. That's Session 3.

## Commands

You rarely need these yourself. Your AI coding tool runs them for you.

| Command | What it does |
|---|---|
| `npm install` | Downloads what the app needs, once |
| `npm run dev` | Runs the app on your laptop at http://localhost:3000 |
| `npm run build` | Checks the app builds the way Vercel will build it |
| `npm run answers -- <your link>` | Sends every example to your app and saves the answers in `evals/answers/` |
| `npm run eval` | Scores the saved answers with `evals/checks.json` and writes `evals/results.md` |

## Rules for the whole course

- Real problems, never real personal or customer data. Remove names, emails and customer details before anything goes in here. This project is public.
- No keys or passwords in the project. On Vercel you don't need any. On your laptop a key goes in `.env.local`, which is never saved to GitHub (see `.env.example`).
- One change at a time. Look at the result before the next one.

Made for Prompt to Product by Dejan Krstic.
