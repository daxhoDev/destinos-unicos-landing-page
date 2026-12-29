// Tests for scripts/preflight.sh (docs/sdd/ENV.md, REQ-ENV-001..005).
// Each test runs the script in its own temporary folder, with an isolated PATH
// that holds only stub `node`/`pnpm` executables (or leaves one out) plus the
// tools the script needs (`bash`, `head`). The real pnpm is never invoked.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync, symlinkSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), "../../scripts/preflight.sh");
const BASH = execFileSync("bash", ["-c", "command -v bash"], { encoding: "utf8" }).trim();
const HEAD = execFileSync("bash", ["-c", "command -v head"], { encoding: "utf8" }).trim();
const REAL_NODE = process.execPath;

/**
 * Runs the preflight in an isolated temporary folder.
 * @param {object} opts
 * @param {string|null} opts.node   version printed by the stub `node --version`, or null for no `node`
 * @param {string|null} opts.pnpm   version printed by the stub `pnpm --version`, or null for no `pnpm`
 * @param {number|null} opts.testExit exit code of the `test` script, or null for no `test` script
 */
function runPreflight({ node, pnpm, testExit }) {
  const root = mkdtempSync(join(tmpdir(), "preflight-test-"));
  try {
    const bin = join(root, "bin");
    const work = join(root, "work");
    mkdirSync(bin);
    mkdirSync(work);
    symlinkSync(BASH, join(bin, "bash"));
    symlinkSync(HEAD, join(bin, "head"));

    if (node !== null) {
      writeFileSync(
        join(bin, "node"),
        `#!${BASH}\nif [ "\${1:-}" = "--version" ]; then echo "${node}"; exit 0; fi\nexec "${REAL_NODE}" "$@"\n`,
      );
      chmodSync(join(bin, "node"), 0o755);
    }
    const marker = join(root, "pnpm-test-ran");
    if (pnpm !== null) {
      writeFileSync(
        join(bin, "pnpm"),
        `#!${BASH}\nif [ "\${1:-}" = "--version" ]; then echo "${pnpm}"; exit 0; fi\n` +
          `if [ "\${1:-}" = "test" ]; then echo ran > "${marker}"; exit ${testExit ?? 0}; fi\nexit 0\n`,
      );
      chmodSync(join(bin, "pnpm"), 0o755);
    }

    const scripts = testExit === null ? { dev: "next dev" } : { dev: "next dev", test: "node --test" };
    writeFileSync(join(work, "package.json"), JSON.stringify({ name: "fixture", scripts }));

    const res = spawnSync(BASH, [SCRIPT], {
      cwd: work,
      env: { PATH: bin, HOME: root },
      encoding: "utf8",
      timeout: 20000,
    });
    return {
      code: res.status,
      out: `${res.stdout}${res.stderr}`,
      testRan: existsSync(marker),
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const checkLine = (out, n) => {
  const m = out.match(new RegExp(`^Check ${n} - [^:]*: (.*)$`, "m"));
  return m ? m[1].trim() : undefined;
};

// REQ-ENV-001 — Check 1: runtimes installed

test("AC-ENV-001-1: node and pnpm on PATH -> check 1 PASS", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: null });
  assert.equal(checkLine(r.out, 1), "PASS");
});

test("AC-ENV-001-2: node missing -> check 1 FAIL, Node.js named, non-zero exit", () => {
  const r = runPreflight({ node: null, pnpm: "12.30.1", testExit: null });
  assert.equal(checkLine(r.out, 1), "FAIL");
  assert.match(r.out, /Node\.js.*not installed/);
  assert.notEqual(r.code, 0);
});

test("AC-ENV-001-3: pnpm missing -> check 1 FAIL, pnpm named, non-zero exit", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: null, testExit: null });
  assert.equal(checkLine(r.out, 1), "FAIL");
  assert.match(r.out, /pnpm.*not installed/);
  assert.doesNotMatch(r.out, /Node\.js.*not installed/);
  assert.notEqual(r.code, 0);
});

// REQ-ENV-002 — Check 2: minimum versions

test("AC-ENV-002-1: Node v24.0.0 and pnpm 12.0.0 (exact minimums) -> check 2 PASS", () => {
  const r = runPreflight({ node: "v24.0.0", pnpm: "12.0.0", testExit: null });
  assert.equal(checkLine(r.out, 2), "PASS");
});

test("AC-ENV-002-2: Node v24.24.0 and pnpm 12.30.1 -> check 2 PASS", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: null });
  assert.equal(checkLine(r.out, 2), "PASS");
});

