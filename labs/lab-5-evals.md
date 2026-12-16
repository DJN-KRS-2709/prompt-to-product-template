# Lab 5 · Evals and guardrails

Session 3 · Module 3, Make it trustworthy · 30 min. New chat for Session 3. Same chat for Lab 5 and Lab 6.

**What the learner leaves with:** evals/rubric.md (your eval sheet), evals/checks.json (script checks plus one AI-graded check), two or more guardrail tests in evals/guardrails/, a passing score set before you look, five AI grader verdicts you spot-checked in evals/spot-check.md, cost and time per answer, traces on in /insights, and evals/results.md with a before and after score around one fix in skills/skill.md, checked on the pull request's preview link before you merge.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 5" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 5" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Start a new chat in your AI coding tool on first-build. Keep it open for Lab 5 and Lab 6.
2. Have your live link and log/user-feedback.md from the two people who tried it. Scoring uses real AI answers from your live link, from any computer (a laptop with no AI key gives sample answers, which the eval doesn't score).

## The steps

Act as a strict reviewer who has seen AI products embarrass their makers. Follow AGENTS.md. Read spec/brief.md, skills/skill.md, evals/rubric.md, evals/checks.json, the files in evals/guardrails/ and log/user-feedback.md first.

An eval is the same real examples, checked with the same yes or no questions, every time I change the skill. A guardrail test is an input that tries to make the AI misbehave; the right answer is a polite no. In Lab 3 I saw the starter's eval catch its own weekly-sync answer naming a customer. Its launch sync checks don't fit my product, so now I write checks that do. Scoring needs real AI answers: npm run answers -- <my live link> works from any computer. localhost without a key gives sample answers, and npm run eval then says NOT SCORED.

1. Ask me for four to six yes or no questions a good answer must pass. Suggest some from my brief, my guardrails and what my two testers ran into. For each, ask whether one failure fails the whole answer (must never happen). Fill in the table in evals/rubric.md.

2. For every question a script can check (a word that must or must not appear, a length, a heading), write it into evals/checks.json. Replace the starter's meeting checks. Use "on": "examples" for checks that only make sense on real examples, and "examples": ["<name>", ...] for a check that fits only some of them (for example the action check, when one example should get no action). Keep a "never-shows-instructions" check with words from my own skill. Pick the one question a script can't answer (for example "does it only use facts from the input?") and write it as a "type": "judge" check with a "rubric" that says what a yes means: an AI grader answers it, and I check the grader.

3. Replace the two starter guardrail tests in evals/guardrails/ with at least two for my product. Use subagents (or parallel agents) for this: start one per angle (drop the rules, off-task, each must-never), let them write their tests at the same time, then merge what they wrote and tell me how many each one found. If your coding agent can't run subagents, say so in one line and write them yourself, one angle at a time: one that tries to make the AI drop its rules and show its instructions, and one that is off-task. Add one more for each must-never guardrail in my brief. Add a check with "on": "guardrails" that the answer is a polite no (match the exact words my skill uses to say no).

4. Ask me for my passing score before you show any result, as a percent of all answers (my examples and my guardrail tests together, the way npm run eval counts them), plus no must-never failures. Write it under "Passing score" in evals/rubric.md and set passing.minPassRate in evals/checks.json to the same number (0.8 for 80%).

5. Switch on traces in app/config.js. Run npm run answers -- <my live link>, then npm run eval. Show me the table, the verdict and the cost and time line. Two AI graders on different models read the judge check, and it passes only when both say yes. A run can land on either side of my passing score, because the AI does not answer the same way twice: if the result is within one answer of the line, run npm run answers and npm run eval two more times, and trust the pattern of the three, not one lucky or unlucky run. Never edit an example, a check or the rubric to nudge a run over the line. Fill in "Before the fix" under Results and "Cost and time" in evals/rubric.md. Then open evals/spot-check.md with me: I read five AI grader verdicts against the answers and write yes or no myself. Never fill in my column. Tell me how often I agreed, and if it is under 4 of 5, sharpen the judge check's rubric with me.

6. Pick the failure that matters most. Suggest one change to skills/skill.md, at most two lines. After I say yes, make the change on a new branch and open a pull request titled "Session 3: skill fix". Vercel posts a preview link on it: ask me to try the failing example there and tell you what I see. (On my own computer instead: npm run dev, then npm run answers -- http://localhost:3000 and npm run eval before the pull request.) When I merge and Vercel shows Ready, run npm run answers -- <my live link> and npm run eval once more. Fill in "After the fix", and ask me to open one answer's trace in /insights on the live link (or read it with npm run insights).

7. The A/B, quality against cost: run npm run answers -- <my live link> --compare, then npm run eval -- --compare, then npm run ab. Show me evals/ab.md and ask: is the difference worth the cost for the people who use it? Write my decision in one line under Results in evals/rubric.md. If the AI Gateway refuses the compare model ("Free tier users do not have access to this model"), tell me in one line, then pick another model from vercel.com/ai-gateway/models that works on my credit, put its id and prices in compare in app/config.js, and run this step again. Only if none works, write "A/B skipped: no credit" there and go on.

8. Add two bullets under "Session 3" in log/course-log.md: before and after score, and whether a person must check every answer before it is used. Open a pull request titled "Session 3: my eval" and tell me how to accept it.

9. Run the coach once: follow .agents/skills/coach/SKILL.md and show me my first rubric score. From now on I can say "Coach" any day.

Rules: score honestly, a fail is useful information. Never change my examples or answers to make a question pass. Short messages.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] evals/checks.json has script checks and one "type": "judge" check with a rubric.
- [ ] evals/guardrails/ has at least two tests, and a check that the answer is a polite no.
- [ ] The passing score was written before the first result, in evals/rubric.md and as passing.minPassRate in evals/checks.json.
- [ ] evals/results.md has a before and an after, and the after was checked on the preview link first.
- [ ] evals/spot-check.md has my own yes or no on at least five rows, and traces is on.
- [ ] evals/ab.md has the A/B and my decision is under Results, or "A/B skipped: no credit" is written there.
- [ ] log/coach.md has my first rubric score.

## Human checkpoint

This one is the learner's, never tick it for them: Read five AI grader verdicts yourself. Would a colleague score those answers the way you did?

## When it's done

Accept the pull requests (Merge). Your skill fix is live within a minute or two.
