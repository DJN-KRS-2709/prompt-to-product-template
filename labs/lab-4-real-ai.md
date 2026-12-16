# Lab 4 · Your data and one action

Session 2 · Module 2, Build the core AI feature · 20 min. Same chat as Lab 3. Real AI has been on since minute 15 of Session 1; this lab gives it your data and one action.

**What the learner leaves with:** agent.archetype, data/ (or a linked Google Sheet) and one action in agent.actions in app/config.js, a sample action for each example, the action checks in evals/checks.json pointing at your action, your live link proposing the action and running it only after Approve, and the first real answers saved in evals/answers/.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 4" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 4" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Accept Lab 3 first (Merge) and check your live link works.
2. Think of the data your product should look things up in (a list of people, products, rules, opening hours) and the one thing it should do after it answers (send a message, create a task, add a row).

## The steps

Keep being my builder. Follow AGENTS.md. Read app/config.js (the agent block), lib/agent/, data/README.md, spec/brief.md and skills/skill.md first. Real AI is already on. Now my product gets my data and one action.

1. In one short paragraph, explain what changes: today the AI answers from what people type. After this lab it can look things up in my data with a tool, and propose one action. The action never runs on its own: the screen shows it and a person clicks Approve or Turn down. Approve sends back only an id; the server keeps what the agent proposed and runs exactly that, once (lib/agent/pending.js), so nobody can edit or replay an approval. It keeps it in the database from Lab 0, so Approve works on whichever copy of the app Vercel runs. Never change that. Explain a tool in one sentence (something the AI can ask the app to do, like search a list).

2. Ask me which kind of product mine is, and explain each in one line: an agent that acts (it answers, then proposes the action), a copilot on my data (it answers from my data and names where each fact came from), or photo or voice in (people add a photo or speak). Set agent.archetype in app/config.js.

3. My data. Ask me what my product should look things up in. Replace data/team.csv and data/projects.md with a small sample of it: CSV for lists, Markdown with "## " sections for notes and rules. Sample data only: the repository is public, so no real names, emails or customer details. If my real data lives in a Google Sheet, tell me how to publish one tab as CSV (File, Share, Publish to web) and to paste that link myself on Vercel as DATA_SHEET_CSV_URL (Project, Settings, Environment Variables). Only if nobody else should see that data: tell me to keep it in sample files instead.

4. My one action. Ask me what the one thing is, who it goes to, and what it needs (its fields). Replace send_follow_up in agent.actions with mine: an id in snake_case, a label for the button, a one-line description and each field with a plain description. Then write spec/examples/<name>.sample-action.json for each of my examples that should get the action, the action my product should propose for it. An example that should get no action gets no sample action file: tell me which ones. Ask if one looks right.

5. Where the action goes. Explain that without ACTION_WEBHOOK_URL an approved action is a dry run: it shows on the screen and in /insights, and nothing leaves the app. If I want it real now, walk me through a Zapier or Make webhook (a "Catch Hook" trigger, then the step that sends the message or creates the task) and tell me to paste its URL myself on Vercel as ACTION_WEBHOOK_URL. Never ask me to paste it into the chat. Otherwise we stay on the dry run.

6. In evals/checks.json, point the proposedAction check at my action id. If some examples should get no action, scope that check to the ones that should with "examples": ["<name>", ...] instead of "on": "examples". Keep looked-up-owners (rename it to fit my data), no-action-off-task and no-customer-names-in-action. Run npm run lint, npm test and npm run build. Fix anything that fails. npm test includes tests/approval.test.mjs, which sends a forged approval and a second approve for the same card; both must be refused.

7. Open a pull request titled "Session 2: my data and one action". Send me its Vercel preview link and ask me to run one real example there: does it show "What the agent did" with a search of my data, and the approval card with my action? Ask me to click Approve and read me what it says. If it says the approval expired, check my live link for the "No database connected yet" warning and add the database first (Lab 0, step 5). If the answer is "Sample answer", read me the notice under it and help me fix it, using the error text, never a guess.

8. When I'm happy, tell me how to merge. After Vercel shows Ready, run npm run answers -- <my live link> to save the real answers and what the agent did for every example in evals/answers/ (on my own computer, the live link works too: it has real AI). Don't run npm run eval yet: its checks are still the starter's launch sync checks, which don't fit my examples, and Lab 5 replaces them with mine. Show me the example whose answer differs most from its sample answer and ask: better, worse, or different in a way I care about? Write three bullets under "Session 2" in log/course-log.md: what I built, my one action, and the one thing I want to change about the answers. Open a pull request titled "Session 2: first real answers" and tell me how to accept it.

Only if I work on my own computer: real AI there needs my own AI Gateway key in .env.local. Copy .env.example to .env.local, tell me to create a key on vercel.com (AI Gateway, API keys) and paste it myself after AI_GATEWAY_API_KEY=, then run npm run doctor. Never ask me to paste it into the chat, never print it.

Short messages. Never print or ask for keys or webhook URLs.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] agent.archetype and my one action are set in app/config.js, and data/ holds sample data only (or DATA_SHEET_CSV_URL is set on Vercel).
- [ ] Every example that should get the action has a .sample-action.json, and the proposedAction check names my action (scoped with "examples" if some get none).
- [ ] On the live link a real example shows "AI answer", a search of my data under "What the agent did", and my action waiting for Approve.
- [ ] npm test passes tests/approval.test.mjs: a forged approval and a second approve for the same card are refused.
- [ ] evals/answers/ has a saved answer and an .actions.json for every example.

## Human checkpoint

This one is the learner's, never tick it for them: Click Turn down once and Approve once. Would you trust it to do this for someone else, with you only clicking Approve?

## When it's done

Try it on the preview link first: one real example, open "What the agent did", then Approve. When you are happy, merge, and try your live link on your phone. Homework: watch two people use it (log/user-feedback.md).
