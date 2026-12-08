#!/usr/bin/env node
// Fails when a source file is longer than 200 lines (docs/code-principles.md, rule 1).
// Files over the limit today are listed in tools/file-size-baseline.txt with their current length:
// they may shrink but never grow, and a new file may never start over the limit.
// `--write-baseline` rewrites the baseline from the current tree (run it after a split, never to allow growth).
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT = 200;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roots = ["apps/web/src", "apps/web/scripts", "apps/api/src", "packages/core/src", "packages/shared/src"];
const generated = new Set(["packages/shared/src/db-types.ts"]);
const skipDir = new Set(["node_modules", ".next", "dist"]);
const baselinePath = join(root, "tools/file-size-baseline.txt");

const lengths = new Map();
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (!skipDir.has(name)) walk(path);
      continue;
    }
    if (!/\.(tsx?|mjs|js)$/.test(name) || name.endsWith(".d.ts")) continue;
    const file = relative(root, path);
    if (generated.has(file)) continue;
    lengths.set(file, readFileSync(path, "utf8").replace(/\n$/, "").split("\n").length);
  }
};
for (const r of roots) if (existsSync(join(root, r))) walk(join(root, r));

const over = [...lengths].filter(([, n]) => n > LIMIT).sort((a, b) => b[1] - a[1]);

if (process.argv.includes("--write-baseline")) {
  writeFileSync(baselinePath, over.map(([f, n]) => `${n}\t${f}`).join("\n") + "\n");
  console.log(`check-file-size: baseline written (${over.length} files over ${LIMIT})`);
  process.exit(0);
}

const baseline = new Map(
  (existsSync(baselinePath) ? readFileSync(baselinePath, "utf8") : "")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("\t"))
    .map(([n, f]) => [f, Number(n)]),
);

const errors = over
  .filter(([f, n]) => !baseline.has(f) || n > baseline.get(f))
  .map(([f, n]) => (baseline.has(f) ? `${f}: ${n} lines, grew from ${baseline.get(f)}` : `${f}: ${n} lines (new file over ${LIMIT})`));

if (errors.length) {
  console.error(`Files over ${LIMIT} lines: split them (docs/code-principles.md):\n${errors.join("\n")}`);
  process.exit(1);
}
console.log(`check-file-size: ok (${over.length} legacy files still over ${LIMIT}, see tools/file-size-baseline.txt)`);
