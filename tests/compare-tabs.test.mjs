// compare.html shows a tab only for pages that are really built: never a placeholder, never a missing file.
// These tests run on committed fixtures (tests/fixtures/prototypes/), never on your own public/prototypes/,
// so they pass in every state of your project. Only compare.html itself is read from public/prototypes/,
// and no lab changes that file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, cpSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FIXTURES = join(ROOT, "tests", "fixtures", "prototypes");
const html = readFileSync(join(ROOT, "public", "prototypes", "compare.html"), "utf8");
const logic = html.split("// tabs-logic:start")[1].split("// tabs-logic:end")[0];

// Runs the tab logic from compare.html against a folder. Returns the tabs and every file it asked for.
export async function tabsFor(dir) {
  const asked = [];
  const window = {};
  if (existsSync(join(dir, "my-voice.js"))) vm.runInNewContext(readFileSync(join(dir, "my-voice.js"), "utf8"), { window });
  const voice = typeof window.LOAFLY_VOICE === "string" ? window.LOAFLY_VOICE.toLowerCase() : "";
  const ctx = vm.createContext({ Promise });
  vm.runInContext(logic + "\nthis.api = { TABS, tabsToCheck, isPlaceholder, visibleTabs };", ctx);
  const { TABS, tabsToCheck, isPlaceholder, visibleTabs } = ctx.api;
  const check = async (file) => {
    asked.push(file);
    const p = join(dir, file);
    return existsSync(p) && !isPlaceholder(readFileSync(p, "utf8"));
  };
  const tabs = (await visibleTabs(tabsToCheck(TABS, voice), check)).map((t) => t.id);
  return { tabs, asked };
}

const page = (name) => `<!doctype html><html><head><title>${name}</title></head><body><h1>${name}</h1></body></html>`;

function folder({ real = [], remove = [], voice = "" } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "tabs-"));
  cpSync(FIXTURES, dir, { recursive: true });
  for (const f of real) writeFileSync(join(dir, f), page(f));
  for (const f of remove) rmSync(join(dir, f));
  if (voice) writeFileSync(join(dir, "my-voice.js"), `window.LOAFLY_VOICE = "${voice}";\n`);
  return dir;
}

test("every placeholder fixture carries the marker and the script", () => {
  for (const f of ["marketing.html", "legal.html", "founder.html", "hypothesis.html"]) {
    const text = readFileSync(join(FIXTURES, f), "utf8");
    assert.match(text, /<meta name="loafly-placeholder" content="true">/, f);
    assert.match(text, /postMessage\(\{ type: "loafly-placeholder" \}/, f);
  }
});

test("the fresh template shows no tabs", async () => {
  assert.deepEqual((await tabsFor(folder())).tabs, []);
});

test("after Lab 1: one real voice page, the other two deleted, shows one tab and never asks for the deleted pages", async () => {
  const { tabs, asked } = await tabsFor(folder({ real: ["legal.html"], remove: ["marketing.html", "founder.html"], voice: "legal" }));
  assert.deepEqual(tabs, ["legal"]);
  assert.deepEqual(asked.sort(), ["hypothesis.html", "legal.html"]);
});

test("after Lab 1, with the other two placeholders still there, still one tab", async () => {
  assert.deepEqual((await tabsFor(folder({ real: ["legal.html"] }))).tabs, ["legal"]);
});

test("after Lab 2: a real hypothesis page adds the second tab", async () => {
  const dir = folder({ real: ["founder.html", "hypothesis.html"], remove: ["marketing.html", "legal.html"], voice: "founder" });
  assert.deepEqual((await tabsFor(dir)).tabs, ["founder", "hypothesis"]);
});

test("all three voices written: three real voice pages show three tabs", async () => {
  const dir = folder({ real: ["marketing.html", "legal.html", "founder.html"] });
  assert.deepEqual((await tabsFor(dir)).tabs, ["marketing", "legal", "founder"]);
});

test("a page with the meta tag removed counts as real, even if the script is left", async () => {
  const dir = folder();
  const p = join(dir, "legal.html");
  writeFileSync(p, readFileSync(p, "utf8").replace(/<meta name="loafly-placeholder"[^>]*>/, ""));
  assert.deepEqual((await tabsFor(dir)).tabs, ["legal"]);
});