test("AC-ENV-002-3: Node v22.11.0 -> check 2 FAIL with found and minimum, non-zero exit", () => {
  const r = runPreflight({ node: "v22.11.0", pnpm: "12.30.1", testExit: null });
  assert.equal(checkLine(r.out, 2), "FAIL");
  assert.match(r.out, /Node\.js.*22\.11\.0.*24\.0\.0/);
  assert.notEqual(r.code, 0);
});

test("AC-ENV-002-4: pnpm 11.9.0 -> check 2 FAIL with found and minimum, non-zero exit", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: "11.9.0", testExit: null });
  assert.equal(checkLine(r.out, 2), "FAIL");
  assert.match(r.out, /pnpm.*11\.9\.0.*12\.0\.0/);
  assert.notEqual(r.code, 0);
});

test("AC-ENV-002-5: Node v100.0.0 -> check 2 PASS (numeric comparison)", () => {
  const r = runPreflight({ node: "v100.0.0", pnpm: "12.30.1", testExit: null });
  assert.equal(checkLine(r.out, 2), "PASS");
});

// REQ-ENV-003 — Check 3: test suite

test("AC-ENV-003-1: no test script -> pnpm test not run, check 3 SKIPPED, exit 0", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: null });
  assert.equal(r.testRan, false);
  assert.equal(checkLine(r.out, 3), "SKIPPED");
  assert.equal(r.code, 0);
});

test("AC-ENV-003-2: test script exits 0 -> pnpm test run, check 3 PASS, exit 0", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: 0 });
  assert.equal(r.testRan, true);
  assert.equal(checkLine(r.out, 3), "PASS");
  assert.equal(r.code, 0);
});

test("AC-ENV-003-3: test script exits non-zero -> check 3 FAIL, non-zero exit", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: 3 });
  assert.equal(r.testRan, true);
  assert.equal(checkLine(r.out, 3), "FAIL");
  assert.notEqual(r.code, 0);
});

test("AC-ENV-003-4: check 1 failed with a test script -> pnpm test not run, check 3 SKIPPED", () => {
  const r = runPreflight({ node: null, pnpm: "12.30.1", testExit: 0 });
  assert.equal(r.testRan, false);
  assert.equal(checkLine(r.out, 3), "SKIPPED");
});

test("AC-ENV-003-4: check 2 failed with a test script -> pnpm test not run, check 3 SKIPPED", () => {
  const r = runPreflight({ node: "v22.11.0", pnpm: "12.30.1", testExit: 0 });
  assert.equal(r.testRan, false);
  assert.equal(checkLine(r.out, 3), "SKIPPED");
});

// REQ-ENV-004 — Check 4: status summary

const scenarios = {
  "all pass": { node: "v24.24.0", pnpm: "12.30.1", testExit: 0 },
  "node missing": { node: null, pnpm: "12.30.1", testExit: null },
  "old pnpm": { node: "v24.24.0", pnpm: "11.9.0", testExit: null },
  "failing tests": { node: "v24.24.0", pnpm: "12.30.1", testExit: 1 },
};

for (const [name, opts] of Object.entries(scenarios)) {
  test(`AC-ENV-004-1: summary has one line per check and an overall line (${name})`, () => {
    const r = runPreflight(opts);
    for (const n of [1, 2, 3]) {
      const lines = r.out.match(new RegExp(`^Check ${n} - .*$`, "gm")) ?? [];
      assert.equal(lines.length, 1, `exactly one line for check ${n}`);
      assert.match(checkLine(r.out, n), /^(PASS|FAIL|SKIPPED)$/);
    }
    assert.match(r.out, /^Overall: (PASS|FAIL)$/m);
  });
}

test("AC-ENV-004-2: summary shows found versions and minimums of both runtimes", () => {
  const r = runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: null });
  assert.match(r.out, /Node\.js.*24\.24\.0.*24\.0\.0/);
  assert.match(r.out, /pnpm.*12\.30\.1.*12\.0\.0/);
});

// REQ-ENV-005 — Exit-code contract

test("AC-ENV-005-1: checks 1-2 PASS and check 3 PASS -> exit 0", () => {
  assert.equal(runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: 0 }).code, 0);
});

test("AC-ENV-005-1: checks 1-2 PASS and check 3 SKIPPED -> exit 0", () => {
  assert.equal(runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: null }).code, 0);
});

test("AC-ENV-005-2: any check FAIL -> non-zero exit", () => {
  assert.notEqual(runPreflight({ node: null, pnpm: "12.30.1", testExit: null }).code, 0);
  assert.notEqual(runPreflight({ node: "v22.11.0", pnpm: "12.30.1", testExit: null }).code, 0);
  assert.notEqual(runPreflight({ node: "v24.24.0", pnpm: "12.30.1", testExit: 1 }).code, 0);
});
