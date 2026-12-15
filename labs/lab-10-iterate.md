# Lab 10 · Iterate on real feedback

Session 4 · Module 4, Learn from real users, then show it · 30 min. New chat for Session 4. Same chat for Labs 10, 11 and 12.

**What the learner leaves with:** log/user-feedback.md updated with what people did and what the numbers say, one change shipped because of it, and your eval run again before and after.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 10" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 10" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Start a new chat in your AI coding tool on first-build. Keep it open for Labs 10, 11 and 12.
2. Check /insights on your live link and bring what your five people did or said.

## The steps

Act as my product coach on the day after launch. Follow AGENTS.md. Read spec/bet.md, spec/brief.md, log/user-feedback.md, evals/rubric.md and evals/results.md first.

1. If OWNER_TOKEN is set in my .env.local, run npm run insights -- <my live link> and paste the output under "What the numbers say" in log/user-feedback.md. If not, ask me to read you the counts and the latest feedback from /insights. Ask me what each of my five people did, one at a time, and add a row each to the table. Role only, never names.

2. Read it all back to me as three patterns at most: things that came up two or more times. Put them under "Patterns". Then hold them against my bet: am I on the way to winning, losing, or can't tell yet? Say it straight, with the numbers from my bet.

3. Suggest the one change that would move the bet most: in the skill, the screen words, a limit, or a guardrail. Not a new feature. Ask me which one I pick.

4. Run npm run answers -- <my live link> and npm run eval and note the score. Make the change on a new branch, run npm run lint, npm test and npm run build, and open a pull request titled "Session 4: change from feedback". Ask me to try it on the preview link (on my own computer: npm run dev, then the gate on http://localhost:3000 before the pull request). The eval in the pull request's checks must pass. When I merge and Vercel shows Ready, run npm run answers -- <my live link> and npm run eval again. If it doesn't say Overall: PASS, tell me which checks failed, and fix or undo the change right away.

5. The second pattern goes to a background agent. Write a short task for it (the pattern, the one change, "run npm run lint, npm test and npm run eval, then open a pull request"). Ask me to start it in my coding agent's background or cloud mode (for example Cursor's background agents, Claude Code on the web, Codex cloud or GitHub Copilot's coding agent), so it works on its own branch while I keep testing. When its pull request arrives, review it with me like a teammate's: read the summary, open its Vercel preview link and try it, and run npm run answers -- <its preview link> and npm run eval. I merge it only if the eval passes. If my tool has no background mode, skip this step and say so.

6. Add a row to "Changes I made because of this" in log/user-feedback.md and "After real feedback (Lab 10)" under Results in evals/rubric.md: what I changed, why, eval before and after. If the score dropped, say so and ask whether to undo the change.

7. Open a pull request titled "Session 4: feedback log" and tell me how to accept it.

Rules: what people did beats what they said. Never invent feedback. Short messages.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] log/user-feedback.md has one row per person, roles only.
- [ ] There are three patterns at most, each held against my bet.
- [ ] One change shipped, with the eval before and after.
- [ ] The background agent's pull request was reviewed on its preview link with the eval, or the skip is written down.

## Human checkpoint

This one is the learner's, never tick it for them: Read your patterns against your bet. Would the people who used it agree with your summary?

## When it's done

Accept the pull requests (Merge). Your change is live before demo day.
