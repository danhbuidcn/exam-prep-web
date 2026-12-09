#!/usr/bin/env node
import { dirname, relative, resolve, sep } from "node:path";
import { Project } from "ts-morph";

const WEB_ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../apps/web");
const LEGACY = ["src/components/", "src/lib/"];
const project = new Project({ tsConfigFilePath: resolve(WEB_ROOT, "tsconfig.json") });
const rel = (path) => relative(WEB_ROOT, path);

const importers = new Map();
for (const file of project.getSourceFiles()) {
  const from = rel(file.getFilePath());
  if (from.startsWith(".next") || from.startsWith("node_modules")) continue;
  for (const declaration of [...file.getImportDeclarations(), ...file.getExportDeclarations()]) {
    const target = declaration.getModuleSpecifierSourceFile?.();
    if (!target) continue;
    const to = rel(target.getFilePath());
    if (!importers.has(to)) importers.set(to, new Set());
    importers.get(to).add(from);
  }
}

const isLegacy = (path) => LEGACY.some((prefix) => path.startsWith(prefix));
const sliceOf = (path) => {
  const parts = path.split(sep);
  if (parts[0] === "src" && parts[1] === "_pages") return parts.slice(0, 4).join("/");
  return null;
};
const isTest = (path) => /\.test\.tsx?$/.test(path);

const owner = new Map();
let changed = true;
while (changed) {
  changed = false;
  for (const [file, users] of importers) {
    if (!isLegacy(file) || isTest(file) || owner.has(file)) continue;
    const slices = new Set();
    let unresolved = false;
    for (const user of users) {
      if (isTest(user) && isLegacy(user)) continue;
      const slice = sliceOf(user) ?? owner.get(user);
      if (slice) slices.add(slice);
      else unresolved = true;
    }
    if (!unresolved && slices.size === 1) {
      owner.set(file, [...slices][0]);
      changed = true;
    }
  }
}
for (const [file, users] of importers) {
  if (!isTest(file) || !isLegacy(file)) continue;
  const targets = [...importers.entries()].filter(([, u]) => u.has(file)).map(([t]) => t);
  void targets;
}
const legacyTests = project
  .getSourceFiles()
  .map((file) => rel(file.getFilePath()))
  .filter((path) => isLegacy(path) && isTest(path));
for (const test of legacyTests) {
  const subjects = project
    .getSourceFile(resolve(WEB_ROOT, test))
    .getImportDeclarations()
    .map((declaration) => declaration.getModuleSpecifierSourceFile?.())
    .filter(Boolean)
    .map((file) => rel(file.getFilePath()))
    .filter((path) => owner.has(path));
  const slices = new Set(subjects.map((path) => owner.get(path)));
  if (slices.size === 1) owner.set(test, [...slices][0]);
}
for (const [file, slice] of [...owner].sort()) console.log(`${file}\t${slice}`);
