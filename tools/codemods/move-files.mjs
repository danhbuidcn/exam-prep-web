#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { Node, Project, SyntaxKind } from "ts-morph";

const [tsconfig, planFile] = process.argv.slice(2);
if (!tsconfig || !planFile) {
  console.error("usage: move-files.mjs <tsconfig.json> <plan.tsv: from<TAB>to per line, paths from repo root>");
  process.exit(1);
}

const REPO_ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../..");
const PACKAGE_ROOTS = { "@exam-prep/core": "packages/core", "@exam-prep/shared": "packages/shared", "@": "apps/web/src" };
const MOCK_CALLS = new Set(["vi.mock", "vi.doMock", "vi.importActual", "vi.unmock"]);
const stripExtension = (path) => path.replace(/\.(tsx?|mjs|js)$/, "").replace(/\/index$/, "");

const project = new Project({ tsConfigFilePath: resolve(REPO_ROOT, tsconfig) });
for (const generated of project.getSourceFiles().filter((file) => file.getFilePath().includes("/.next/"))) project.removeSourceFile(generated);
for (const config of (process.env.EXTRA_TSCONFIGS ?? "").split(",").filter(Boolean)) {
  project.addSourceFilesFromTsConfig(resolve(REPO_ROOT, config));
}

const moves = readFileSync(planFile, "utf8")
  .split("\n")
  .filter((line) => line.trim() && !line.startsWith("#"))
  .map((line) => line.split("\t").map((part) => resolve(REPO_ROOT, part.trim())));
const movedTo = new Map(moves.map(([from, to]) => [stripExtension(from), stripExtension(to)]));

function resolveSpecifier(specifier, fromFile) {
  if (specifier.startsWith(".")) return stripExtension(resolve(dirname(fromFile), specifier));
  for (const [name, root] of Object.entries(PACKAGE_ROOTS)) {
    if (specifier.startsWith(`${name}/`)) return stripExtension(resolve(REPO_ROOT, root, specifier.slice(name.length + 1)));
  }
  return null;
}

function rewriteSpecifier(specifier, fromFile) {
  const target = resolveSpecifier(specifier, fromFile);
  const destination = target && movedTo.get(target);
  if (!destination) return null;
  if (specifier.startsWith(".")) {
    const path = relative(dirname(fromFile), destination);
    return path.startsWith(".") ? path : `./${path}`;
  }
  for (const [name, root] of Object.entries(PACKAGE_ROOTS)) {
    const rootPath = resolve(REPO_ROOT, root);
    if (specifier.startsWith(`${name}/`) && destination.startsWith(rootPath)) return `${name}/${relative(rootPath, destination)}`;
  }
  return null;
}

const pending = [];
for (const file of project.getSourceFiles()) {
  const filePath = file.getFilePath();
  for (const declaration of [...file.getImportDeclarations(), ...file.getExportDeclarations()]) {
    const specifier = declaration.getModuleSpecifierValue?.();
    if (specifier && !specifier.startsWith(".")) {
      const next = rewriteSpecifier(specifier, filePath);
      if (next) pending.push(() => declaration.setModuleSpecifier(next));
    }
  }
  for (const call of file.getDescendantsOfKind(SyntaxKind.CallExpression)) {
    if (!(MOCK_CALLS.has(call.getExpression().getText()) || call.getExpression().getKind() === SyntaxKind.ImportKeyword)) continue;
    const [argument] = call.getArguments();
    if (!argument || !Node.isStringLiteral(argument)) continue;
    const next = rewriteSpecifier(argument.getLiteralValue(), filePath);
    if (next) pending.push(() => argument.setLiteralValue(next));
  }
}

const mockFixes = [];
for (const file of project.getSourceFiles()) {
  const filePath = file.getFilePath();
  for (const call of file.getDescendantsOfKind(SyntaxKind.CallExpression)) {
    if (!(MOCK_CALLS.has(call.getExpression().getText()) || call.getExpression().getKind() === SyntaxKind.ImportKeyword)) continue;
    const [argument] = call.getArguments();
    if (!argument || !Node.isStringLiteral(argument) || !argument.getLiteralValue().startsWith(".")) continue;
    mockFixes.push({ file, argument, target: resolveSpecifier(argument.getLiteralValue(), filePath) });
  }
}

pending.forEach((apply) => apply());

for (const [from, to] of moves) {
  const file = project.getSourceFile(from);
  if (!file) throw new Error(`not in project: ${relative(REPO_ROOT, from)}`);
  file.move(to, { overwrite: false });
  console.log(`moved ${relative(REPO_ROOT, from)} -> ${relative(REPO_ROOT, to)}`);
}

for (const { file, argument, target } of mockFixes) {
  const destination = movedTo.get(target) ?? target;
  const path = relative(dirname(file.getFilePath()), destination);
  const next = path.startsWith(".") ? path : `./${path}`;
  if (next !== argument.getLiteralValue()) argument.setLiteralValue(next);
}

await project.save();
