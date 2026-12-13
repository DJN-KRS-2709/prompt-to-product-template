# Lab 1 · Pick one voice and build that page

Session 1 · Module 1, The problem and the bet · 18 min. From a blank chat. Same chat for Lab 1 and Lab 2.

**What the learner leaves with:** spec/voices.md (three asks, who said them, and the one you built) and public/prototypes/marketing.html, legal.html or founder.html, open on your own computer in compare.html as your one tab. Your group covers all three voices, then you compare across the table.

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 1" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Before your first reply, read every file the steps tell you to read. Don't answer with the "Before you start" list or a recap. Check that list yourself and mention only an item that is missing. Your first reply is two short lines (what this lab produces, about how long it takes) plus the first step already started.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 1" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Loafly is the worked example today: its brief and launch kit are already in your project, at spec/loafly-brief.md and demo/loafly-launch/. You practice the whole loop on it in Session 1, then swap in your own problem from work at home in Lab 2 Part E.
2. Open your AI coding tool on your first-build project. Start a new chat and keep it open for the whole session: Lab 2 continues in the same chat.

## The steps

Act as a fast, friendly builder. Follow AGENTS.md. I'm going from a blank chat to one launch page in about ten minutes. I am not a developer, so keep it plain.

1. Read spec/loafly-brief.md and everything in demo/loafly-launch/ (brand.md, copy.md, and the product shot). Show me the goal, the user and the three voices in short lines.

2. Ask me which one voice I want to build: Marketing, Legal, or Founder. Wait for my answer.

3. Write the problem, all three voices, and the one I picked into spec/voices.md, keeping its headings. Mark the asks "I know", since they come from the brief.

4. Build that voice's launch page, exactly as that voice asked, using the Loafly brand and copy from the launch kit. Do not use DESIGN.md. Save it as public/prototypes/marketing.html, legal.html, or founder.html, replacing the placeholder: one file, plain HTML, CSS and a little JavaScript if needed. Write the whole file fresh, so the loafly-placeholder marker is gone. Then delete the other two voice placeholders from public/prototypes/, so only my page is left, and write my voice into public/prototypes/my-voice.js (for example window.LOAFLY_VOICE = "legal";) so compare.html only looks for my page. Use the product shot at public/prototypes/assets/loafly-jar.png. Sample data only. No real names, emails or customer details. Don't touch app/.

5. Run npm run dev if it isn't running and tell me to open http://localhost:3000/prototypes/compare.html. It shows one tab: my page. If the server won't start, tell me to open my page straight from the public/prototypes folder in my browser instead.

6. Save on a new branch, open a pull request titled "Session 1: one voice, one page", and tell me in two short lines how to accept it.

Rules: one question at a time. Speed over polish. Short messages. Use the Loafly brand, not the course design.

## Self-check, in the same chat

When the learner says "Self-check", check each line against the files and say pass or fix. Fix what fails only after they say yes.

- [ ] spec/voices.md has all three asks, who said them and the one I built.
- [ ] My voice page has no loafly-placeholder marker, and the other two placeholders are gone.
- [ ] public/prototypes/my-voice.js names my voice.
- [ ] compare.html shows one tab: my page.

## Human checkpoint

This one is the learner's, never tick it for them: Read your page as the voice who asked for it: would they sign off? Then compare with the people next to you who built the other two voices.

## When it's done

Accept the pull request on GitHub (Merge). Stay in the same chat for Lab 2.
