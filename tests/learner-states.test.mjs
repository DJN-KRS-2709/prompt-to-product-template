// Puts a copy of this project through the Session 1 states a learner's project goes through, and checks that
// the test results never depend on what public/prototypes/ holds. Labs 3, 7 and 8 run npm test after Labs 1
// and 2 have changed that folder, so no test may break because a launch page was written or deleted.
//
// Each state starts from the shipped placeholders in tests/fixtures/prototypes/, never from your own pages.
// The fresh state is the baseline: a test that fails there fails for a reason that has nothing to do with the
// launch pages, and the main run already shows it, so it is not repeated here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, symlinkSync, writeFileSync, rmSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FIXTURES = join(ROOT, "tests", "fixtures", "prototypes");
const SHIPPED = ["marketing.html", "legal.html", "founder.html", "hypothesis.html", "my-voice.js"];
const nested = process.env.LOAFLY_LEARNER_STATE === "1";
// Never copied: installed packages, build output, git, Vercel settings and secrets files (.env.example has none).
const skip = (entry) => ["node_modules", ".next", ".git", ".vercel"].includes(entry) || (entry.startsWith(".env") && entry !== ".env.example");
const page = (name) => `<!doctype html><html><head><meta charset="utf-8"><title>${name}</title></head><body><h1>${name}</h1></body></html>`;

function copyProject() {
  const dir = mkdtempSync(join(tmpdir(), "learner-"));
  for (const entry of readdirSync(ROOT)) {
    if (!skip(entry)) cpSync(join(ROOT, entry), join(dir, entry), { recursive: true });
  }
  if (existsSync(join(ROOT, "node_modules"))) symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"), "dir");
  // Back to the shipped placeholders, whatever the learner's own folder holds.
  const p = join(dir, "public", "prototypes");
  mkdirSync(p, { recursive: true });
  for (const f of SHIPPED) {
    rmSync(join(p, f), { force: true });
    cpSync(join(FIXTURES, f), join(p, f));
  }
  return dir;
}

const proto = (dir, f) => join(dir, "public", "prototypes", f);
function lab1(dir, { voice = true } = {}) {
  writeFileSync(proto(dir, "legal.html"), page("Legal"));
  rmSync(proto(dir, "marketing.html"), { force: true });
  rmSync(proto(dir, "founder.html"), { force: true });
  if (voice) writeFileSync(proto(dir, "my-voice.js"), 'window.LOAFLY_VOICE = "legal";\n');
}
function lab2(dir, opts) {
  lab1(dir, opts);
  writeFileSync(proto(dir, "hypothesis.html"), page("My hypothesis page"));
}
function demo(dir) {
  for (const f of ["marketing.html", "legal.html", "founder.html"]) writeFileSync(proto(dir, f), page(f));
}

// Runs the whole suite in one state. Returns the failing test names, or throws if the run reported nothing.
function failures(apply) {
  const dir = copyProject();
  try {
    apply(dir);
    const files = readdirSync(join(dir, "tests")).filter((f) => f.endsWith(".test.mjs")).map((f) => join("tests", f));
    // A fresh test run, not a child of this one: drop the variable node --test sets for its children.
    const env = { ...process.env, LOAFLY_LEARNER_STATE: "1" };
    delete env.NODE_TEST_CONTEXT;
    const run = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...files], { cwd: dir, encoding: "utf8", env });
    if (!/^# tests [1-9]/m.test(run.stdout)) throw new Error(`the test run in the copy reported no results:\n${run.stderr.slice(0, 2000)}`);
    return new Set([...run.stdout.matchAll(/^\s*not ok \d+ - (.+)$/gm)].map((m) => m[1].trim()));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

let baseline;
const fresh = () => (baseline ??= failures(() => {}));

const STATES = {
  "after Lab 1 (legal written, the other two voices deleted, my-voice.js set)": (d) => lab1(d),
  "after Lab 2 (hypothesis page written)": (d) => lab2(d),
  "after Lab 1, my-voice.js left empty": (d) => lab1(d, { voice: false }),
  "after Lab 2, my-voice.js left empty": (d) => lab2(d, { voice: false }),
  "live demo (three voices written)": demo,
};

test("the suite runs in a copy with the shipped placeholders", { skip: nested && "already inside a simulated learner project" }, () => {
  fresh();
});

for (const [name, apply] of Object.entries(STATES)) {
  test(`launch pages don't change test results: ${name}`, { skip: nested && "already inside a simulated learner project" }, () => {
    const base = fresh();
    const now = failures(apply);
    const broke = [...now].filter((t) => !base.has(t));
    assert.deepEqual(broke, [], `these tests pass with the shipped placeholders but fail ${name}, so they depend on the launch pages: ${broke.join(", ")}`);
  });
}
