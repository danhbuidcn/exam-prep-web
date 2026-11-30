#!/usr/bin/env node
// Fails when a placeholder ("Sắp có", "Coming soon", ComingSoon page...) is left in the learner-facing code.
// Comment-only lines and test files are skipped. Mobile (paused, decisions 2026-11-06) is not scanned.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roots = ["apps/web/src", "apps/api/src", "packages/core/src", "packages/shared/src"];
const banned = /sắp có|sắp ra mắt|coming soon|ComingSoon|under construction|đang được xây dựng/i;
const skipDir = new Set(["node_modules", ".next", "dist"]);
const isTest = (f) => /\.(test|spec)\.[tj]sx?$/.test(f);
const isComment = (l) => /^\s*(\/\/|\*|\/\*)/.test(l);

const hits = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (!skipDir.has(name) && !/coming-?soon/i.test(name)) walk(path);
      else if (/coming-?soon/i.test(name)) hits.push(`${path}: placeholder folder`);
      continue;
    }
    if (!/\.(tsx?|jsx?|json|mjs)$/.test(name) || isTest(name)) continue;
    if (/coming-?soon/i.test(name)) hits.push(`${path}: placeholder file`);
    readFileSync(path, "utf8").split("\n").forEach((line, i) => {
      if (!isComment(line) && banned.test(line)) hits.push(`${path}:${i + 1}: ${line.trim().slice(0, 100)}`);
    });
  }
};
for (const r of roots) walk(join(root, r));

if (hits.length) {
  console.error(`Placeholder text left in the UI code (${hits.length}):\n${hits.join("\n")}`);
  process.exit(1);
}
console.log("check-no-placeholders: ok");
