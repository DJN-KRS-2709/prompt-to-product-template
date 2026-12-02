# Lab 1 · Three voices and prototype one

Session 1 · Module 1, The problem and the bet · 18 min. From a blank chat. Same chat for Lab 1 and Lab 2.

**What the learner leaves with:** spec/voices.md (three asks, who said them, which one is loudest) and public/prototypes/v1.html, open on your own computer, plus each voice's answer to "Is this what you meant?".

## For the coding agent: how to run this lab

- The learner started this by saying "Let's start Lab 1" (or something close). Read this whole file, then `AGENTS.md`, before you reply.
- Open with two short lines: what this lab produces and about how long it takes. Then check the "Before you start" list with them and begin with the first step.
- The steps below are written in the learner's voice: "I", "me" and "my" mean the learner, "you" means you. Follow them in order.
- One question at a time. Wait for each answer. Plain words, short messages.
- If they stop halfway, tell them in one line which step to pick up from, so they can say "Let's continue Lab 1" next time.
- Don't start the next lab on your own. When this one is done, tell them it's done and what comes next.

## Before you start (for the learner)

1. Think of one problem where three people on your team want three different things. No three voices? Use the scenario in spec/scenario-launch-page.md.
2. Open your AI coding tool on your first-build project. Start a new chat and keep it open for the whole session: Lab 2 continues in the same chat.

## The steps

Act as a fast, friendly builder. Follow AGENTS.md. I'm going from a blank chat to a first prototype in about ten minutes. I am not a developer, so keep it plain.

1. Ask me whether I'll use three voices from my own team or the Loafly launch scenario in spec/scenario-launch-page.md. If my own: ask for the problem in one line, then three people, one at a time: their role (never their name) and what they asked for, in their words. Push back once if an ask is vague. If the scenario: read it and show me the three voices in three short lines.

2. Ask which voice is the loudest: the most senior, the most frequent, or the one I'd normally just build. Write the problem, all three voices and the loudest into spec/voices.md, keeping its headings. Mark every claim "I know" or "I'm guessing".

3. Build the loudest ask as one rough page, exactly as that voice asked. Flashy is fine. Save it as public/prototypes/v1.html, replacing the placeholder there: one file, plain HTML, CSS and a little JavaScript if needed, using the colors and type in DESIGN.md. Sample data only. No real names, emails or customer details. Don't touch app/.

4. Run npm run dev if it isn't running and tell me to open http://localhost:3000/prototypes/v1.html. If the server won't start, tell me to open the file straight from the public/prototypes folder in my browser instead.

5. Ask me "Is this what you meant?" three times, once as each voice. I answer for them, one line each. Write the answers under "Reactions to prototype one" in spec/voices.md.

6. Save on a new branch, open a pull request titled "Session 1: three voices and prototype one", and tell me in two short lines how to accept it.

Rules: one question at a time. Speed over polish. Short messages.

## When it's done

Accept the pull request on GitHub (Merge). Stay in the same chat for Lab 2.
