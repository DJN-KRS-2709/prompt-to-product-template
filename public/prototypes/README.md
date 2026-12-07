# Prototypes

Launch pages from Session 1, in the Loafly brand from `demo/loafly-launch/`. Do not use `DESIGN.md` here.

- `marketing.html`, `legal.html`, and `founder.html` are the three opinions. You build one of them in Lab 1, and Lab 1 deletes the other two.
- `hypothesis.html` is your hypothesis page, built in Lab 2 against your hypothesis.
- `my-voice.js` names the voice you built. Lab 1 sets it, so `compare.html` only looks for your page and `hypothesis.html`.
- `compare.html` shows your pages full width, in tabs. Only real pages get a tab: one after Lab 1, two after Lab 2. A missing file, or a file that still carries the placeholder marker `<meta name="loafly-placeholder" content="true">`, never shows, from the folder or over localhost. No lab changes `compare.html`.

They run on your computer with `npm run dev`. Open [localhost:3000/prototypes/compare.html](http://localhost:3000/prototypes/compare.html). If the server won't start, open the files straight from this folder in your browser.

These are throwaway sketches. The app never imports or links to them. In Lab 3, your hypothesis page becomes the real screen in `app/`.
