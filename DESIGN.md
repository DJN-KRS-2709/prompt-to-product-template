# Design

How your product looks, in one place. Your AI coding tool reads this file before it changes anything on the screen (`AGENTS.md` says so), so every new button, message or box looks like the ones you already have.

The values live in `app/globals.css`. This file says what each one is for. Change a value in both places in the same pull request. Want your own colors? Change them here and in `app/globals.css`, nowhere else.

## Tokens

The look is called Product Brief: one cool neutral range, the text color for the main button, and one blue accent that only marks what matters right now, the same look as the course. Make it yours later; start calm and clear.

| Token | Value | Use it for |
|---|---|---|
| `--canvas` | `#FFFFFF` | The page background, inputs |
| `--ink` | `#0F1217` | Text |
| `--white` | `#F5F6F8` | Cards |
| `--muted` | `#ECEEF2` | Chips and badges |
| `--ink-70`, `--ink-60` | Ink at 72% and 62% | The line under the title, hints, small notes |
| `--ink-15`, `--ink-10` | Ink at 16% and 10% | Borders and dividers |
| `--brand` | `#0F1217` | The main button and the AI badge, filled with the text color |
| `--brand-ink` | `#2B303A` | The main button on hover |
| `--brand-bg` | `#ECEEF2` | A chip on hover |
| `--accent` | `#2B59FF` | The one accent: the focus ring, a chosen chip, the edge of the approval card. Never a whole button, never a word in a title |
| `--accent-soft` | `#EAF0FF` | Behind a chosen chip |
| `--danger` | `#B42318` | Errors and warnings only, never an answer or a verdict |
| `--on-brand` | `#FFFFFF` | Text on the main button and the AI badge |
| `--sans` | Geist | All text, the big title too: weight 600, sentence case, no italics |
| `--mono` | Geist Mono | Labels, badges, numbers and file names |
| `--radius-card` | `12px` | Cards |
| `--radius-badge` | `6px` | Badges |
| `--radius-pill` | `9999px` | Buttons and chips |
| `--ease`, `--t` | ease-out, `320ms` | Every movement: 250 to 400ms, no bounce, and none at all when the device asks for reduced motion |

## Dark theme

The screen follows the device setting (light or dark), and the Theme button at the top lets people pick. Dark is cool, never pure black: the page, the cards and the chips lift in three steps (`#0F1217`, `#171B22`, `#1F242D`), the accent turns `#6E8BFF`. The dark values live in `app/globals.css` under `:root[data-theme="dark"]`. When you change a color, change it in both themes and check the screen in both.

## Parts

Each part is a class in `app/globals.css`. Reuse these before you make anything new.

| Part | Class | What it is |
|---|---|---|
| Card | `.card` | The white box the tool sits in |
| Main button | `.btn.brand` | The one main action on a screen |
| Second button | `.btn.outline`, `.btn.small` | Every other action |
| Chip | `.chip`, `.chip.on` | Example picker and feedback choices |
| Input | `textarea`, `.field-label` | Where people paste their input |
| Badge | `.badge`, `.badge.ai` | Says if an answer is a sample or from the AI |
| Answer | `.answer`, `.answer-text` | Where the answer shows |
| Small text | `.label`, `.hint`, `.notice` | Labels, hints and notes |
| Error box | `.state` | What went wrong and what to do next |
| Make it yours | `.yours`, `.yours-live` | The panel where someone types their own problem and tries it |
| Agent steps | `.steps`, `.step-tool` | What the agent looked up, folded under the answer |
| Approval card | `.pending`, `.pending-title` | The action the agent wants to take, with Approve and Turn down |
| Outcome | `.outcome` | What happened after Approve or Turn down |
| Photo and voice | `.media`, `.thumb` | Add a photo, Speak, and the photo preview |
| Your numbers | `.numbers` | Visits, answers, thumbs up and came back, big, on /insights |

## Rules

1. Reuse a token or a part. Never type a color, font or size straight into a component.
2. One accent (blue), only on what matters right now. One main button per screen.
3. Need a new part? Add it to `app/globals.css` and a row to the table above, in the same pull request.
4. Text stays easy to read in both themes: `--ink` on `--canvas` or `--white`, and `--on-brand` only on the main button and the AI badge.
5. Check every change at phone width and on a laptop. Buttons stay easy to tap on a phone.
6. Every button and link keeps its visible focus ring.
7. A button for something not built yet stays visible, disabled and labeled "not built".
