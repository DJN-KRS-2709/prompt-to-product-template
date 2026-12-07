// compare.html shows a tab only for pages that are really built: never a placeholder, never a missing file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, cpSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const SRC = new URL("../public/prototypes/", import.meta.url).pathname;
const html = readFileSync(join(SRC, "compare.html"), "utf8");
const logic = html.split("// tabs-logic:start")[1].split("// tabs-logic:end")[0];

// Runs the tab logic from compare.html against a folder, the way it runs on localhost.
async function tabsFor(dir) {
  const fetch = async (file) => {
    const p = join(dir, file);
    if (!existsSync(p)) return { ok: false, text: async () => "" };
    const body = readFileSync(p, "utf8");
    return { ok: true, text: async () => body };
  };
  const ctx = vm.createContext({ fetch, Promise });
  vm.runInContext(logic + "\nthis.run = () => visibleTabs(TABS, checkOverHttp);", ctx);
  return (await ctx.run()).map((t) => t.id);
}

function folder(real = [], remove = []) {
  const dir = mkdtempSync(join(tmpdir(), "tabs-"));
  cpSync(SRC, dir, { recursive: true });
  for (const f of real) writeFileSync(join(dir, f), `<!doctype html><html><head><title>${f}</title></head><body><h1>Built</h1></body></html>`);
  for (const f of remove) rmSync(join(dir, f));
  return dir;
}

test("every placeholder carries the marker", () => {
  for (const f of ["marketing.html", "legal.html", "founder.html", "hypothesis.html"]) {
    assert.match(readFileSync(join(SRC, f), "utf8"), /<meta name="loafly-placeholder" content="true">/, f);
  }
});

test("the fresh template shows no tabs", async () => {
  assert.deepEqual(await tabsFor(folder()), []);
});

test("after Lab 1: one real voice page and two placeholders shows one tab", async () => {
  assert.deepEqual(await tabsFor(folder(["legal.html"])), ["legal"]);
});

test("after Lab 1: one real voice page with the other two deleted shows one tab", async () => {
  assert.deepEqual(await tabsFor(folder(["legal.html"], ["marketing.html", "founder.html"])), ["legal"]);
});

test("after Lab 2: a real hypothesis page adds the second tab", async () => {
  assert.deepEqual(await tabsFor(folder(["founder.html", "hypothesis.html"], ["marketing.html", "legal.html"])), ["founder", "hypothesis"]);
});

test("the live demo: three real voice pages show three tabs", async () => {
  assert.deepEqual(await tabsFor(folder(["marketing.html", "legal.html", "founder.html"])), ["marketing", "legal", "founder"]);
});
