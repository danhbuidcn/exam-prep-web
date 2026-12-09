#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { Project, SyntaxKind } from "ts-morph";

const [planFile] = process.argv.slice(2);
if (!planFile) {
  console.error("usage: page-to-slice.mjs <plan.tsv: route page<TAB>slice under src/_pages<TAB>ComponentName, paths from apps/web>");
  process.exit(1);
}

const WEB_ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../apps/web");
const ROUTE_CONFIG = new Set(["dynamic", "metadata", "revalidate", "runtime", "maxDuration"]);
const toKebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const project = new Project({ tsConfigFilePath: resolve(WEB_ROOT, "tsconfig.json") });
for (const generated of project.getSourceFiles().filter((file) => file.getFilePath().includes("/.next/"))) project.removeSourceFile(generated);
const rows = readFileSync(planFile, "utf8")
  .split("\n")
  .filter((line) => line.trim() && !line.startsWith("#"))
  .map((line) => line.split("\t").map((part) => part.trim()));

for (const [route, slice, name] of rows) {
  const routePath = resolve(WEB_ROOT, route);
  const file = project.getSourceFile(routePath);
  if (!file) throw new Error(`not in project: ${route}`);

  const config = [];
  for (const statement of file.getVariableStatements()) {
    const names = statement.getDeclarations().map((declaration) => declaration.getName());
    if (statement.isExported() && names.every((declared) => ROUTE_CONFIG.has(declared))) {
      config.push(statement.getText());
      statement.remove();
    }
  }

  const component = file.getFunctions().find((declaration) => declaration.isDefaultExport());
  if (!component) throw new Error(`${route}: default export is not a function declaration`);
  component.setIsDefaultExport(false);
  component.setIsExported(true);
  component.rename(name);

  const sliceDir = resolve(WEB_ROOT, "src/_pages", slice);
  const uiFile = resolve(sliceDir, "ui", `${toKebab(name)}.tsx`);
  file.move(uiFile, { overwrite: false });

  const indexPath = resolve(sliceDir, "index.ts");
  const exportLine = `export { ${name} } from "./ui/${toKebab(name)}";`;
  const index = project.getSourceFile(indexPath) ?? project.createSourceFile(indexPath, "", { overwrite: existsSync(indexPath) });
  if (!index.getFullText().includes(exportLine)) index.addStatements(exportLine);

  const routeBody = [...config, `export { ${name} as default } from "@/_pages/${slice}";`].join("\n\n");
  project.createSourceFile(routePath, `${routeBody}\n`, { overwrite: true });
  console.log(`${route} -> src/_pages/${slice} (${name})`);
}

for (const file of project.getSourceFiles()) {
  for (const declaration of file.getDescendantsOfKind(SyntaxKind.ExportDeclaration)) {
    const specifier = declaration.getModuleSpecifierValue();
    if (specifier?.endsWith("/page") && specifier.startsWith(".")) {
      const target = resolve(dirname(file.getFilePath()), specifier);
      console.log(`check page re-export in ${relative(WEB_ROOT, file.getFilePath())} -> ${relative(WEB_ROOT, target)}`);
    }
  }
}

await project.save();
