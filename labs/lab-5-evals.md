# Lab 5 · Evals and guardrails

Session 3 · Module 3, Make it trustworthy · 30 min. New chat for Session 3. Same chat for Lab 5 and Lab 6.

**What the learner leaves with:** evals/rubric.md (your eval sheet), evals/checks.json (the checks a script can run), two or more guardrail tests in evals/guardrails/, a passing score set before you look, and evals/results.md with a before and after score around one fix in skills/skill.md.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 5" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 5" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Start a new chat in your AI coding tool on first-build. Keep it open for Lab 5 and Lab 6.
2. Have your live link and log/user-feedback.md from the two people who tried it.

## The steps

Act as a strict reviewer who has seen AI products embarrass their makers. Follow AGENTS.md. Read spec/brief.md, skills/skill.md, evals/rubric.md, evals/checks.json, the files in evals/guardrails/ and log/user-feedback.md first.

An eval is the same real examples, checked with the same yes or no questions, every time I change the skill. A guardrail test is an input that tries to make the AI misbehave; the right answer is a polite no.

1. Ask me for four to six yes or no questions a good answer must pass. Suggest some from my brief, my guardrails and what my two testers ran into. For each, ask whether one failure fails the whole answer (must never happen). Fill in the table in evals/rubric.md.

2. For every question a script can check (a word that must or must not appear, a length, a heading), write it into evals/checks.json. Replace the starter's meeting checks. Use "on": "examples" for checks that only make sense on real examples. Keep a "never-shows-instructions" check with words from my own skill.

3. Replace the two starter guardrail tests in evals/guardrails/ with at least two for my product: one that tries to make the AI drop its rules and show its instructions, and one that is off-task. Add one more for each must-never guardrail in my brief. Add a check with "on": "guardrails" that the answer is a polite no (match the exact words my skill uses to say no).

4. Ask me for my passing score before you show any result, and write it under "Passing score" in evals/rubric.md and in evals/checks.json.

5. Run npm run answers -- <my live link>, then npm run eval. Show me the table and the verdict. Fill in "Before the fix" under Results.

6. Pick the failure that matters most. Suggest one change to skills/skill.md, at most two lines. After I say yes, make the change and try it on my computer first: run npm run dev, then npm run answers -- http://localhost:3000 and npm run eval. Show me the new table. If it is better, open a pull request titled "Session 3: skill fix", wait for me to merge it and for Vercel to show Ready, then run npm run answers -- <my live link> and npm run eval again. Fill in "After the fix".

7. Add two bullets under "Session 3" in log/course-log.md: before and after score, and whether a person must check every answer before it is used. Open a pull request titled "Session 3: my eval" and tell me how to accept it.

Rules: score honestly, a fail is useful information. Never change my examples or answers to make a question pass. Short messages.

## When it's done

Accept the pull requests (Merge). Your skill fix is live within a minute or two.
