#!/usr/bin/env node
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { Node, Project } from "ts-morph";

const WEB_ROOT = resolve(dirname(new URL(import.meta.url).pathname), "../../apps/web");
const dirs = process.argv.slice(2).map((dir) => resolve(WEB_ROOT, dir));
const project = new Project({ tsConfigFilePath: resolve(WEB_ROOT, "tsconfig.json") });

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) && name !== "index.ts" ? [path] : [];
  });

const isTypeOnly = (declarations) =>
  declarations.every((declaration) => Node.isTypeAliasDeclaration(declaration) || Node.isInterfaceDeclaration(declaration));

for (const dir of dirs) {
  const seen = new Map();
  const lines = [];
  for (const path of walk(dir).sort()) {
    const file = project.getSourceFile(path);
    if (!file) throw new Error(`not in project: ${path}`);
    const values = [];
    const types = [];
    for (const [name, declarations] of file.getExportedDeclarations()) {
      if (name === "default") continue;
      if (seen.has(name)) throw new Error(`${name} exported by ${seen.get(name)} and ${relative(dir, path)}`);
      seen.set(name, relative(dir, path));
      (isTypeOnly(declarations) ? types : values).push(name);
    }
    const specifier = `./${relative(dir, path).replace(/\.tsx?$/, "")}`;
    const names = [...values.sort(), ...types.sort().map((name) => `type ${name}`)];
    if (names.length) lines.push(`export { ${names.join(", ")} } from "${specifier}";`);
  }
  writeFileSync(join(dir, "index.ts"), `${lines.join("\n")}\n`);
  console.log(`${relative(WEB_ROOT, dir)}/index.ts: ${seen.size} exports`);
}
