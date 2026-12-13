# Lab 4 · Switch on real AI

Session 2 · Module 2, Build the core AI feature · 20 min. Same chat as Lab 3.

**What the learner leaves with:** useRealAI: true in app/config.js, your live link answering with a real AI model through the Vercel AI Gateway, using skills/skill.md as its instructions, and the first real answers saved in evals/answers/.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 4" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 4" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Accept Lab 3 first (Merge) and check your link works with sample answers.
2. If Vercel asked for a payment method on your team in the pre-work, it needs to be there now. The model in app/config.js is on the AI Gateway free tier list.

## The steps

Keep being my builder. Follow AGENTS.md. Now the screen answers with real AI.

1. In one short paragraph, explain what changes: today the screen shows the sample answers in spec/examples/. After this change, app/api/answer/route.js sends what people type to an AI model through the Vercel AI Gateway, with skills/skill.md as the instructions. Explain an environment variable in one sentence (a setting the app reads on the server, kept out of the code, like a password). On my computer the app needs my own key in .env.local, which we set up in step 3. On Vercel it signs in on its own.

2. Set useRealAI: true in app/config.js. Keep the model as it is: it is current and on the AI Gateway free tier list. If it ever stops working, pick a current one from ai-gateway.vercel.sh/v1/models and update price in app/config.js with it. Run npm run lint, npm test and npm run build.

3. On my computer, real AI needs my own AI Gateway key in .env.local. Walk me through it one step at a time, waiting for me after each:
   a. Copy .env.example to .env.local. Check that .gitignore covers .env.local, so it is never committed.
   b. Tell me to create a key on vercel.com: AI Gateway, API keys, Create key.
   c. Tell me to open .env.local in my editor, paste the key after AI_GATEWAY_API_KEY= myself and save. Never ask me to paste it into the chat, never print it, and never put it in any other file. It is mine: I don't share it.
   d. Run npm run doctor and tell me whether it says the laptop key is set.

4. Restart npm run dev. Ask me to open http://localhost:3000 and run one real example. Ask what the badge above the answer says. If it says "Sample answer", read me the notice under the answer and help me fix it. If it shows an error, use the error text: a payment method on the Vercel team, a model that is not on the free tier, or a sign-in problem each have one fix. Do not guess.

5. When it shows "AI answer" and I'm happy with it, stop npm run dev, open a pull request titled "Session 2: real AI on" and tell me how to accept it. Then ask me to wait until Vercel shows Ready and run one real example on my live link. On Vercel the app signs in to the AI Gateway on its own, so the live link needs no key. Only if the live link says the AI Gateway did not accept the sign-in: walk me through adding AI_GATEWAY_API_KEY in Vercel (Project, Settings, Environment Variables), where I paste it myself, then redeploy. Then run npm run answers -- <my live link> to save the real answers for every example in evals/answers/. Show me the one that differs most from its sample answer and ask: better, worse, or different in a way I care about? Write my answer as one bullet under "Session 2" in log/course-log.md.

6. Add two more bullets under "Session 2": what I built, and the one thing I want to change about the answers. Open a pull request titled "Session 2: first real answers" and tell me how to accept it.

Short messages. Never print or ask for keys.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] useRealAI is true in app/config.js.
- [ ] npm run doctor says the laptop key is set, and git does not track .env.local.
- [ ] The live link shows "AI answer" for a real example.
- [ ] evals/answers/ has a saved answer for every example.

## Human checkpoint

This one is the learner's, never tick it for them: Put one real answer next to its sample answer: better, worse, or different in a way you care about?

## When it's done

Try real AI on your computer first. When you are happy, merge, wait for Vercel to show Ready, and try your live link on your phone with a real example. Homework: watch two people use it (log/user-feedback.md).
