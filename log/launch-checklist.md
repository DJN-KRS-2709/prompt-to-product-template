# Launch checklist

Lab 8 and Lab 9. Go through it before you send your link to anyone outside your two testers. Your AI coding tool checks what it can (`npm run doctor`, `npm run build`, `npm run lint`, `npm test`, `npm run eval`) and you check the rest by clicking. Mark each line yes, no, or not needed, and say why for "not needed".

## Quality
- [ ] My eval passes on the live link (`npm run answers -- <link>`, then `npm run eval`).
- [ ] Every guardrail test gets a polite no.
- [ ] I read five real answers myself and would put my name on them.

## Who can use it
- [ ] I decided: anyone with the link, or signed-in people only (accounts, requireSignIn).
- [ ] If accounts are on: sign-in works on the live link, and sign-out works.

## Data
- [ ] I know what the app keeps (open /privacy on the live link and read it).
- [ ] If anything is saved: the database is connected on Vercel (`npm run doctor` says "database is set" when run with the Vercel values).
- [ ] No real personal or customer data anywhere in the repository.

## Cost
- [ ] rateLimit is on, with a number that fits one real person's day.
- [ ] spendCap is on, with a daily ceiling I'm happy to pay for (free tier: low).
- [ ] I tried going over the rate limit and saw the friendly message.

## When things break
- [ ] I tried an empty input, a very long input and an off-task input, and each one shows a clear message with a next step.
- [ ] I know where to look when it breaks: Vercel, my project, Logs.

## Live
- [ ] Production deployment is green on Vercel, from the main branch.
- [ ] Environment variables are set for Production on Vercel, not only Preview.
- [ ] The address I'll share works on a phone, in a private window.
- [ ] Optional: a nicer address (a custom domain, or a clearer vercel.app name).

## Feedback loop
- [ ] feedback is on, and I sent one thumbs up and one comment myself.
- [ ] analytics is on, and /insights (or `npm run insights`) shows my visit.
- [ ] I wrote down who gets the link first and what I'll ask them.

## Go
- Date I sent it:
- To whom (roles only):
- The one message I sent with the link:
