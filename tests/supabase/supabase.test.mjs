// Tests for the database migration files (docs/sdd/DATABASE.md, REQ-DB-003).
// Read-only: they inspect the repository (files, package.json, `git ls-files`) and never
// contact a database or run SQL.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const MIGRATIONS_DIR = join(ROOT, "supabase", "migrations");
const FILE_NAME_RE = /^[0-9]{14}_add_gift_image_public_id\.sql$/;

// The two statements of REQ-DB-003, verbatim from the spec.
const EXPECTED_SQL = `alter table public.gifts add column if not exists image_public_id text;

update public.gifts
set image_public_id = substring(image_url from '^https?://res\\.cloudinary\\.com/[^/]+/image/upload/v[0-9]+/(.+)\\.[^./]+$')
where image_public_id is null
  and image_url ~ '^https?://res\\.cloudinary\\.com/[^/]+/image/upload/v[0-9]+/.+\\.[^./]+$';`;

// Examples table of REQ-DB-003.
const EXAMPLES = [
  [
    "https://res.cloudinary.com/demo/image/upload/v1712345678/destinos-unicos/gifts/abc123.jpg",
    "destinos-unicos/gifts/abc123",
  ],
  ["https://res.cloudinary.com/other/image/upload/v1/gift.webp", "gift"],
  ["https://example.com/images/gift.jpg", null],
  [null, null],
];

function findMigrationFiles() {
  return readdirSync(MIGRATIONS_DIR).filter((name) => FILE_NAME_RE.test(name));
}

function readMigration() {
  const files = findMigrationFiles();
  assert.equal(files.length, 1, `expected one migration file, found: ${files.join(", ")}`);
  return readFileSync(join(MIGRATIONS_DIR, files[0]), "utf8");
}

/** Removes SQL comments outside string literals. */
function stripComments(sql) {
  let out = "";
  let i = 0;
  let inString = false;
  while (i < sql.length) {
    const ch = sql[i];
    if (inString) {
      out += ch;
      if (ch === "'") {
        if (sql[i + 1] === "'") {
          out += "'";
          i += 2;
          continue;
        }
        inString = false;
      }
      i += 1;
    } else if (ch === "'") {
      inString = true;
      out += ch;
      i += 1;
    } else if (sql.startsWith("--", i)) {
      const end = sql.indexOf("\n", i);
      i = end === -1 ? sql.length : end;
    } else if (sql.startsWith("/*", i)) {
      const end = sql.indexOf("*/", i + 2);
      i = end === -1 ? sql.length : end + 2;
      out += " ";
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

/** Splits into statements, ignoring case, whitespace differences and comments. */
function normalizeStatements(sql) {
  return stripComments(sql)
    .split(";")
    .map((s) => s.toLowerCase().replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 0);
}

/** Extracts the backfill's `substring ... from '<re>'` and `~ '<re>'` patterns. */
function backfillPatterns(sql) {
  const body = stripComments(sql);
  const sub = body.match(/substring\s*\(\s*image_url\s+from\s+'((?:[^']|'')*)'\s*\)/i);
  const where = body.match(/image_url\s*~\s*'((?:[^']|'')*)'/i);
  assert.ok(sub, "substring pattern not found in the migration");
  assert.ok(where, "where-clause pattern not found in the migration");
  return { substringRe: sub[1].replace(/''/g, "'"), whereRe: where[1].replace(/''/g, "'") };
}

/**
 * Evaluates the backfill on one image_url, as PostgreSQL would: the row is updated only when
 * image_url is not NULL and matches the `~` pattern; the value is the first capture group of
 * the `substring` pattern. These patterns use only constructs (anchors, `\.`, bracket
 * expressions without escapes, `?`, `+`, one capture group) whose meaning is the same in
 * PostgreSQL's advanced regular expressions and in JavaScript regular expressions.
 */
function backfill(imageUrl, { substringRe, whereRe }) {
  if (imageUrl === null) return null;
  if (!new RegExp(whereRe).test(imageUrl)) return null;
  const m = new RegExp(substringRe).exec(imageUrl);
  return m ? m[1] : null;
}

test("AC-DB-003-1: exactly one migration file is named <14 digits>_add_gift_image_public_id.sql", () => {
  const files = findMigrationFiles();
  assert.equal(files.length, 1, `matching files: ${JSON.stringify(files)}`);
});

test("AC-DB-003-2: the migration holds exactly the two specified statements, in order", () => {
  const actual = normalizeStatements(readMigration());
  const expected = normalizeStatements(EXPECTED_SQL);
  assert.equal(expected.length, 2);
  assert.deepEqual(actual, expected);
});

test("AC-DB-003-2: the comparison helper ignores case, whitespace and comments but not content", () => {
  const variant = `-- header comment
ALTER TABLE public.gifts   ADD COLUMN IF NOT EXISTS image_public_id TEXT; /* block */
${EXPECTED_SQL.split(";")[1]};`;
  assert.deepEqual(normalizeStatements(variant), normalizeStatements(EXPECTED_SQL));
  const wrong = EXPECTED_SQL.replace("if not exists ", "");
  assert.notDeepEqual(normalizeStatements(wrong), normalizeStatements(EXPECTED_SQL));
});

for (const [imageUrl, expected] of EXAMPLES) {
  test(`AC-DB-003-3: backfill of ${JSON.stringify(imageUrl)} yields ${JSON.stringify(expected)}`, () => {
    const patterns = backfillPatterns(readMigration());
    assert.equal(backfill(imageUrl, patterns), expected);
  });
}

test("AC-DB-003-4: every non-ignored file under supabase/ is a .sql file directly in supabase/migrations/", () => {
  const r = spawnSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "--", "supabase"],
    { cwd: ROOT, encoding: "utf8" },
  );
  assert.equal(r.status, 0, `git ls-files failed: ${r.stderr}`);
  const files = r.stdout.split("\n").filter((l) => l.length > 0);
  assert.ok(files.length > 0, "no files under supabase/");
  for (const file of files) {
    assert.match(file, /^supabase\/migrations\/[^/]+\.sql$/, `unexpected file: ${file}`);
  }
});

test("AC-DB-003-4: package.json has no supabase entry in any dependency field", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const fields = [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
    "bundleDependencies",
    "bundledDependencies",
  ];
  for (const field of fields) {
    const value = pkg[field];
    if (value === undefined) continue;
    const names = Array.isArray(value) ? value : Object.keys(value);
    assert.ok(!names.includes("supabase"), `package.json ${field} has a supabase entry`);
  }
});
