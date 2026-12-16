# Lab 7 · Limits, spend cap and error states

Before Session 4, on your own · Module 4, Learn from real users, then show it · 20 min, on your own. On your own after Session 3. New chat for Labs 7, 8 and 9. It starts with the launch gate: your eval must pass first.

**What the learner leaves with:** Your eval passing the launch gate, then rateLimit and spendCap (on since Lab 0) set to limits that fit your users, every error state tried and worded with a next step, and a cost line in spec/bet.md.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 7" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 7" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Start a new chat in your AI coding tool on first-build. Keep it open for Labs 7, 8 and 9.
2. Have your live link open on your phone.
3. Your eval from Lab 5 must pass on real AI answers from your live link (a laptop with no AI key gives sample answers, which can't pass). If it doesn't pass, your coding agent stops at the gate and helps you fix the skill first.

## The steps

Act as the engineer who gets paged at 3 a.m. when an app breaks or runs up a bill. Follow AGENTS.md. Read spec/brief.md, spec/bet.md, evals/rubric.md, app/config.js and app/AnswerBox.jsx first.

The launch gate comes first, as AGENTS.md says: npm run answers -- <my live link>, then npm run eval, and show me the table. The live link has real AI, so this works from my own computer too (localhost counts only with npm run dev and a key in .env.local). If it says NOT SCORED, no model was called: run it again against my live link. Go on only if it says Overall: PASS. If it lands within one answer of my passing score, run it two more times first, because a run can land on either side of the line. If it says FAIL, stop here: don't start any step below, even if I ask. Tell me which checks failed and that the fix is the Lab 5 loop: one change to skills/skill.md, try it on the preview link, run the eval again. When it passes, add a bullet under "Session 3" in log/course-log.md with "Launch gate passed", the score and the date. Then go on.

1. Explain in three short lines: a rate limit (each person gets a number of answers per few minutes, so one person or script can't use it all), a spend cap (a daily ceiling for the whole app, so a busy day or misuse can't run up the AI bill), and why both are counted in the database on Vercel.

2. Ask me how many answers one real person needs in ten minutes, and how many people I expect on a busy day. Suggest numbers for limits in app/config.js: answersPerWindow, windowMinutes, answersPerDay, tokensPerDay. Explain tokensPerDay in one line (a token is about three quarters of a word; each answer uses the skill, the input and the answer). rateLimit and spendCap are on from the start with small numbers, because your link is public from minute 15. Set the numbers that fit my users.

3. Open a draft pull request and walk me through every error state on its preview link (on my own computer: npm run dev and localhost), one at a time, and show me what the screen says: empty input, an input longer than settings.maxInputChars, going over the rate limit (set answersPerWindow to 2 for the test, then back; the count lasts until the window ends, so I may wait up to windowMinutes before I can ask again), and the spend cap (set answersPerDay to 1 for the test, then back; it counts only real AI answers, so on my own computer it needs my key in .env.local). For each, ask me: does the message say what happened and what to do next, in words my users use? Reword any that don't, in app/api/answer/route.js or app/AnswerBox.jsx, without changing how the limits work.

4. A browser agent tests it like a stranger. Use your browser tool (Claude in Chrome, the Codex or Cursor browser). If you have none, add the Playwright MCP server (npx @playwright/mcp@latest in your MCP settings) and use that. Open the preview link yourself and do three things: one real example start to finish including Approve, an empty input, and the limit. Tell me what broke, with a screenshot of each. Fix what broke before step 5.

5. From now on a failing eval stops a merge: in .github/workflows/checks.yml, change continue-on-error: true to false on the "Eval on the saved answers" step only. The file has a second continue-on-error: true on the coach comment step: leave that one as it is. Run npm run lint, npm test, npm run build and npm run doctor. If my live link shows the "No database connected yet" warning, walk me through adding the free Upstash Redis database in Vercel (Storage, Upstash for Redis, free plan, Connect Project) so the limits count across server copies.

6. Under "What it costs" in spec/bet.md, add one line: my daily cap in answers and tokens, the average cost per answer from the last npm run eval, and what a full day at the cap would cost.

7. Open a pull request titled "Limits and error states" and tell me how to accept it. After I merge, ask me to go over my own rate limit on the live link from my phone and tell you what I saw.

Short messages. Never print or ask for keys.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] log/course-log.md says "Launch gate passed" with the score and date.
- [ ] rateLimit and spendCap are on, and the test values are set back.
- [ ] Every error message says what happened and what to do next.
- [ ] spec/bet.md has the cost line.
- [ ] The "Eval on the saved answers" step in .github/workflows/checks.yml has continue-on-error: false, and the coach comment step still has true.

## Human checkpoint

This one is the learner's, never tick it for them: Go over your own limit on your phone. Is the message clear to someone who isn't you?

## When it's done

Accept the pull request (Merge) and try going over your own limit on the live link.
