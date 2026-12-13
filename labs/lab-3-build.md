# Lab 3 · Build your one screen, try it, then put it live

Session 2 · Module 2, Build the core AI feature · 40 min. 20 min to build it and open it on your own machine, 12 min to change it until it feels right, 8 min to put it live. Same chat for Lab 3 and Lab 4.

**What the learner leaves with:** Your one screen built the way your hypothesis page shows it, not just new words in app/config.js, three to five real examples in spec/examples/ with a sample answer for each, your one screen tried and changed until it feels right, then live at a public vercel.app link.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 3" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 3" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Bring your three to five real examples, names and customer details removed.
2. Check that your Vercel account is connected to GitHub (pre-work step 7).
3. Your coding agent runs your screen on your computer and you open it in your browser, the same way as in the pre-work.
4. Start a new chat in your AI coding tool on first-build and keep it open for Lab 3 and Lab 4.

## The steps

You are my builder. I am the product person, you write the code. Follow AGENTS.md. Read spec/brief.md, public/prototypes/hypothesis.html, spec/bet.md, skills/skill.md, app/config.js and DESIGN.md first. My hypothesis page becomes the real screen now.

0. Your first reply is a plan, in plan mode: read and plan, and change no file until I say "Go". Don't recap this lab and don't read me a checklist. Read the files above and spec/examples/ first. Then answer once, in this shape: one line on what my hypothesis page promises (its headline, how a person gives their input, what the answer looks like, its one signup); one line each on my hypothesis, my skill and my "## About my product" section in AGENTS.md; then a plan of at most six bullets for turning the page into the real screen, including which pieces of the page you will build for real, which examples you will use and which screen words you will change. End with "Go?" and nothing else. That is the only stop before the build. If I answer with a change instead of "Go", make it, show the plan again and ask "Go?" again. After "Go", do steps 1 to 6 without asking me anything else.

1. Look in spec/examples/. The starter's three meeting examples are launch-check, pricing-chat and weekly-sync. If it holds my own examples besides those, each with a .sample-answer.md, use them and tell me how many there are. Otherwise ask me for my real examples one at a time (three to five). If one contains names, email addresses, phone numbers or customer details, stop and ask me to replace them. Save each as spec/examples/<short-name>.md.

2. Make sure every one of my examples has a sample answer. If one is missing, write the answer my product should give, following skills/skill.md exactly, and save it next to it as spec/examples/<short-name>.sample-answer.md. These sample answers are what the screen shows until real AI is switched on in Lab 4. If you wrote any, show me one and ask if it looks right.

3. Build the screen my hypothesis page shows, not just new words. Change the screen words in app/config.js to match my hypothesis page and my brief: productName, oneLiner, inputLabel, placeholder, buttonLabel. Then rebuild app/AnswerBox.jsx so the screen asks and answers the way my page does:
   - If the page asks with pick buttons, build those buttons with the same words, and turn the picks (plus any optional note) into the one input the screen sends to /api/answer. Drop the starter's example chips and big blank text box when my page doesn't have them.
   - If the page shows the answer as a card (a badge, a next step, a preview), split the answer into that card, and show the plain text when an answer doesn't fit it.
   - If my brief or AGENTS.md names a hard line, like a safety rule, enforce it in code too, so the screen can't show the wrong answer.
   - Put the page's one signup right under the answer. It's a sample: it stays in the browser and says so.
   - Build exactly what the page shows on this first pass, nothing extra.
   - Put the rules in lib/ with a test in tests/. If a set of picks has no written sample answer, write the rule that builds one from skills/skill.md, so every pick shows an answer.
   Keep one call to /api/answer, the sample notice under the answer, useRealAI: false, and sign-in, history, feedback and the error states working. Do not touch features or limits.

4. Delete the starter's three meeting examples (launch-check, pricing-chat, weekly-sync and their sample answers) from spec/examples/ once mine are in.

5. Run npm run lint, npm test and npm run build. Fix anything that fails.

6. Let me try it before anyone else sees it. Run npm install if node_modules is missing, then npm run dev yourself, and leave it running. Check that http://localhost:3000 answers. Then send me one short message in this order. First, one line: it runs at http://localhost:3000, only on my computer, and nobody else can see it. Then end the message with exactly this block, and nothing after it:

   **Next step 1 (Improve locally):** Try it at http://localhost:3000 like a user would, and tell me one thing you want to improve (or say "Looks good, let's ship it").

   **Next step 2 (Ship to production):** Once you're happy with the local version, I'll save it on a branch, open a pull request for you to merge on GitHub, and walk you through deploying it live on Vercel (vercel.com/new -> Import -> Deploy).

7. Change it until it feels right. When I name one thing to improve, make that one change starting from the look of my hypothesis page, and carry it into DESIGN.md and the screen so the real screen still feels like my page. If I want my own colors, change them in DESIGN.md and app/globals.css together. Then say in one line what changed and to refresh localhost:3000, and end with the same two-step block. Stop after three changes. If I say anything like "looks good, let's ship it", "nothing else", "this is good", "it feels right" or "let's put it live", go straight to step 8 and then step 9. If I ask for something that adds a second screen, a login or anything my brief says I'm not building, remind me and suggest a visible, disabled button labeled "not built" instead.

8. Only when I say it feels right: run npm run lint, npm test and npm run build again. Stop npm run dev. Save on a new branch, open a pull request titled "Session 2: my one screen", and tell me how to accept it.

9. Put it live for others to see. After I merge, walk me through it one step at a time, waiting for me after each: on vercel.com click Add New, Project, Import next to first-build, then Deploy. No settings to change. Then ask me to paste the link (it ends in .vercel.app) and to open it on my phone and try one case. From now on, every merge goes live within a minute or two.

Write the link under "My links" in log/course-log.md. It goes in with the Lab 4 pull request. Short messages.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] The screen asks and answers the way my hypothesis page does, not just new words in app/config.js.
- [ ] Three to five of my examples are in spec/examples/, each with a sample answer, and the starter's meeting examples are gone.
- [ ] Any hard line from my brief is enforced in code, with a test in tests/.
- [ ] npm run lint, npm test and npm run build pass.

## Human checkpoint

This one is the learner's, never tick it for them: Use it at http://localhost:3000 like a user would, then on your phone once it's live. Would you hand it to someone who has the problem?

## When it's done

Merge only after you have tried the screen and it feels right. Then Vercel puts it live, and every later merge goes live within a minute or two.
