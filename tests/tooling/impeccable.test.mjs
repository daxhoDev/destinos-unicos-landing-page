// Tests for the installed state of Impeccable (docs/sdd/TOOLING.md, REQ-TOOL-001..005).
// Read-only: they inspect the repository itself (files under the repository root and
// `git check-ignore`) and never install, run or change the tool or any file.
// AC-TOOL-004-3 (task diff against `development`) is a per-task review check, not a test.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const HARNESS_AGENTS = ["implementer.md", "researcher.md", "reviewer.md", "specifier.md"];
const IMPECCABLE_AGENTS = [
  "impeccable-asset-producer.md",
  "impeccable-documenter.md",
  "impeccable-finish-reviewer.md",
  "impeccable-manual-edit-applier.md",
  "impeccable-motion-reviewer.md",
];

const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), "utf8"));

/** Runs `git check-ignore` from the repository root; returns true when the path is ignored. */
function isIgnored(path, { noIndex = false } = {}) {
  const args = ["check-ignore", "-q", ...(noIndex ? ["--no-index"] : []), "--", path];
  const r = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  assert.ok(r.status === 0 || r.status === 1, `git check-ignore failed for ${path}: ${r.stderr}`);
  return r.status === 0;
}

/** Flattens a Claude Code `hooks` object into a list of { event, matcher, command }. */
function listHooks(settings) {
  const out = [];
  for (const [event, groups] of Object.entries(settings.hooks ?? {})) {
    for (const group of groups ?? []) {
      for (const hook of group.hooks ?? []) {
        out.push({ event, matcher: group.matcher, command: String(hook.command ?? "") });
      }
    }
  }
  return out;
}

test("AC-TOOL-001-1: .claude/skills/impeccable/SKILL.md exists", () => {
  assert.ok(existsSync(join(ROOT, ".claude/skills/impeccable/SKILL.md")));
});

test("AC-TOOL-001-2: .claude/agents holds exactly the harness and the five Impeccable files", () => {
  const actual = readdirSync(join(ROOT, ".claude/agents")).sort();
  assert.deepEqual(actual, [...HARNESS_AGENTS, ...IMPECCABLE_AGENTS].sort());
});

test("AC-TOOL-002-1: settings.json registers only the harness git guard hook", () => {
  const hooks = listHooks(readJson(".claude/settings.json"));
  assert.equal(hooks.length, 1, `expected exactly one hook, got ${JSON.stringify(hooks)}`);
  const [hook] = hooks;
  assert.equal(hook.event, "PreToolUse");
  assert.equal(hook.matcher, "Bash");
  assert.match(hook.command, /\.claude\/hooks\/sdd-git-guard\.sh/);
});

test("AC-TOOL-002-2: settings.local.json, if present, registers no Impeccable hook", (t) => {
  const rel = ".claude/settings.local.json";
  if (!existsSync(join(ROOT, rel))) {
    t.diagnostic(`${rel} does not exist`);
    return;
  }
  const offending = listHooks(readJson(rel)).filter((h) => /impeccable/i.test(h.command));
  assert.deepEqual(offending, []);
});

test("AC-TOOL-003-1: .impeccable/config.json has telemetry set to false", () => {
  const config = readJson(".impeccable/config.json");
  assert.equal(config.telemetry, false);
});

test("AC-TOOL-004-1: .claude/commands does not exist", () => {
  assert.equal(existsSync(join(ROOT, ".claude/commands")), false);
});

test("AC-TOOL-004-2: package.json has no impeccable dependency", () => {
  const pkg = readJson("package.json");
  for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
    assert.equal(Object.hasOwn(pkg[field] ?? {}, "impeccable"), false, `impeccable found in ${field}`);
  }
});

test("AC-TOOL-005-1: .impeccable/config.local.json is git-ignored", () => {
  assert.equal(isIgnored(".impeccable/config.local.json", { noIndex: true }), true);
});

test("AC-TOOL-005-2: the committed Impeccable files are not git-ignored", () => {
  const paths = [
    ".impeccable/config.json",
    ".claude/skills/impeccable/SKILL.md",
    ...IMPECCABLE_AGENTS.map((f) => `.claude/agents/${f}`),
  ];
  for (const p of paths) {
    assert.equal(isIgnored(p), false, `${p} is git-ignored`);
  }
});
