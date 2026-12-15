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
  const ctx = vm.createContext({ Promise });
  vm.runInContext(logic + "\nthis.api = { TABS, isPlaceholder, visibleTabs };", ctx);
  const { TABS, isPlaceholder, visibleTabs } = ctx.api;
  const check = async (file) => {
    asked.push(file);
    const p = join(dir, file);
    return existsSync(p) && !isPlaceholder(readFileSync(p, "utf8"));
  };
  const tabs = (await visibleTabs(TABS, check)).map((t) => t.id);
  return { tabs, asked };
}

const page = (name) => `<!doctype html><html><head><title>${name}</title></head><body><h1>${name}</h1></body></html>`;

function folder({ real = [], remove = [] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "tabs-"));
  cpSync(FIXTURES, dir, { recursive: true });
  for (const f of real) writeFileSync(join(dir, f), page(f));
  for (const f of remove) rmSync(join(dir, f));
  return dir;
}

test("every placeholder fixture carries the marker and the script", () => {
  for (const f of ["voice.html", "hypothesis.html"]) {
    const text = readFileSync(join(FIXTURES, f), "utf8");
    assert.match(text, /<meta name="p2p-placeholder" content="true">/, f);
    assert.match(text, /postMessage\(\{ type: "p2p-placeholder" \}/, f);
  }
});

test("the fresh template shows no tabs", async () => {
  assert.deepEqual((await tabsFor(folder())).tabs, []);
});

test("after Lab 1: the voice page you built shows one tab", async () => {
  const { tabs, asked } = await tabsFor(folder({ real: ["voice.html"] }));
  assert.deepEqual(tabs, ["voice"]);
  assert.deepEqual(asked.sort(), ["hypothesis.html", "voice.html"]);
});

test("after Lab 2: a real hypothesis page adds the second tab", async () => {
  assert.deepEqual((await tabsFor(folder({ real: ["voice.html", "hypothesis.html"] }))).tabs, ["voice", "hypothesis"]);
});

test("a deleted page never gets a tab", async () => {
  assert.deepEqual((await tabsFor(folder({ real: ["hypothesis.html"], remove: ["voice.html"] }))).tabs, ["hypothesis"]);
});

test("a page with the meta tag removed counts as real, even if the script is left", async () => {
  const dir = folder();
  const p = join(dir, "voice.html");
  writeFileSync(p, readFileSync(p, "utf8").replace(/<meta name="p2p-placeholder"[^>]*>/, ""));
  assert.deepEqual((await tabsFor(dir)).tabs, ["voice"]);
});

test("compare.html never loads a voice setting file", () => {
  assert.doesNotMatch(html, /my-voice\.js/);
});
