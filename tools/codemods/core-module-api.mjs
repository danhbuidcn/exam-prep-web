#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { Node, Project } from "ts-morph";

const REPO_ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../..");
const MODULES = resolve(REPO_ROOT, "packages/core/src/modules");
const project = new Project({ tsConfigFilePath: resolve(REPO_ROOT, "packages/core/tsconfig.json") });

const moduleOf = (path) => {
  const inModules = relative(MODULES, path);
  return inModules.startsWith("..") ? null : inModules.split(sep)[0];
};
const isTest = (path) => /\.test\.ts$/.test(path);
const isTypeOnly = (declarations) =>
  declarations.every((declaration) => Node.isTypeAliasDeclaration(declaration) || Node.isInterfaceDeclaration(declaration));

const used = new Map();
const rewrites = [];
const use = (module, file, name) => {
  if (!used.has(module)) used.set(module, new Map());
  const names = used.get(module);
  if (!names.has(name)) names.set(name, file);
  else if (names.get(name) !== file) throw new Error(`${module}: ${name} comes from two files`);
};

for (const file of project.getSourceFiles()) {
  const from = file.getFilePath();
  if (from.includes("node_modules")) continue;
  const fromModule = moduleOf(from);
  for (const declaration of [...file.getImportDeclarations(), ...file.getExportDeclarations()]) {
    const target = declaration.getModuleSpecifierSourceFile?.();
    if (!target) continue;
    const targetPath = target.getFilePath();
    const targetModule = moduleOf(targetPath);
    if (!targetModule || targetModule === fromModule) continue;
    if (relative(resolve(MODULES, targetModule), targetPath) === "index.ts") continue;
    const named = Node.isImportDeclaration(declaration)
      ? declaration.getNamedImports().map((specifier) => specifier.getName())
      : declaration.getNamedExports().map((specifier) => specifier.getName());
    const names = named.length ? named : [...target.getExportedDeclarations().keys()];
    for (const name of names) use(targetModule, targetPath, name);
    rewrites.push({ declaration, targetModule, from, isTest: isTest(from) });
  }
}

for (const [module, names] of used) {
  const byFile = new Map();
  for (const [name, path] of names) {
    if (!byFile.has(path)) byFile.set(path, []);
    byFile.get(path).push(name);
  }
  const moduleDir = resolve(MODULES, module);
  const lines = [...byFile]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, exported]) => {
      const declarations = project.getSourceFileOrThrow(path).getExportedDeclarations();
      const entries = exported
        .sort()
        .map((name) => (isTypeOnly(declarations.get(name) ?? []) ? `type ${name}` : name))
        .sort((a, b) => Number(a.startsWith("type ")) - Number(b.startsWith("type ")));
      return `export { ${entries.join(", ")} } from "./${relative(moduleDir, path).replace(/\.ts$/, "").replace(/\/index$/, "")}";`;
    });
  writeFileSync(resolve(moduleDir, "index.ts"), `${lines.join("\n")}\n`);
  console.log(`modules/${module}/index.ts: ${names.size} exports`);
}

for (const { declaration, targetModule, from } of rewrites) {
  const path = relative(dirname(from), resolve(MODULES, targetModule));
  declaration.setModuleSpecifier(path.startsWith(".") ? path : `./${path}`);
}
await project.save();
console.log(`${rewrites.length} cross-module imports now use a module index`);
