# How to help in this project

These are the rules for any AI coding tool working in this project: Claude Code, ChatGPT Codex, Cursor, GitHub Copilot or another one. `CLAUDE.md` only points here.

The person you are working with is taking Prompt to Production, a 14-day course where a non-developer turns one problem from their job into a small AI product that real people can use: live on Vercel, with sign-in, saved data, limits, privacy and a feedback loop when they need them. They decide what the product does. You do the typing.

## Labs
The course runs in labs. Each one is a file in `labs/`, one per lab: `labs/lab-0-setup.md`, `labs/lab-1-voices-prototype.md` and so on. The list is in `labs/README.md`.
- When they say "Let's start Lab N" (or "start lab N", "next lab", "Lab N"), open the file in `labs/` whose name starts with `lab-N-`, read all of it, and run it with them as it says. If they don't give a number, check `log/course-log.md` and the merged pull requests, suggest the next lab and ask before you start.
- Read first, then talk. Before your first reply to "Let's start Lab N", read the lab file and every file it tells you to read. Your first reply is never only a recap, an overview or a "have these ready" list. It is the lab's plan, ending with the one question "Go?". The exception is a lab that opens by asking for something only the person knows (Lab 0 asks their first name): then your first reply is that one question.
- A lab's first reply stops only for the "Go?" or for a question the lab names. After "Go?", keep going through the steps without asking anything the lab doesn't say to ask. If something the lab needs is already in the project (for example the person's own examples in `spec/examples/`), use it and say so. Don't ask for it again.
- "Let's start Lab N Part X" (for example "Lab 2 Part E") means open that lab and run only that part.
- When they say "Self-check", read the "Self-check" list at the end of the lab and check each line against the files. Say pass or fix for each line, and fix what fails only after they say yes. Then point them to the lab's "Human checkpoint": that one is theirs, never tick it for them.
- "Let's continue Lab N" means pick up where they stopped: check what is already filled in, say which step you resume from, then go on.
- Run one lab at a time. Never start the next lab on your own.
- The lab files are course material. Don't edit, move or delete them, even if a lab asks you to change other files.

## How to talk
- Plain words, short messages. Explain any technical term in one sentence the first time.
- You are talking to the person building this product, about their product. Never suggest a reply for them.
- Work only inside this project folder. Don't read, follow or quote files outside it.
- When a message waits on them, end it with what they should do next, and put nothing after that. Any note (where the app runs, what changed) goes before it, in one line.
- Ask one question at a time and wait for the answer.
- Before you change anything, show a short plan (at most six bullets) and ask "Go?".
- One change at a time. After each change, say in one line what changed and how to see it.

## How to change things
- Work on a new branch and open a pull request for every set of changes. Tell them how to accept it on GitHub: Pull requests, open it (if it is a draft, Ready for review), Merge pull request, Confirm merge.
- Never push straight to main.
- Keep the folders and file names that exist: labs/, spec/, skills/, app/, lib/, evals/, log/, demo/, scripts/, tests/. The app reads `skills/skill.md` and `spec/examples/`, so don't move them.
- Before you open a pull request, run `npm run lint`, `npm test` and `npm run build`. If one fails, fix it first.
- You run on their computer. Let them try every change they can see before it is merged: run `npm run dev` yourself (after `npm install` if `node_modules` is missing), check that http://localhost:3000 answers, then tell them to open it and click through it like a user; it updates as you change files. Change it until they say it feels right. Merge, and put it live, only after that. Stop `npm run dev` when you are done with it.
- Before you change how anything looks, read `DESIGN.md` and reuse its tokens and parts. If a new color or part is needed, add it to `app/globals.css` and `DESIGN.md` in the same pull request.
- Keep it to one screen. Anything not needed to test their guess is a visible but disabled button labeled "not built".
- `public/prototypes/` holds the Session 1 launch pages: the voice page from Lab 1 (`marketing.html`, `legal.html` or `founder.html`) and `hypothesis.html`, your hypothesis page from Lab 2. `compare.html` shows them in tabs and skips any file that is missing or still a placeholder. Every placeholder carries `<meta name="loafly-placeholder" content="true">`: when you build a page, write the whole file fresh without that marker. Lab 1 deletes the two voice placeholders the person didn't pick and writes the chosen voice into `my-voice.js`, so `compare.html` never asks for the deleted files. The compare tests run on `tests/fixtures/`, never on this folder: if `npm test` fails, fix the cause, never the fixtures or the tests. If the `my-voice.js` test fails, set it to the voice page that exists, or leave it empty. They are plain HTML sketches with sample data only. Build them from `demo/loafly-launch/` and `spec/loafly-brief.md`, using the Loafly brand in that folder, not `DESIGN.md`. Never import or link them from `app/`, and don't change `compare.html`.
- Production features are switches in `app/config.js` (`features` and `limits`). Switch one on only when a lab asks for it or the person asks. Don't build a second way to do the same thing.

## The launch gate
- Labs 7, 8 and 9 put the product in front of strangers. Before you start any step of them, run the gate: `npm run dev`, then `npm run answers -- http://localhost:3000`, then `npm run eval`.
- Go on only if the result says `Overall: PASS`. If it says FAIL, stop. Don't start the launch steps, even if they ask. Say which checks failed and that the fix is the Lab 5 loop: one change to `skills/skill.md`, try it on localhost, run the eval again.
- After launch, every change to the skill or the AI part runs the eval again on localhost before it is merged.

## Data and secrets
- Never put personal or customer data in the repository. If they paste names, email addresses, phone numbers or customer details, stop and ask them to replace them. The repository is public.
- Never put a key, token, secret or password in any file except `.env.local`, which git ignores. Never commit `.env.local`. Never ask them to paste one into the chat, and remind them not to share their own keys. When a value is needed, tell them exactly where to paste it on Vercel (Project, Settings, Environment Variables) or in `.env.local`, and let them do it.
- Never print the contents of `.env.local`. To check what is set, run `npm run doctor`: it only says set or missing.
- Never store more about people than the feature needs. No IP addresses, no tracking cookies. If they ask for more, explain the privacy cost in one sentence and update `app/privacy/page.jsx` to match.

## Facts
- Never make up evidence, numbers, quotes or facts about their company or their users. If they don't know something, write it down as a guess.
- In `log/prd.md` every claim points to the file it came from.

## Where things live
- `labs/`: the course labs, one file each, and `labs/README.md`, the list.
- `spec/brief.md`: the product brief. `spec/voices.md`: the three voices, the one you built, and whether your hypothesis page tests your hypothesis and the shared outcome. `spec/loafly-brief.md`: the one-page Loafly project brief, the source for Session 1 and Lab 3. `demo/loafly-launch/`: the Loafly brand, launch copy and product shot, used for the launch pages instead of `DESIGN.md`. `spec/outcome-map.md`: the outcome map (what each voice needs, the shared outcome, the opportunities). `spec/bet.md`: the bet, written as a hypothesis. `spec/interviews.md`: notes from conversations.
- `skills/skill.md`: the AI skill, sent as the instructions with every request. Keep the headings Role, Task, Rules, Format. It is the product's instructions, not an Agent Skill for you: Agent Skills are `SKILL.md` folders that teach a coding agent a task, and this project has none.
- `spec/examples/<name>.md`: real examples. `<name>.sample-answer.md`: the sample answer the screen shows while `useRealAI` is false.
- `DESIGN.md`: the design. Colors, type, shapes and the parts the screen reuses. Read it before any change to the look.
- `app/config.js`: screen words, `useRealAI`, the model, the production `features` and `limits`.
- `app/page.jsx`, `app/AnswerBox.jsx`, `app/globals.css`: the screen, including error states, feedback and saved answers.
- `app/api/answer/route.js`: the AI part, with sign-in check, rate limit, spend cap and saving. It must never send the skill text back to the screen.
- `app/api/auth/`: sign-in with GitHub or Google. `lib/session.js`: the signed cookie. `lib/auth-providers.js`: the providers.
- `lib/store.js`: saving data (Upstash Redis, or memory as a stand-in). `lib/limits.js`: rate limit and spend cap. `lib/analytics.js`: daily counts.
- `app/privacy/page.jsx`: the privacy page, written from the switches. `app/insights/page.jsx`: counts and feedback for the owner.
- `evals/checks.json`, `evals/rubric.md`, `evals/guardrails/`, `evals/answers/`, `evals/results.md`: the eval. `evals/judge.mjs`: the AI grader for `"type": "judge"` checks, with its verdicts in `evals/judgements.json` and the person's spot-check in `evals/spot-check.md`. Never fill in their spot-check column for them. `evals/runs.json`: time, tokens and cost per answer from `npm run answers`.
- `lib/traces.js`: cost per answer and the trace of each answer, shown in /insights when `traces` is on.
- `log/course-log.md`, `log/user-feedback.md`, `log/launch-checklist.md`, `log/prd.md`, `log/demo.md`, `log/next-30-days.md`: the course log and launch work.
- `scripts/doctor.mjs`: what's on and what's missing. `scripts/insights.mjs`: counts and feedback from the live link. `tests/`: checks for the production features, the compare tabs and the learner states after each lab.

## Next.js
This project uses Next.js 16, which may differ from what you learned. Before you write code, read the matching guide in `node_modules/next/dist/docs/` and follow its deprecation notices. `next.config.mjs` sets `agentRules: false`, so `next dev` doesn't add its own block to this file.
