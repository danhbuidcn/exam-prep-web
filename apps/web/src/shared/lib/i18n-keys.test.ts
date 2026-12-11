import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isMessageKey } from "@exam-prep/i18n";
import { vi as messages } from "@exam-prep/i18n/src/vi";

const webRoot = path.resolve(__dirname, "../../..");
const namespaces = new Set(Object.keys(messages));
const keys = Object.keys(flatten(messages));

function flatten(tree: object, prefix = "", into: Record<string, true> = {}): Record<string, true> {
  for (const [key, value] of Object.entries(tree)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") into[full] = true;
    else flatten(value, full, into);
  }
  return into;
}

function sourceFiles(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const full = path.join(folder, name);
    if (statSync(full).isDirectory()) return name === "node_modules" ? [] : sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
  });
}

function keyLiterals(source: string): { text: string; dynamic: boolean }[] {
  const found: { text: string; dynamic: boolean }[] = [];
  for (const match of source.matchAll(/["'`]([a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_-]+)+)(\.?\$\{|["'`])/g)) {
    if (namespaces.has(match[1].split(".")[0])) found.push({ text: match[1], dynamic: match[2].endsWith("${") });
  }
  return found;
}

describe("i18n keys written in web code", () => {
  it("every literal key exists, and every key built from a template starts a real key", () => {
    const missing: string[] = [];
    for (const file of [...sourceFiles(path.join(webRoot, "src")), ...sourceFiles(path.join(webRoot, "app"))]) {
      for (const { text, dynamic } of keyLiterals(readFileSync(file, "utf8"))) {
        const known = dynamic ? keys.some((key) => key.startsWith(`${text}.`) || key.startsWith(text)) : isMessageKey(text);
        if (!known && !keys.some((key) => key.startsWith(`${text}.`))) missing.push(`${path.relative(webRoot, file)}: ${text}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
