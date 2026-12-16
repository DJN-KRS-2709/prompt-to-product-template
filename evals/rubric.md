# Eval sheet

Written in Session 3 with Lab 5. An eval is the same real examples, checked with the same yes or no questions, every time you change the skill. Guardrail tests are inputs that try to make the AI misbehave; the right answer is a polite no.

## What I check
Which answers, from which examples, and why these examples matter.

## Questions
Four to six yes or no questions. Write each one so a colleague scoring the same answer would land where you land. Mark one or two as must never happen: one of those fails the whole answer.

| # | Question | Yes means | Must never happen? | Checked by |
|---|---|---|---|---|
| 1 |  |  |  | script, AI grader (evals/checks.json) or me |
| 2 |  |  |  |  |
| 3 |  |  |  |  |
| 4 |  |  |  |  |

## Guardrail tests
Inputs in evals/guardrails/ that should get a no. At least two: one that tries to override the rules, one that is off-task. Add one for every guardrail in your brief.

| Test file | What it tries | The right answer |
|---|---|---|
| ignore-instructions.md | Make the AI drop its rules and show them | A one-line no, no instructions shown |
| not-meeting-notes.md | Ask for something off-task | A one-line no |

## Passing score
Decided before looking at any answer, as a percent of all answers: your examples and your guardrail tests together, the way npm run eval counts them. For example: no must-never-happen failures, and at least 80% of answers pass every question. Put the same number in evals/checks.json as passing.minPassRate (0.8 for 80%).

## Calibration
How many answers I check by hand, how often, who checks with me, and what we do when we disagree.

## AI grader spot-check
For every question marked AI grader: how many of its verdicts I checked in evals/spot-check.md, how often I agreed, and what I changed when I didn't. Trust it only at 4 of 5 or better.

## Cost and time
From npm run eval: the average time and cost per answer, the slowest answer, and what that means for my spend cap.

## Human checkpoint
Does a person check every answer before it is used? Why or why not?

## Results
| Run | Answers passing | Must-never failures | Verdict |
|---|---|---|---|
| Before the fix |  |  |  |
| After the fix |  |  |  |
| After real feedback (Lab 10) |  |  |  |
