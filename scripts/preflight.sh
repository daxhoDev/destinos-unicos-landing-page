#!/usr/bin/env bash
# Environment preflight (docs/sdd/ENV.md, REQ-ENV-001..005).
# Run from the repository root with no arguments. Changes nothing in the
# repository or the environment, beyond what the test command itself does.
# Exit code: 0 only when every check passed (a SKIPPED test suite counts as passed).

set -u

# Runtimes and minimum versions (docs/sdd/CONVENTIONS.md, Environment preflight).
RUNTIME_NAMES=("Node.js" "pnpm")
RUNTIME_COMMANDS=("node" "pnpm")
RUNTIME_MINIMUMS=("24.0.0" "12.0.0")

# Per-check results: PASS | FAIL | SKIPPED.
check1="PASS"
check2="PASS"
check3="SKIPPED"

check1_lines=()
check2_lines=()
check3_detail=""

# Returns 0 when version $1 >= version $2, comparing major.minor.patch numerically.
version_gte() {
  local found="$1" minimum="$2"
  local -a f m
  IFS=. read -r -a f <<< "$found"
  IFS=. read -r -a m <<< "$minimum"
  local i fv mv
  for i in 0 1 2; do
    fv="${f[i]:-0}"
    mv="${m[i]:-0}"
    # Keep only the leading digits (drops pre-release suffixes like "0-rc.1").
    fv="${fv%%[!0-9]*}"
    mv="${mv%%[!0-9]*}"
    fv="${fv:-0}"
    mv="${mv:-0}"
    # Force base 10 so leading zeros are not read as octal.
    if (( 10#$fv > 10#$mv )); then return 0; fi
    if (( 10#$fv < 10#$mv )); then return 1; fi
  done
  return 0
}

# Prints the version of a runtime command, without a leading "v".
read_version() {
  local cmd="$1" raw
  raw="$("$cmd" --version 2>/dev/null | head -n 1)"
  raw="${raw//[[:space:]]/}"
  printf '%s' "${raw#v}"
}

# Checks 1 and 2: runtimes installed and minimum versions.
for i in "${!RUNTIME_NAMES[@]}"; do
  name="${RUNTIME_NAMES[i]}"
  cmd="${RUNTIME_COMMANDS[i]}"
  minimum="${RUNTIME_MINIMUMS[i]}"

  if ! command -v "$cmd" >/dev/null 2>&1; then
    check1="FAIL"
    check1_lines+=("$name ($cmd): FAIL, not installed")
    check2="FAIL"
    check2_lines+=("$name: FAIL, found none, minimum $minimum")
    continue
  fi
  check1_lines+=("$name ($cmd): PASS, installed")

  version="$(read_version "$cmd")"
  if [[ "$version" =~ ^[0-9]+(\.[0-9]+)*.*$ ]] && version_gte "$version" "$minimum"; then
    check2_lines+=("$name: PASS, found $version, minimum $minimum")
  else
    check2="FAIL"
    check2_lines+=("$name: FAIL, found ${version:-unknown}, minimum $minimum")
  fi
done

# Check 3: test suite, run only when checks 1 and 2 passed and package.json defines scripts.test.
if [[ "$check1" != "PASS" || "$check2" != "PASS" ]]; then
  check3="SKIPPED"
  check3_detail="not run, runtime checks failed"
elif [[ ! -f package.json ]] || ! node -e '
    const pkg = JSON.parse(require("fs").readFileSync("package.json", "utf8"));
    process.exit(pkg && pkg.scripts && typeof pkg.scripts.test === "string" ? 0 : 1);
  ' >/dev/null 2>&1; then
  check3="SKIPPED"
  check3_detail="no test script in package.json"
else
  echo "Running the test suite: pnpm test"
  if pnpm test; then
    check3="PASS"
    check3_detail="pnpm test exited with code 0"
  else
    code=$?
    check3="FAIL"
    check3_detail="pnpm test exited with code $code"
  fi
fi

# Check 4: status summary.
if [[ "$check1" == "FAIL" || "$check2" == "FAIL" || "$check3" == "FAIL" ]]; then
  overall="FAIL"
  exit_code=1
else
  overall="PASS"
  exit_code=0
fi

echo
echo "Environment preflight summary"
echo "Check 1 - runtimes installed: $check1"
for line in "${check1_lines[@]}"; do echo "  - $line"; done
echo "Check 2 - minimum versions: $check2"
for line in "${check2_lines[@]}"; do echo "  - $line"; done
echo "Check 3 - test suite: $check3"
echo "  - $check3_detail"
echo "Overall: $overall"

exit "$exit_code"
