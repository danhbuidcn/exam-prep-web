#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { findCommentRanges } from "./lib/comments.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_ROOTS = [
  "apps/web/src",
  "apps/web/app",
  "apps/web/scripts",
  "apps/api/src",
  "packages/core/src",
  "packages/shared/src",
  "packages/i18n/src",
];
const SKIPPED_FOLDERS = new Set(["node_modules", ".next", "dist"]);
const GENERATED_FILES = new Set(["packages/shared/src/db-types.ts"]);
const BASELINE_FOLDER = join(ROOT, "tools/baselines");
const MAX_LINES = 200;
const VIETNAMESE_LETTER = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹĂÂĐÊÔƠƯ]/;
const VIETNAMESE_ALLOWED = ["packages/i18n/src/vi/"];

const isTestFile = (file) => /\.(test|spec|fixtures)\.[tj]sx?$/.test(file) || /^apps\/web\/scripts\/(e2e|shots|perf)-[^/]+\.mjs$/.test(file);

function listSourceFiles() {
  const files = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder)) {
      const path = join(folder, name);
      if (statSync(path).isDirectory()) {
        if (!SKIPPED_FOLDERS.has(name)) walk(path);
      } else if (/\.(tsx?|mjs|js)$/.test(name) && !name.endsWith(".d.ts")) {
        const file = relative(ROOT, path);
        if (!GENERATED_FILES.has(file)) files.push(file);
      }
    }
  };
  for (const root of SOURCE_ROOTS) if (existsSync(join(ROOT, root))) walk(join(ROOT, root));
  return files;
}

const RULES = {
  "file-size": {
    describe: `files over ${MAX_LINES} lines`,
    measure: (text) => {
      const lines = text.replace(/\n$/, "").split("\n").length;
      return lines > MAX_LINES ? lines : 0;
    },
  },
  vietnamese: {
    describe: "lines with Vietnamese text outside packages/i18n/src/vi",
    measure: (text, file) =>
      VIETNAMESE_ALLOWED.some((prefix) => file.startsWith(prefix)) || isTestFile(file)
        ? 0
        : text.split("\n").filter((line) => VIETNAMESE_LETTER.test(line)).length,
  },
  "missing-assets": {
    describe: "relative imports of css or other assets that point at no file",
    noBaseline: true,
    measure: (text, file) =>
      [...text.matchAll(/(?:import|vi\.mock\()\s*["']((?:\.{1,2}|@)\/[^"']+\.(?:css|svg|png|json))["']/g)].filter(
        ([, specifier]) =>
          !existsSync(specifier.startsWith("@/") ? join(ROOT, "apps/web/src", specifier.slice(2)) : join(ROOT, dirname(file), specifier)),
      ).length,
  },
  "server-code-in-shared-layers": {
    describe: 'files below pages that import @/shared/server without being a "use server" action file',
    noBaseline: true,
    measure: (text, file) =>
      /^apps\/web\/src\/(features|entities|_app|shared\/(ui|lib|config))\//.test(file) &&
      !isTestFile(file) &&
      /from ["']@\/shared\/server["']/.test(text) &&
      !/^["']use server["']/.test(text.trimStart())
        ? 1
        : 0,
  },
  comments: {
    describe: "code comments (names must explain the code)",
    measure: (text, file) => (/\.(tsx?)$/.test(file) ? findCommentRanges(text, file).length : 0),
  },
};

const baselinePath = (rule) => join(BASELINE_FOLDER, `${rule}.txt`);

function readBaseline(rule) {
  if (!existsSync(baselinePath(rule))) return new Map();
  return new Map(
    readFileSync(baselinePath(rule), "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => line.split("\t"))
      .map(([count, file]) => [file, Number(count)]),
  );
}

function measureAll() {
  const results = Object.fromEntries(Object.keys(RULES).map((rule) => [rule, new Map()]));
  for (const file of listSourceFiles()) {
    const text = readFileSync(join(ROOT, file), "utf8");
    for (const [rule, { measure }] of Object.entries(RULES)) {
      const count = measure(text, file);
      if (count > 0) results[rule].set(file, count);
    }
  }
  return results;
}

const results = measureAll();

if (process.argv.includes("--write-baseline")) {
  mkdirSync(BASELINE_FOLDER, { recursive: true });
  for (const [rule, counts] of Object.entries(results)) {
    if (RULES[rule].noBaseline) counts.clear();
    const sorted = [...counts].sort((a, b) => b[1] - a[1]);
    writeFileSync(baselinePath(rule), sorted.map(([file, count]) => `${count}\t${file}`).join("\n") + (sorted.length ? "\n" : ""));
    console.log(`${rule}: ${sorted.length} files in baseline`);
  }
  process.exit(0);
}

let failed = false;
for (const [rule, counts] of Object.entries(results)) {
  const baseline = readBaseline(rule);
  const errors = [...counts]
    .filter(([file, count]) => count > (baseline.get(file) ?? 0))
    .map(([file, count]) => `  ${file}: ${count}${baseline.has(file) ? ` (baseline ${baseline.get(file)})` : ""}`);
  if (errors.length) {
    failed = true;
    console.error(`code-checks ${rule}: ${RULES[rule].describe}, more than allowed:\n${errors.join("\n")}`);
  } else {
    console.log(`code-checks ${rule}: ok (${counts.size} legacy files left)`);
  }
}
process.exit(failed ? 1 : 0);
