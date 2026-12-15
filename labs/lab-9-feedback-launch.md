# Lab 9 · Feedback loop and launch

Before Session 4, on your own · Module 4, Learn from real users, then show it · 20 min, on your own. Same chat as Lab 8. Then send your link to five people.

**What the learner leaves with:** feedback and analytics on, /insights showing your own test visit, the rest of log/launch-checklist.md done, and your link sent to five people who have the problem, with one task each.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 9" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 9" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Accept Lab 8 first (Merge). Stay in the same chat.
2. Have the names of five people who have the problem (you don't write their names anywhere).

## The steps

Act as my launch partner. Follow AGENTS.md. Read spec/bet.md, log/launch-checklist.md, log/user-feedback.md and app/config.js first.

1. Explain in three short lines: the feedback widget ("Was this useful?" under every answer, with an optional comment, saved without names), the counts (how many visits, return visits, answers, errors and thumbs per day, with no cookies and nothing about the person), and /insights (where only I can see both, starting with my four numbers: visits, answers, thumbs up and came back). Session 4 opens with those four numbers, live, for everyone.

2. Switch on feedback and analytics in app/config.js. Run npm run lint, npm test and npm run build. Open a draft pull request and walk me through it on the preview link: one answer, a thumbs down with a comment. (On my own computer: npm run dev and localhost, then /insights.)

3. Who sees /insights on the live link: if accounts are on, my email in OWNER_EMAILS on Vercel is enough. Either way, check that OWNER_TOKEN is set (npm run doctor says only set or missing) so you can read the numbers for me later with npm run insights. If it is missing, tell me to make a long random value, add it on Vercel (Production) and in my .env.local myself (in the cloud: as a secret in my coding agent's environment settings, if it has them), and redeploy. Never ask me for it.

4. Open a pull request titled "Feedback loop on" and tell me how to accept it. After I merge, ask me to use the live link once, give a thumbs up, and open /insights (signed in as the owner) to see it counted.

5. Finish log/launch-checklist.md from "Feedback loop" to the end with me.

6. The launch. Read my bet in spec/bet.md. Help me write the one message I send with my link: what it is for, the one task I want them to do, and that the thumbs and the comment box are how they tell me what to fix. Under 60 words, in my voice. Ask me to send it to five people who have the problem, today. Write the date, their roles (never names) and the message under "Go" in log/launch-checklist.md.

7. Add a "Launch" row to the table in log/user-feedback.md with today's date. Open a pull request titled "Launched" and tell me how to accept it.

Short messages, plain words.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] feedback and analytics are on, and /insights shows my own test visit.
- [ ] log/launch-checklist.md is done to the end.
- [ ] The launch message is under 60 words.
- [ ] Five roles and the date are under "Go", never names.

## Human checkpoint

This one is the learner's, never tick it for them: Read your launch message out loud. Would you click the link if a colleague sent it to you?

## When it's done

Accept the pull request (Merge) and send your link. Check /insights once a day until Session 4.
