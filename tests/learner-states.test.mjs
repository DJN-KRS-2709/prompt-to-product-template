// Puts a copy of this project through the Session 1 states a learner's project goes through, and runs the
// whole test suite in each one. npm test must stay green in every state, because Labs 3, 7 and 8 run it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, symlinkSync, writeFileSync, rmSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const nested = process.env.LOAFLY_LEARNER_STATE === "1";
const SKIP = new Set(["node_modules", ".next", ".git", ".vercel"]);
const page = (name) => `<!doctype html><html><head><title>${name}</title></head><body><h1>${name}</h1></body></html>`;

function copyProject() {
  const dir = mkdtempSync(join(tmpdir(), "learner-"));
  for (const entry of readdirSync(ROOT)) {
    if (!SKIP.has(entry)) cpSync(join(ROOT, entry), join(dir, entry), { recursive: true });
  }
  if (existsSync(join(ROOT, "node_modules"))) symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"), "dir");
  return dir;
}

function lab1(dir) {
  const p = join(dir, "public", "prototypes");
  writeFileSync(join(p, "legal.html"), page("Legal"));
  rmSync(join(p, "marketing.html"));
  rmSync(join(p, "founder.html"));
  writeFileSync(join(p, "my-voice.js"), 'window.LOAFLY_VOICE = "legal";\n');
}
function lab2(dir) {
  writeFileSync(join(dir, "public", "prototypes", "hypothesis.html"), page("My hypothesis page"));
}
function demo(dir) {
  for (const f of ["marketing.html", "legal.html", "founder.html"]) writeFileSync(join(dir, "public", "prototypes", f), page(f));
}

const STATES = {
  "fresh template": () => {},
  "after Lab 1 (legal written, the other two voices deleted)": lab1,
  "after Lab 2 (hypothesis page written)": (d) => { lab1(d); lab2(d); },
  "live demo (three voices written)": demo,
};

for (const [name, apply] of Object.entries(STATES)) {
  test(`npm test stays green: ${name}`, { skip: nested && "already inside a simulated learner project" }, () => {
    const dir = copyProject();
    try {
      apply(dir);
      const files = readdirSync(join(dir, "tests")).filter((f) => f.endsWith(".test.mjs")).map((f) => join("tests", f));
      // A fresh test run, not a child of this one: drop the variable node --test sets for its children.
      const env = { ...process.env, LOAFLY_LEARNER_STATE: "1" };
      delete env.NODE_TEST_CONTEXT;
      const run = spawnSync(process.execPath, ["--test", ...files], { cwd: dir, encoding: "utf8", env });
      assert.equal(run.status, 0, `tests failed in state "${name}":\n${run.stdout}\n${run.stderr}`);
      assert.match(run.stdout, /ℹ fail 0/, "the nested run must report its results");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}
