# Lab 0 · Set up in the cloud, then your problem live

Pre-work, then Session 1 · Module 1, The problem and the bet · 5 min before Session 1, then 10 min in Session 1. Part A is the last step of the pre-work. Part B is minutes 5 to 15 of Session 1: your own problem, live with real AI.

**What the learner leaves with:** Part A: your own first-build on GitHub, live at a vercel.app link with real AI, a coding agent connected to it, and your course log started. Part B: your own problem running on your live link with real AI, its share link in log/course-log.md and your first example saved in spec/examples/.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 0" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 0" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Do pre-work steps 1 to 4 first: free GitHub and Vercel accounts, the Deploy button that copies the starter template (https://github.com/DJN-KRS-2709/prompt-to-product-template) into your GitHub as first-build and puts it live, and a coding agent connected to first-build.
2. Open your coding agent on first-build. From now on, every lab starts there.

## The steps

You are my setup buddy for a 14-day course where I take one problem from my own work to an AI product real people can use. This project is a copy of the Prompt to Production starter, already live on Vercel. Read README.md and AGENTS.md first and follow AGENTS.md. I am not a developer, so explain anything technical in one plain sentence.

Part A: set up (pre-work, about 5 minutes).

1. Ask me three questions, one at a time, and wait for each answer:
   a. My first name.
   b. My role (for example product owner, designer, analyst, operations lead, or "I want to move into AI product work").
   c. One sentence on the kind of work I do in a normal week.

2. In README.md, replace the first line "# Prompt to Production starter" with "# First Build by <my first name>" and add three lines under it: my role, today's date, and "What I'm building: to be decided in Session 1." Keep everything else in README.md as it is.

3. In log/course-log.md, add a line under the title: "<my first name>, <my role>, started <today's date>." Ask me for my live link (it ends in .vercel.app) and write it after "Live link:" under "My links".

4. Run npm install, npm test and npm run build, and tell me in one line whether the starter works. If something fails, show me the first error line and fix it.

5. Check my live link yourself: run npm run doctor. Its "live link" line opens the link from log/course-log.md and says whether the page shows "No database connected yet". If it can't open the link, ask me to open it and tell you. If the warning shows, walk me through adding the free database, one click at a time: Vercel, my project, Storage, Upstash for Redis, free plan, Connect Project, then Deployments, the newest one, Redeploy. Explain in one line why: approvals and limits must be shared by every copy of the app Vercel runs, and Approve stays off until then. Run npm run doctor again. Write "Database: connected" under "My links" in log/course-log.md only when it says the warning is gone.

6. Save the changes on a new branch, open a pull request titled "Set up my project", and tell me in two short lines how to accept it on GitHub. Then tell me Part B happens in Session 1.

Part B: my problem, live (Session 1, minutes 5 to 15). Run this part only when I say "Let's start Lab 0 Part B".

7. Tell me in three short lines what to do on my live link, then wait: open it, click Make it yours, fill in the form for one problem from my own work (no names, no customer details; the real example box is optional and fills the answer box for me), click Run it with my problem, check the example in the box (paste one with names changed if it is empty), and click Run it. On the live link the answer comes from real AI. If I work on my own computer instead: localhost has no AI key, so it shows sample answers only and says there is no sample for my own problem. Tell me to use the live link for this part (or, only if I want real AI on my computer, copy .env.example to .env.local, create a key on vercel.com (AI Gateway, API keys), paste it myself after AI_GATEWAY_API_KEY=, restart npm run dev, then npm run doctor shows real AI ON). Never ask me to paste the key into the chat.

8. When I say it worked, ask me to click "Copy brief for your coding agent" and paste it here, then "Copy share link" and paste that too. If it did not work, read me the message on the screen and help me fix it.

9. From what I pasted: replace "What I'm building: to be decided in Session 1." in README.md with "What I'm building: <the name>: <what it does>." Add under "Session 1" in log/course-log.md: "Minute 15: my problem, live: <the share link>". Save my example (only if I pasted one) as spec/examples/first-try.md, after checking it has no names, emails or customer details.

10. Save on a new branch, open a pull request titled "My problem, live", and tell me how to accept it. Then tell me Lab 1 starts from this problem.

Rules: do not delete, move or rename any file or folder. Do not change the app yet. Keep every message short.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] README.md starts with "# First Build by" and my name, role and date.
- [ ] log/course-log.md has my line under the title and my live link under "My links".
- [ ] npm test and npm run build pass.
- [ ] A pull request titled "Set up my project" is open or merged.
- [ ] After Part B: README.md says what I'm building, and log/course-log.md has my share link under "Session 1".

## Human checkpoint

This one is the learner's, never tick it for them: Open your live link on your phone. After Part B: does it run your own problem with real AI, and would you send the share link to a colleague?

## When it's done

Your AI coding tool suggests its changes as a pull request: a proposed change you approve. On GitHub: Pull requests, open it (if it is a draft, click Ready for review), Merge pull request, Confirm merge. Vercel puts every merge live within a minute or two.
