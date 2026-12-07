// Checks public/prototypes/my-voice.js, the one line Lab 1 writes. A typo there makes compare.html show
// the wrong tabs or none, so this test says what to fix.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const DIR = new URL("../public/prototypes/", import.meta.url);
const VOICES = ["marketing", "legal", "founder"];

test("my-voice.js is empty or names the voice page you built", () => {
  const file = new URL("my-voice.js", DIR);
  assert.ok(existsSync(file), 'public/prototypes/my-voice.js is missing. Put it back with one line: window.LOAFLY_VOICE = "";');
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(file, "utf8"), sandbox);
  const voice = sandbox.window.LOAFLY_VOICE;
  if (voice === "" || voice === undefined) return;
  assert.ok(VOICES.includes(voice), `public/prototypes/my-voice.js says ${JSON.stringify(voice)}. Write exactly "marketing", "legal" or "founder", lowercase, or leave it empty.`);
  assert.ok(existsSync(new URL(`${voice}.html`, DIR)), `public/prototypes/my-voice.js says "${voice}", but public/prototypes/${voice}.html doesn't exist. Set it to the voice page you built, or leave it empty.`);
});
