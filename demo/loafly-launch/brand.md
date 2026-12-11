# Loafly brand

Use this file for every Loafly launch page in `public/prototypes/`. Do not use `DESIGN.md` or the course design system for those pages. `DESIGN.md` is for the app later, not for these sketches.

## Product
**Name:** Loafly
**What it is:** A sourdough starter jar with a sensor in the lid that texts you when your starter is hungry.
**Product shot:** `assets/loafly-jar.png` in this folder. Also copied to `public/prototypes/assets/loafly-jar.png` so the pages can load it. No other logos.

## Tagline options
- Loafly texts you when your starter is hungry. (the promise we can keep)
- Your starter, on time. (short)
- Never guess when to feed it. (friendly)
- The world's smartest starter. (Marketing only. Not checked. Do not use this on Legal's page.)

## Palette
Warm kitchen colors. Cream, clay, wheat, and a deep brown for text. Not black on white, not brand blue, not monospace labels.

| Token | Value | Use |
|---|---|---|
| `--cream` | `#f6efe6` | Page background |
| `--foam` | `#fff8f0` | Cards and the header |
| `--ink` | `#3b2a1f` | Body text |
| `--ink-soft` | `#6a5346` | Supporting text |
| `--clay` | `#c56a3c` | The one accent: buttons, the countdown, links |
| `--clay-deep` | `#9a4c28` | Button hover and focus |
| `--wheat` | `#e8d5b5` | Soft bands and chips |
| `--herb` | `#5c6b3a` | "Checked" marks on Legal's page only |
| `--linen` | `#efe4d4` | Dividers and the sticky bar |

## Type
Load these from Google Fonts. If they fail to load, fall back to Georgia for titles and system UI for body.

- **Titles:** Fraunces, 500 or 600, a little soft and rounded. Sentence case is fine. Not all caps, not a condensed display font.
- **Body and buttons:** Nunito, 400 and 700. Friendly and round.
- Body size about 18px, line height about 1.5. Buttons at least 44px tall.

## Voice and tone
Warm, neighborly, like a note from a baker who is excited about their jar. Short sentences. "You" and "your starter." No jargon, no lab language, no "users."

- **Marketing's page** can go big: event energy, countdown, confetti, big claims.
- **Legal's page** is the same brand, quieter: only claims the fact sheet can support, each one marked checked, plus the food-safety line about mold.
- **The founder's page** is the same brand, stripped back: the promise and a signup field first, very little else.
- **Your hypothesis page** stays in this brand, so it reads as the same launch.

## Compare view and motion
`compare.html` shows one page at a time, full width, in tabs. Do not replace that file.

On Marketing's page, confetti must fire when the page first loads and every time that page is shown again in a compare tab. Listen for a message from the parent window with `{ type: "loafly-show" }`, then run the confetti again. Size the canvas to the visible viewport. The page may sit inside an iframe.

Do not let a sticky header or sticky bar cover the text. If the window is shorter than about 700px, keep those bars in the document flow.
