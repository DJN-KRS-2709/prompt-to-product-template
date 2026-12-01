# Lab 4 · Switch on real AI

Session 2 · Module 2, Build the core AI feature · 20 min. Same chat as Lab 3.

**What the learner leaves with:** useRealAI: true in app/config.js, your live link answering with a real AI model through the Vercel AI Gateway, using skills/skill.md as its instructions, and the first real answers saved in evals/answers/.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 4" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Open with two short lines: what this lab produces and about how long it takes. Then check the "Before you start" list with them and begin with the first step.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 4" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Accept Lab 3 first (Merge) and check your link works with sample answers.
2. If Vercel asked for a payment method on your team in the pre-work, it needs to be there now. The models on the free tier list stay free.

## The steps

Keep being my builder. Follow AGENTS.md. Now the screen answers with real AI.

1. In one short paragraph, explain what changes: today the screen shows the sample answers in spec/examples/. After this change, app/api/answer/route.js sends what people type to an AI model through the Vercel AI Gateway, with skills/skill.md as the instructions. On Vercel this signs in on its own: no key goes anywhere. Explain an environment variable in one sentence (a setting the app reads on the server, kept out of the code, like a password) and say we don't need one for this.

2. Set useRealAI: true in app/config.js. Keep the model as it is: it is on the AI Gateway free tier list. Run npm run lint, npm test and npm run build. On my computer real AI would need a key in .env.local, so we try it on Vercel, where it needs none.

3. Open a pull request titled "Session 2: real AI on" and tell me not to merge it yet. Vercel posts a preview link on the pull request within a minute or two (sign in to Vercel if it asks). My live link doesn't change until I merge.

4. Ask me to open the preview link and run one real example. Ask what the badge above the answer says. If it says "Sample answer", read me the notice under the answer and help me fix it. If it shows an error, use the error text: a payment method on the Vercel team, a model that is not on the free tier, or a sign-in problem each have one fix. Do not guess.

5. When it shows "AI answer" and I'm happy with it, tell me how to accept the pull request and to wait until Vercel shows Ready. Then run npm run answers -- <my live link> to save the real answers for every example in evals/answers/. Show me the one that differs most from its sample answer and ask: better, worse, or different in a way I care about? Write my answer as one bullet under "Session 2" in log/course-log.md.

6. Add two more bullets under "Session 2": what I built, and the one thing I want to change about the answers. Open a pull request titled "Session 2: first real answers" and tell me how to accept it.

Short messages. Never print or ask for keys.

## When it's done

Try real AI on the preview link first. When you are happy, merge, wait for Vercel to show Ready, and try your live link on your phone with a real example. Homework: watch two people use it (log/user-feedback.md).
