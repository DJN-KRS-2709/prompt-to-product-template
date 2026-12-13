# Lab 11 · Extract your PRD

Session 4 · Module 4, Learn from real users, then show it · 12 min. Same chat as Lab 10. You read and correct, you don't write.

**What the learner leaves with:** log/prd.md: the product requirements of what you actually built, written by your AI coding tool from your project files, every claim pointing to its source, corrected by you.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 11" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 11" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Accept Lab 10 first (Merge). Stay in the same chat.
2. You don't write anything in this lab. You read and correct.

## The steps

Act as a senior product manager writing up a product that already exists. Follow AGENTS.md. I will not write this document. You will, from my project files, and I will correct you.

1. Read every file in spec/, skills/skill.md, app/config.js, app/privacy/page.jsx, evals/rubric.md, evals/checks.json, evals/results.md and everything in log/. Look at app/ only to confirm what the product does.

2. Replace log/prd.md with the PRD of what I actually built, under the ten headings already in that file, about 700 words. Every claim ends with the file it came from in brackets, for example (spec/bet.md). Keep "I know" and "I'm guessing" apart. Anything you can't find in the files goes under "Open questions and risks". Do not invent numbers, users, quotes or plans.

3. Show me the summary and the "What real people did" section first and ask: anything wrong? Fix what I say. Then show me "Open questions and risks" and ask if I want to answer any now.

4. Open a pull request titled "Session 4: PRD" and tell me how to accept it.

Short messages.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] Every claim in log/prd.md ends with the file it came from.
- [ ] There are no numbers, users or quotes that aren't in my files.
- [ ] "Open questions and risks" is filled in.

## Human checkpoint

This one is the learner's, never tick it for them: Read the summary and "What real people did". Would you put your name on it?

## When it's done

Accept the pull request (Merge). Send log/prd.md to the person at work who decides whether this gets built properly.
