← Back to [MAIN](MAIN.md)

# Tooling

- **Module:** Tooling
- **Module code:** TOOL
- **Version:** v1.1
- **Status:** Approved
- **Last updated:** 2026-12-30

## Description

Third-party development tools for AI agents: how each is installed, configured and used in this repository. They are development aids only: none of them is a dependency of the app, and none is listed in `package.json`.

### Impeccable

Impeccable (npm package `impeccable`, Apache-2.0) is a design skill for Claude Code. It critiques and refines the front-end design of the app on demand (e.g. critique, audit, polish, responsive) through the `/impeccable` skill.

**Installation.** It is installed at project scope, for Claude Code only, without hooks, with the command in REQ-TOOL-001, run through `npx` from the repository root. It writes:

- `.claude/skills/impeccable/`: the skill (instructions, reference files, scripts including a shell launcher, engine checksums, browser scripts and font data).
- Five subagent files: `.claude/agents/impeccable-asset-producer.md`, `impeccable-documenter.md`, `impeccable-finish-reviewer.md`, `impeccable-manual-edit-applier.md` and `impeccable-motion-reviewer.md`.
- Outside the repository (see "Files outside the repository" below).

The installer does not create `.impeccable/`. `.impeccable/config.json` (shared settings) is created by hand as part of the install task with only the telemetry setting (REQ-TOOL-003). `.impeccable/config.local.json` (settings for one machine) is not created by the install; Impeccable's `init` may create it later, and it is git-ignored in advance (REQ-TOOL-005).

**Files outside the repository.** The installer also writes, without asking, in the user's home folder:

- `~/.impeccable/bin/<engine version>/`: the cache of the tool's native engine binary.
- `~/.impeccable/browser/host`: a shell script that launches the newest verified engine.
- `~/.config/BraveSoftware/Brave-Browser/NativeMessagingHosts/style.impeccable.browser.json`: a Brave native-messaging manifest (the file through which a browser lets a listed extension start a local program) that lets the Impeccable browser extensions launch `~/.impeccable/browser/host`, so the tool can work through Brave.

These are accepted as part of the tool, including the Brave integration. A reinstall or update of Impeccable rewrites them. They are outside the repository, so they are neither committed nor covered by the repository tests.

**Installed version.** The committed files are the version pin: the install command names no version, and the version actually installed is recorded below. Updating or reinstalling Impeccable is always a task of its own, never a side effect of another task.

- **Installed version:** npm package `impeccable` 4.13.22; skill and engine 0.1.57 (`.claude/skills/impeccable/scripts/VERSION`).

**Usage rules** (also stated in [AGENTS.md](../../AGENTS.md) §9):

- **Read-only commands** (commands that only report, such as critique or audit, and write nothing in the repository) may be run by the user at any time in the main session. Their findings are input for a new task (full flow or `sdd: false`), never applied directly.
- **Code-changing commands** (any command that writes files in the repository, such as polish or responsive) run only inside a task, by the Implementer, once the task's specs or its `sdd: false` order cover the change; the result is reviewed like any other change. A command whose effect is unclear is treated as code-changing.
- `init` and `doctor` run only when the user asks for them, as code-changing commands.
- `npx impeccable hooks on` is never run; enabling hooks is a decision for the user, in a task of its own.
- Where the skill's own instructions (`SKILL.md`, its reference files or its agents) conflict with `AGENTS.md` (e.g. running commands without asking, hiding command output, running outside the sandbox), `AGENTS.md` prevails.
- The five `impeccable-*.md` subagents are not harness roles. They are kept as installed, are used only through the Impeccable skill, and are never part of the SDD hand-offs ([AGENTS.md](../../AGENTS.md) §2, §9).
- **Engine binary and network.** The native engine the skill's scripts run (cached in `~/.impeccable/bin/`, verified against the skill's checksums) is accepted as part of the tool. Network access by the skill while it is used is a side effect of using a documented tool (golden rule 8), not research. The Claude Code sandbox and permission settings are unchanged: nothing is pre-approved to run outside the sandbox.

## Requirements

### REQ-TOOL-001 — Impeccable installed without hooks

Impeccable is installed by running, from the repository root, exactly:

```bash
npx impeccable install --providers=claude --scope=project --yes --no-hooks
```

`npx impeccable hooks on`, `init` and `doctor` are not run as part of the install. The installed skill and subagent files are kept as generated, never edited by hand.

**Acceptance criteria**

