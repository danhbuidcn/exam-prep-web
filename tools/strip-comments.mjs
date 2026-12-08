#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { stripComments } from "./lib/comments.mjs";

let changed = 0;
for (const file of process.argv.slice(2)) {
  const text = readFileSync(file, "utf8");
  const stripped = stripComments(text, file);
  if (stripped !== text) {
    writeFileSync(file, stripped);
    changed += 1;
  }
}
console.log(`strip-comments: ${changed} files changed`);
