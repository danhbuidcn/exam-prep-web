#!/usr/bin/env node
import { dirname, relative, resolve } from "node:path";
import { Project } from "ts-morph";

const WEB_ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../apps/web");
const targets = process.argv.slice(2).map((path) => resolve(WEB_ROOT, path));
const project = new Project({ tsConfigFilePath: resolve(WEB_ROOT, "tsconfig.json") });
const importers = new Map(targets.map((target) => [target, new Set()]));
for (const file of project.getSourceFiles()) {
  if (file.getFilePath().includes("/.next/")) continue;
  for (const declaration of [...file.getImportDeclarations(), ...file.getExportDeclarations()]) {
    const source = declaration.getModuleSpecifierSourceFile?.();
    const path = source?.getFilePath();
    if (path && importers.has(path)) importers.get(path).add(relative(WEB_ROOT, file.getFilePath()));
  }
}
for (const [target, users] of importers) console.log(`${relative(WEB_ROOT, target)} <- ${[...users].sort().join(" ") || "(none)"}`);