- **AC-TOOL-001-1**
  - **Given** the install has been run
  - **When** the repository is inspected
  - **Then** `.claude/skills/impeccable/SKILL.md` exists
- **AC-TOOL-001-2**
  - **Given** the install has been run
  - **When** `.claude/agents/` is listed
  - **Then** it holds exactly the four harness files (`implementer.md`, `researcher.md`, `reviewer.md`, `specifier.md`) and the five files `impeccable-asset-producer.md`, `impeccable-documenter.md`, `impeccable-finish-reviewer.md`, `impeccable-manual-edit-applier.md`, `impeccable-motion-reviewer.md`

### REQ-TOOL-002 — No hooks registered

The install registers no Claude Code hooks: the only hook in the project settings is the harness git guard ([AGENTS.md](../../AGENTS.md) §5).

**Acceptance criteria**

- **AC-TOOL-002-1**
  - **Given** the install has been run
  - **When** `.claude/settings.json` is parsed
  - **Then** it registers exactly one hook, under `PreToolUse` with matcher `Bash`, whose command runs `.claude/hooks/sdd-git-guard.sh`, and no other hook under any event
- **AC-TOOL-002-2**
  - **Given** the install has been run and `.claude/settings.local.json` exists
  - **When** it is parsed
  - **Then** it registers no hook whose command mentions `impeccable`

### REQ-TOOL-003 — Telemetry disabled

`.impeccable/config.json` is created by hand after the install, since the installer does not create it, holding only `{"telemetry": false}`. Keys that Impeccable itself adds later (e.g. through `init`) are kept, as long as `telemetry` stays `false`.

**Acceptance criteria**

- **AC-TOOL-003-1**
  - **Given** the install has been run
  - **When** `.impeccable/config.json` is parsed as JSON
  - **Then** its top-level `telemetry` key is the boolean `false`

### REQ-TOOL-004 — Closed list of written paths

The install, and the configuration in REQ-TOOL-003 and REQ-TOOL-005, may create or change only these paths:

- `.claude/skills/impeccable/` and anything inside it;
- the five `.claude/agents/impeccable-*.md` files listed in AC-TOOL-001-2;
- `.impeccable/config.json` (created by hand, REQ-TOOL-003);
- `.gitignore`, only to add the line in REQ-TOOL-005.

Any other file the install creates or changes (e.g. `.claude/commands/`, `.claude/settings.json`, `.claude/settings.local.json`, `CLAUDE.md`, `AGENTS.md`, `package.json`, `pnpm-lock.yaml`) is a blocking issue: the Implementer reverts it and reports it in a Blocked report, and nothing else is done until the user decides.

**Acceptance criteria**

- **AC-TOOL-004-1**
  - **Given** the install has been run
  - **When** the repository is inspected
  - **Then** `.claude/commands/` does not exist
- **AC-TOOL-004-2**
  - **Given** the install has been run
  - **When** `package.json` is parsed
  - **Then** none of its `dependencies`, `devDependencies`, `optionalDependencies` or `peerDependencies` holds an `impeccable` entry
- **AC-TOOL-004-3**
  - **Given** the task's changes compared with `development`
  - **When** the Reviewer lists the changed files
  - **Then** every changed or new file is in the list above, or is a doc or test of this task

### REQ-TOOL-005 — What is committed

`.claude/skills/impeccable/`, the five `impeccable-*.md` subagent files and `.impeccable/config.json` are committed. `.impeccable/config.local.json` is git-ignored, with the line `/.impeccable/config.local.json` in `.gitignore`, even though the install does not create it.

**Acceptance criteria**

- **AC-TOOL-005-1**
  - **Given** the repository after the install (whether or not `.impeccable/config.local.json` exists)
  - **When** `git check-ignore --no-index` is run on the path `.impeccable/config.local.json`
  - **Then** the file is reported as ignored
- **AC-TOOL-005-2**
  - **Given** the repository after the install
  - **When** `git check-ignore` is run on `.impeccable/config.json`, `.claude/skills/impeccable/SKILL.md` and each of the five `impeccable-*.md` subagent files
  - **Then** none of them is reported as ignored

## Implementation phases

| Phase | Title | Status | REQ-IDs covered |
|---|---|---|---|
| PH-TOOL-1 | Install and configure Impeccable | Done | REQ-TOOL-001, REQ-TOOL-002, REQ-TOOL-003, REQ-TOOL-004, REQ-TOOL-005 |
