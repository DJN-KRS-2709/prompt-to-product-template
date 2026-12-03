# Lab 3 · Build your one screen, try it, then put it live

Session 2 · Module 2, Build the core AI feature · 40 min. 20 min to build it and open it on your own machine, 12 min to change it until it feels right, 8 min to put it live. Same chat for Lab 3 and Lab 4.

**What the learner leaves with:** app/config.js with your screen words, three to five real examples in spec/examples/ with a sample answer for each, your one screen tried and changed until it feels right, then live at a public vercel.app link.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 3" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Open with two short lines: what this lab produces and about how long it takes. Then check the "Before you start" list with them and begin with the first step.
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

You are my builder. I am the product person, you write the code. Follow AGENTS.md. Read spec/loafly-brief.md, public/prototypes/hypothesis.html, spec/bet.md, spec/brief.md, skills/skill.md, app/config.js, demo/loafly-launch/brand.md and DESIGN.md first. The hypothesis page from Session 1 becomes the real screen now.

0. Show me the "## About my product" section you drafted in AGENTS.md in Session 1 and ask what to change. Fix it before anything else.

1. Ask me for my real examples one at a time (three to five). If one contains names, email addresses, phone numbers or customer details, stop and ask me to replace them. Save each as spec/examples/<short-name>.md.

2. For each example, write the answer my product should give, following skills/skill.md exactly, and save it next to it as spec/examples/<short-name>.sample-answer.md. These sample answers are what the screen shows until real AI is switched on in Lab 4. Show me one and ask if it looks right.

3. Change the screen words in app/config.js to match the hypothesis page and my brief: productName, oneLiner, inputLabel, placeholder, buttonLabel. Reuse the promise and the words from the hypothesis page where they fit. Keep useRealAI: false. Do not touch features or limits.

4. Delete the starter's three meeting examples (launch-check, pricing-chat, weekly-sync and their sample answers) from spec/examples/ once mine are in.

5. Run npm run lint, npm test and npm run build. Fix anything that fails.

6. Let me try it before anyone else sees it. Run npm install if node_modules is missing, then npm run dev, and leave it running. Tell me to open http://localhost:3000 in my browser and click one of my examples like a user would. Tell me in one line that this runs only on my computer and nobody else can see it.

7. Change it until it feels right. Ask me: "What is the one thing on the screen that feels least like you would design it?" Make that one change starting from the Loafly brand in demo/loafly-launch/, and carry it into DESIGN.md and the screen so the real screen still feels like Loafly. Tell me to refresh localhost:3000 and look again. If I want my own colors, change them in DESIGN.md and app/globals.css together. Then ask once more. Stop when I say it feels right, or after three changes. If I ask for something that adds a second screen, a login or anything my brief says I'm not building, remind me and suggest a visible, disabled button labeled "not built" instead.

8. Only when I say it feels right: run npm run lint, npm test and npm run build again. Stop npm run dev. Save on a new branch, open a pull request titled "Session 2: my one screen", and tell me how to accept it.

9. Put it live for others to see. After I merge, walk me through it one step at a time, waiting for me after each: on vercel.com click Add New, Project, Import next to first-build, then Deploy. No settings to change. Then ask me to paste the link (it ends in .vercel.app) and to open it on my phone and click one example. From now on, every merge goes live within a minute or two.

Write the link under "My links" in log/course-log.md. It goes in with the Lab 4 pull request. Short messages.

## When it's done

Merge only after you have tried the screen and it feels right. Then Vercel puts it live, and every later merge goes live within a minute or two.
