#!/usr/bin/env node
import { existsSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { Node, Project, SyntaxKind } from "ts-morph";

const WEB_ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../apps/web");
const SRC = resolve(WEB_ROOT, "src");
const SLICED_LAYERS = ["_pages", "features", "entities"];
const MOCK_CALLS = new Set(["vi.mock", "vi.doMock", "vi.importActual"]);
const EXTENSIONS = [".ts", ".tsx", "/index.ts", "/index.tsx"];

const project = new Project({ tsConfigFilePath: resolve(WEB_ROOT, "tsconfig.json") });
for (const generated of project.getSourceFiles().filter((file) => file.getFilePath().includes("/.next/"))) project.removeSourceFile(generated);

function resolveTarget(specifier, fromFile) {
  const base = specifier.startsWith("@/") ? resolve(SRC, specifier.slice(2)) : specifier.startsWith(".") ? resolve(dirname(fromFile), specifier) : null;
  if (!base) return null;
  if (existsSync(base) && !EXTENSIONS.some((extension) => existsSync(base + extension))) return base;
  return EXTENSIONS.map((extension) => base + extension).find(existsSync) ?? base;
}

function sliceRoot(path) {
  const inSrc = relative(SRC, path).split(sep);
  if (inSrc[0] === "..") return null;
  if ((inSrc[0] === "shared" || inSrc[0] === "_app") && inSrc.length > 2) return resolve(SRC, inSrc[0], inSrc[1]);
  if (!SLICED_LAYERS.includes(inSrc[0])) return null;
  for (let depth = inSrc.length - 1; depth >= 2; depth--) {
    const candidate = resolve(SRC, ...inSrc.slice(0, depth));
    if (existsSync(resolve(candidate, "index.ts"))) return candidate;
  }
  return null;
}

const stripIndex = (path) => path.replace(/\.(tsx?)$/, "").replace(/\/index$/, "");

function rewrite(specifier, fromFile) {
  if (/\.(css|svg|png|json)$/.test(specifier)) return null;
  const target = resolveTarget(specifier, fromFile);
  if (!target) return null;
  const targetSlice = sliceRoot(target);
  const fromSlice = sliceRoot(fromFile);
  if (targetSlice && targetSlice === fromSlice) {
    const path = relative(dirname(fromFile), stripIndex(target));
    return path.startsWith(".") ? path : `./${path}`;
  }
  if (targetSlice) return `@/${relative(SRC, targetSlice)}`;
  if (specifier.startsWith("../../") && target.startsWith(SRC)) return `@/${relative(SRC, stripIndex(target))}`;
  return null;
}

let changed = 0;
for (const file of project.getSourceFiles()) {
  const filePath = file.getFilePath();
  if (!filePath.startsWith(WEB_ROOT) || filePath.includes("node_modules")) continue;
  const literals = [];
  for (const declaration of [...file.getImportDeclarations(), ...file.getExportDeclarations()]) {
    const literal = declaration.getModuleSpecifier();
    if (literal) literals.push(literal);
  }
  for (const call of file.getDescendantsOfKind(SyntaxKind.CallExpression)) {
    const [argument] = call.getArguments();
    if ((MOCK_CALLS.has(call.getExpression().getText()) || call.getExpression().getKind() === SyntaxKind.ImportKeyword) && argument && Node.isStringLiteral(argument)) literals.push(argument);
  }
  for (const literal of literals) {
    const next = rewrite(literal.getLiteralValue(), filePath);
    if (next && next !== literal.getLiteralValue()) {
      literal.setLiteralValue(next);
      changed++;
    }
  }
}
await project.save();
console.log(`normalize-imports: ${changed} specifiers rewritten`);
