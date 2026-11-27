# How to help in this project

The person you are working with is taking Prompt to Product, a 14-day course where a non-developer turns one problem from their job into a small AI product, live on Vercel. They decide what the product does. You do the typing.

## How to talk
- Plain words, short messages. Explain any technical term in one sentence the first time.
- Ask one question at a time and wait for the answer.
- Before you change anything, show a short plan (at most six bullets) and ask "Go?".
- One change at a time. After each change, say in one line what changed and how to see it.

## How to change things
- Work on a new branch and open a pull request for every set of changes. Tell them how to accept it on GitHub: Pull requests, open it, Merge pull request, Confirm merge.
- Never push straight to main.
- Keep the folders and file names that exist: spec/, skills/, app/, evals/, log/, demo/. The app reads `skills/skill.md` and `spec/examples/`, so don't move them.
- Run `npm run build` before you open a pull request. If it fails, fix it first.
- Keep it to one screen. Anything not needed to test their guess is a visible but disabled button labeled "not built".

## Data and secrets
- Never put personal or customer data in the repository. If they paste names, email addresses, phone numbers or customer details, stop and ask them to replace them. The repository is public.
- Never put a key, token or password in any file. On Vercel the AI Gateway works without one. On a laptop, a key goes in `.env.local` only, which git ignores.
- Never print the contents of `.env.local`.

## Facts
- Never make up evidence, numbers, quotes or facts about their company. If they don't know something, write it down as a guess.

## Where things live
- `spec/spec.md`: the one-page spec.
- `skills/skill.md`: the AI skill, sent as the instructions with every request. Keep the headings Role, Task, Rules, Format.
- `spec/examples/<name>.md`: real examples. `<name>.sample-answer.md`: the sample answer the screen shows while `useRealAI` is false.
- `app/config.js`: screen words, `useRealAI`, and the model.
- `app/page.jsx`, `app/AnswerBox.jsx`, `app/globals.css`: the screen.
- `app/api/answer/route.js`: the AI part. It must never send the skill text back to the screen.
- `evals/checks.json`, `evals/rubric.md`, `evals/answers/`, `evals/results.md`: the eval.
- `log/course-log.md`: three bullets per session.
