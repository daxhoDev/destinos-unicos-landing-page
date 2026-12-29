← Back to [MAIN](MAIN.md)

# Environment preflight

- **Module:** Environment preflight
- **Module code:** ENV
- **Version:** v1.0
- **Status:** Approved
- **Last updated:** 2026-12-29

## Description

A health-check script, run before work starts, that verifies the development environment: Node.js and pnpm are installed, they meet their minimum versions, and the test suite passes (if one exists). It prints a readable status summary and reports the overall result through its exit code. It is the gate described in [AGENTS.md](../../AGENTS.md) §4.6.

Its parameters (script path, variant, runtimes, minimum versions, test command) are defined in the `Environment preflight` section of [CONVENTIONS.md](CONVENTIONS.md); the requirements below refer to them instead of repeating them.

Only the Bash variant exists (`scripts/preflight.sh`, for Linux and macOS). It is run from the repository root, takes no arguments, and changes nothing in the repository or the environment (beyond what the test command itself does).

## Requirements

### REQ-ENV-001 — Check 1: runtimes installed

For each runtime listed in `CONVENTIONS.md` (Node.js, invoked as `node`; pnpm, invoked as `pnpm`), the script checks that its command is available on the `PATH`. A runtime whose command is not found fails check 1.

**Acceptance criteria**

- **AC-ENV-001-1**
  - **Given** `node` and `pnpm` are both on the `PATH`
  - **When** the script runs
  - **Then** check 1 is reported as `PASS`
- **AC-ENV-001-2**
  - **Given** `node` is not on the `PATH`
  - **When** the script runs
  - **Then** check 1 is reported as `FAIL`, the summary names Node.js as not installed, and the script exits with a non-zero code
- **AC-ENV-001-3**
  - **Given** `node` is on the `PATH` and `pnpm` is not
  - **When** the script runs
  - **Then** check 1 is reported as `FAIL`, the summary names pnpm as not installed, and the script exits with a non-zero code

### REQ-ENV-002 — Check 2: minimum versions

For each installed runtime, the script reads its version (`node --version`, `pnpm --version`), strips a leading `v` if present, and compares it numerically, as `major.minor.patch`, with the minimum version in `CONVENTIONS.md` (Node.js `24.0.0`, pnpm `12.0.0`). A version equal to or greater than the minimum passes; a lower version fails check 2. A runtime that failed check 1 makes check 2 `FAIL` as well, since its version cannot be read.

**Acceptance criteria**

- **AC-ENV-002-1**
  - **Given** Node.js `v24.0.0` and pnpm `12.0.0` are installed
  - **When** the script runs
  - **Then** check 2 is reported as `PASS`
- **AC-ENV-002-2**
  - **Given** Node.js `v24.24.0` and pnpm `12.30.1` are installed
  - **When** the script runs
  - **Then** check 2 is reported as `PASS`
- **AC-ENV-002-3**
  - **Given** Node.js `v22.11.0` and pnpm `12.30.1` are installed
  - **When** the script runs
  - **Then** check 2 is reported as `FAIL`, the summary shows the found Node.js version and the required minimum, and the script exits with a non-zero code
- **AC-ENV-002-4**
  - **Given** Node.js `v24.24.0` and pnpm `11.9.0` are installed
  - **When** the script runs
  - **Then** check 2 is reported as `FAIL`, the summary shows the found pnpm version and the required minimum, and the script exits with a non-zero code
- **AC-ENV-002-5**
  - **Given** Node.js `v100.0.0` is installed (major version with more digits than the minimum's) and pnpm `12.30.1`
  - **When** the script runs
  - **Then** check 2 is reported as `PASS` (the comparison is numeric, not textual)

### REQ-ENV-003 — Check 3: test suite

The script considers that a test suite exists only when `package.json` defines a `test` script. If it does, the script runs the test command from `CONVENTIONS.md` (`pnpm test`): exit code `0` passes check 3, any other exit code fails it. If `package.json` defines no `test` script, the test command is not run and check 3 is `SKIPPED`. If check 1 or 2 failed, the test command is not run and check 3 is `SKIPPED`.

**Acceptance criteria**

- **AC-ENV-003-1**
  - **Given** the runtime checks pass and `package.json` defines no `test` script
  - **When** the script runs
  - **Then** the test command is not run, check 3 is reported as `SKIPPED`, and the script exits with code `0`
- **AC-ENV-003-2**
  - **Given** the runtime checks pass and `package.json` defines a `test` script that exits with code `0`
  - **When** the script runs
  - **Then** `pnpm test` is run, check 3 is reported as `PASS`, and the script exits with code `0`
- **AC-ENV-003-3**
  - **Given** the runtime checks pass and `package.json` defines a `test` script that exits with a non-zero code
  - **When** the script runs
  - **Then** check 3 is reported as `FAIL` and the script exits with a non-zero code
- **AC-ENV-003-4**
  - **Given** check 1 or check 2 failed and `package.json` defines a `test` script
  - **When** the script runs
  - **Then** the test command is not run and check 3 is reported as `SKIPPED`

### REQ-ENV-004 — Check 4: status summary

At the end of every run, whatever the result, the script prints a readable summary with one line per check (1 runtimes installed, 2 minimum versions, 3 test suite), each stating its result as exactly one of `PASS`, `FAIL` or `SKIPPED`, followed by the overall result. Each runtime line in checks 1 and 2 names the runtime and, for check 2, the version found and the minimum required.

**Acceptance criteria**

- **AC-ENV-004-1**
  - **Given** any environment
  - **When** the script runs
  - **Then** the output contains a summary with one line for each of checks 1, 2 and 3, each showing exactly one of `PASS`, `FAIL` or `SKIPPED`, and an overall result line
- **AC-ENV-004-2**
  - **Given** Node.js `v24.24.0` and pnpm `12.30.1` are installed
  - **When** the script runs
  - **Then** the summary shows both runtimes with their found versions (`24.24.0`, `12.30.1`) and their minimums (`24.0.0`, `12.0.0`)

### REQ-ENV-005 — Exit-code contract

The script exits with code `0` only when every check passed, a `SKIPPED` check 3 counting as passed. It exits with a non-zero code if any of checks 1, 2 or 3 failed.

**Acceptance criteria**

- **AC-ENV-005-1**
  - **Given** checks 1 and 2 pass and check 3 is `PASS` or `SKIPPED`
  - **When** the script runs
  - **Then** it exits with code `0`
- **AC-ENV-005-2**
  - **Given** any of checks 1, 2 or 3 is `FAIL`
  - **When** the script runs
  - **Then** it exits with a non-zero code

## Implementation phases

| Phase | Title | Status | REQ-IDs covered |
|---|---|---|---|
| PH-ENV-1 | Environment preflight script | Done | REQ-ENV-001, REQ-ENV-002, REQ-ENV-003, REQ-ENV-004, REQ-ENV-005 |
