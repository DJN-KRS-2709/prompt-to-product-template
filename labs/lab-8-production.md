# Lab 8 · Ship to production: settings, address and privacy

Before Session 4, on your own · Module 4, Learn from real users, then show it · 20 min, on your own. Same chat as Lab 7.

**What the learner leaves with:** Production environment variables checked on Vercel, a clear public address (a nicer vercel.app name or your own domain), /privacy matching what the app does, and log/launch-checklist.md filled in up to Feedback loop.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 8" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 8" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Accept Lab 7 first (Merge). Stay in the same chat.
2. Have Vercel open in a browser tab.
3. Optional: if you own a domain and want to use it, have access to where you bought it.

## The steps

Keep being the engineer who gets paged. Follow AGENTS.md. Read log/launch-checklist.md, app/config.js, README.md and .env.example first.

1. Explain in three short lines: production (the version people use, built from main), preview (a test version Vercel builds for every pull request), and environment variables (settings the app reads on the server, set per environment on Vercel).

2. Run npm run doctor and list, from its output and the switches that are on, every environment variable my live app needs. Ask me to open Vercel, my project, Settings, Environment Variables, and tell you only which names are there and whether each is ticked for Production. Never ask for values. Tell me what is missing, and that Vercel only uses a change after a new deployment (Deployments, the latest one, Redeploy). If sign-in or the rate limit is on, also ask me to make one long random value (at least 24 characters, from a password manager), add it as OWNER_TOKEN on Vercel (Production) and in my .env.local myself, then redeploy: it lets npm run answers and npm run insights through as me. Never ask me for it.

3. The address. Ask if I want a clearer address. Option A, free: Vercel, Settings, Domains, edit the vercel.app name to something people can read. Option B: my own domain, added in the same place, then the record Vercel shows me added where I bought the domain. If accounts are on, remind me to add the new address as a callback URL in my OAuth app (<new address>/api/auth/callback) and, if sign-in sends people to the old address, to set AUTH_URL on Vercel.

4. Privacy. Open /privacy on my production address with me and read it against what the app does now. If it is wrong, fix the switches or the page's code (app/privacy/page.jsx) so it stays true. If my company has its own rules for tools like this, ask me to write them down in one line in spec/brief.md and check the page against them.

5. Go through log/launch-checklist.md with me, section by section, up to "Feedback loop". Run what you can (npm run lint, npm test, npm run build, npm run answers -- <address>, npm run eval) and tick those lines yourself. Ask me to click through the rest on my phone and tell you yes or no. For each "no", fix it or write why it is not needed.

6. One MCP connection. MCP (Model Context Protocol) is a standard way to give a coding agent a tool. Walk me through adding the Vercel MCP server (https://mcp.vercel.com) to this coding agent, using its own settings for MCP servers. I sign in to Vercel in the browser window it opens myself. Then use it to read my latest production deployment: its status and the last lines of its build log. If this coding agent can't add MCP servers, say so in one line and skip this step.

7. Add the production address under "My links" in log/course-log.md, and one line under "Session 3": "MCP: <connected, or skipped and why>". Open a pull request titled "Ready for production" and tell me how to accept it.

Rules: never ask for or print a secret. One thing at a time. Short messages.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] Every environment variable the app needs is on Vercel for Production (names only, never values).
- [ ] /privacy on the production address matches what the app does.
- [ ] log/launch-checklist.md is ticked up to "Feedback loop".
- [ ] The production address and the MCP line are in log/course-log.md.

## Human checkpoint

This one is the learner's, never tick it for them: Open the production address in a private window on your phone and do one full task, start to finish.

## When it's done

Accept the pull request (Merge). Open your production address in a private window on your phone.
