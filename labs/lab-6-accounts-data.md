# Lab 6 · Accounts and saved data

Session 3 · Module 3, Make it trustworthy · 30 min. 15 min to decide and switch it on, 15 min to set it up on Vercel. Same chat as Lab 5.

**What the learner leaves with:** accounts, requireSignIn and saveHistory set in app/config.js to match your brief, sign-in and a free Upstash Redis database working on your live link (or a written decision to stay open and keep nothing), and /privacy telling the truth about it.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 6" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 6" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Accept Lab 5 first (Merge). Stay in the same chat.
2. Decide from your brief: does anyone need to sign in? Does anything need to be kept? "No" is a good answer, and the lab still checks your privacy page.
3. Have Vercel open in a browser tab: you paste the settings there yourself. Never paste a secret into the chat.

## The steps

Keep being my builder. Follow AGENTS.md. Read spec/brief.md, the features and limits in app/config.js, and README.md (Production switches) first.

1. Explain in four short lines: sign-in (an account proves who someone is, through GitHub or Google, so I never store passwords), the signed cookie that remembers them, the database (the free Upstash Redis database connected since Lab 0, which already holds approvals and limits, now holds saved answers too) and what each switch in app/config.js does: accounts, requireSignIn, saveHistory.

2. Ask me, one at a time: who should be able to use my product (anyone with the link, or signed-in people only)? Should people see their last answers again? Use my brief's "Who can use it, and what it keeps" section as the starting point. If I say nobody needs to sign in and nothing needs to be kept, skip to step 7.

3. Switch on what I chose in app/config.js. Run npm test and npm run doctor and read me what doctor says, line by line, in plain words. In the cloud, the stand-ins only run on a laptop, so we try sign-in for real on the live link in step 6. On my own computer, run npm run dev and walk me through the stand-ins first: the "Sign in as test user" button, one answer, the "Your last answers" list, "Delete my answers", sign out.

4. Sign-in on the live link. Ask which provider fits my users: GitHub (quickest) or Google (most people have it). Walk me through creating the OAuth app, one step at a time, waiting for me after each. The callback URL is <my link>/api/auth/callback. Then tell me which names to add on Vercel (Project, Settings, Environment Variables, Production): AUTH_PROVIDER, the client ID and secret names from .env.example, AUTH_SECRET (tell me how to make one: openssl rand -hex 32 in a terminal, or any password manager's 64-character generator) and OWNER_EMAILS (my own sign-in email). I paste the values there myself. Never ask me for them.

5. The database (only if saveHistory is on): check log/course-log.md says "Database: connected" and my live link shows no "No database connected yet" warning. If it does, walk me through Vercel, my project, Storage, Upstash for Redis, free plan, Connect Project. Vercel sets KV_REST_API_URL and KV_REST_API_TOKEN itself.

6. Open a pull request titled "Session 3: accounts and saved data". After I merge it, ask me to open my link in a private window, sign in, ask once, reload, and check the answer is still under "Your last answers". If sign-in fails, use the message on the screen and the Vercel logs to find the one missing setting.

7. Open /privacy on my live link with me. Read it against my brief. If anything is wrong or missing, fix the switches (not the page text) or tell me what to add. Update "Who can use it, and what it keeps" in spec/brief.md to match what is live.

8. Add one bullet under "Session 3" in log/course-log.md: who can use it and what it keeps. Open a pull request and tell me how to accept it.

Rules: never put a secret in a file or the chat. One feature at a time. Short messages.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] accounts, requireSignIn and saveHistory match my brief.
- [ ] /privacy says exactly what the switches do.
- [ ] git grep -nE '(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[abprs]-[0-9A-Za-z-]{10,}|BEGIN [A-Z ]*PRIVATE KEY|(KEY|TOKEN|SECRET|PASSWORD)=[A-Za-z0-9_/+.-]{8,})' finds nothing.
- [ ] "Who can use it, and what it keeps" in spec/brief.md matches what is live.

## Human checkpoint

This one is the learner's, never tick it for them: Open your link in a private window, sign in, and read /privacy the way a stranger would.

## When it's done

Accept the pull request (Merge). Open your link in a private window and sign in once.
