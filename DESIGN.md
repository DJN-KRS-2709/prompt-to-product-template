# Design

How your product looks, in one place. Your AI coding tool reads this file before it changes anything on the screen (`AGENTS.md` says so), so every new button, message or box looks like the ones you already have.

The values live in `app/globals.css`. This file says what each one is for. Change a value in both places in the same pull request. Want your own colors? Change them here and in `app/globals.css`, nowhere else.

## Tokens

The look is called From scratch: paper, ink, flour and one crust accent, the same look as the course. Make it yours later; start warm.

| Token | Value | Use it for |
|---|---|---|
| `--canvas` | `#F4EFE6` (paper) | The page background, inputs |
| `--ink` | `#16120F` | Text |
| `--white` | `#FBF8F2` (flour) | Cards |
| `--muted` | `#ECE5D8` | Chips and badges |
| `--ink-70`, `--ink-60` | Ink at 72% and 62% | The line under the title, hints, small notes |
| `--ink-15`, `--ink-10` | Ink at 16% and 10% | Borders and dividers |
| `--brand` | `#D2501E` (crust) | The one accent: the main button, the AI badge, a chosen chip, the focus ring, one italic word in the title |
| `--brand-ink` | `#A8401A` | The main button on hover |
| `--brand-bg` | `#F3DCCB` | A chip on hover |
| `--danger` | `#B42318` | Errors and warnings only, never an answer or a verdict |
| `--on-brand` | `#FBF8F2` | Text on the crust: the main button, the AI badge, a chosen chip |
| `--sans` | Geist | All text |
| `--display` | Fraunces | The big title only, in sentence case, with at most one italic word |
| `--mono` | Geist Mono | Labels, badges, numbers and file names |
| `--radius-card` | `16px` | Cards |
| `--radius-badge` | `6px` | Badges |
| `--radius-pill` | `9999px` | Buttons and chips |
| `--ease`, `--t` | ease-out, `320ms` | Every movement: 250 to 400ms, no bounce, and none at all when the device asks for reduced motion |

## Dark theme

The screen follows the device setting (light or dark), and the Theme button at the top lets people pick. Dark is warm, never pure black: the page, the cards and the chips lift in three steps (`#14110F`, `#1C1814`, `#26211B`). The dark values live in `app/globals.css` under `:root[data-theme="dark"]`. When you change a color, change it in both themes and check the screen in both.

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
2. One accent (crust). One main button per screen.
3. Need a new part? Add it to `app/globals.css` and a row to the table above, in the same pull request.
4. Text stays easy to read in both themes: `--ink` on `--canvas` or `--white`, and `--on-brand` only on the crust.
5. Check every change at phone width and on a laptop. Buttons stay easy to tap on a phone.
6. Every button and link keeps its visible focus ring.
7. A button for something not built yet stays visible, disabled and labeled "not built".
