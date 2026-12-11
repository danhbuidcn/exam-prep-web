#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname;
const RENAMES = [
  ["s6.sh", "shadowing"],
  ["s6.lessons", "lessons"],
  ["s6.tutor", "tutor"],
  ["s6.tools", "tools"],
  ["s6.samples", "samples"],
  ["s6.imp", "impromptu"],
  ["s4", "writingSpeaking"],
  ["sw", "shortWriting"],
  ["mt", "writingTaskType"],
  ["ms", "milestone"],
  ["iv", "irregularVerbs"],
  ["grp", "wordGroups"],
  ["diag", "diagnostic"],
  ["dash", "dashboard"],
  ["notif", "notifications"],
  ["pron", "pronunciation"],
  ["exp", "experience"],
  ["feas", "feasibility"],
];
const STORAGE_LINE = /_KEY = |useTutorChat\(/;

const walk = (folder) =>
  readdirSync(folder).flatMap((name) => {
    const full = join(folder, name);
    if (statSync(full).isDirectory()) return name === "node_modules" ? [] : walk(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });

function blockEnd(text, open) {
  let depth = 0;
  let quote = null;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return i;
  }
  throw new Error("unbalanced block");
}

function childBlocks(text, open, close) {
  const children = [];
  const pattern = /^    ([A-Za-z]+): \{/gm;
  pattern.lastIndex = open;
  for (let match = pattern.exec(text); match && match.index < close; match = pattern.exec(text)) {
    const childOpen = text.indexOf("{", match.index);
    const childClose = blockEnd(text, childOpen);
    children.push({ name: match[1], body: text.slice(childOpen + 1, childClose) });
    pattern.lastIndex = childClose;
  }
  return children;
}

function hoist(text, head) {
  const start = text.search(new RegExp(`^  ${head}: \\{`, "m"));
  if (start < 0) return text;
  const open = text.indexOf("{", start);
  const close = blockEnd(text, open);
  const children = childBlocks(text, open, close);
  const blocks = children.map(({ name, body }) => {
    const target = RENAMES.find(([from]) => from === `${head}.${name}`);
    if (!target) throw new Error(`no new name for ${head}.${name}`);
    const lines = body.split("\n").map((line) => line.replace(/^  /, ""));
    return `  ${target[1]}: {${lines.join("\n").replace(/\s*$/, "")}\n  },`;
  });
  return `${text.slice(0, start)}${blocks.join("\n")}${text.slice(close + 1).replace(/^,/, "")}`;
}

function renameTree(text) {
  let out = hoist(text, "s6");
  for (const [from, to] of RENAMES) {
    if (!from.includes(".")) out = out.replace(new RegExp(`^  ${from}: \\{`, "m"), `  ${to}: {`);
  }
  return out;
}

function renameKeys(text) {
  return text
    .split("\n")
    .map((line) => {
      if (STORAGE_LINE.test(line)) return line;
      let next = line;
      for (const [from, to] of RENAMES) {
        next = next.replace(new RegExp(`(["'\`])${from.replace(".", "\\.")}\\.(?=[A-Za-z_$])`, "g"), `$1${to}.`);
      }
      return next;
    })
    .join("\n");
}

let changed = 0;
const treeFolders = ["packages/i18n/src/vi", "packages/i18n/src/en"].map((f) => join(ROOT, f));
for (const file of treeFolders.flatMap(walk)) {
  const before = readFileSync(file, "utf8");
  const after = renameTree(before);
  if (after !== before) {
    writeFileSync(file, after);
    changed++;
  }
}
for (const file of ["apps/web/src", "apps/web/app", "packages/i18n/src"].map((f) => join(ROOT, f)).flatMap(walk)) {
  const before = readFileSync(file, "utf8");
  const after = renameKeys(before);
  if (after !== before) {
    writeFileSync(file, after);
    changed++;
    console.log(relative(ROOT, file));
  }
}
console.log(`${changed} files changed`);
