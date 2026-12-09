import { AppError } from "@exam-prep/shared";
export const MAX_IMPORT_ROWS = 500;
export const MAX_IMPORT_BYTES = 1024 * 1024;

export interface ParsedWord {
  text: string;
  meaning: string | null;
}

function guessSeparator(line: string): string | null {
  for (const sep of ["\t", ";", ","]) if (line.includes(sep)) return sep;
  return null;
}

const stripHtml = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const unquote = (s: string) =>
  s
    .trim()
    .replace(/^"([\s\S]*)"$/, "$1")
    .replace(/""/g, '"')
    .trim();

function splitRow(line: string, sep: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    if (ch === sep && !quoted) {
      cells.push(cell);
      cell = "";
    } else cell += ch;
  }
  cells.push(cell);
  return cells;
}

export function parseWordFile(content: string): ParsedWord[] {
  if (new TextEncoder().encode(content).length > MAX_IMPORT_BYTES) throw new AppError("import_too_large");
  const lines = content
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.trim().startsWith("#"));
  if (lines.length > MAX_IMPORT_ROWS) throw new AppError("import_too_large");
  const sep = lines.length ? guessSeparator(lines[0]) : null;
  return lines
    .map((line) => {
      const [text, second = ""] = sep ? splitRow(line, sep) : [line];
      const meaning = stripHtml(unquote(second));
      return { text: stripHtml(unquote(text)), meaning: meaning || null };
    })
    .filter((row) => row.text);
}

export function parseWordList(content: string): ParsedWord[] {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  if (lines.length > MAX_IMPORT_ROWS) throw new AppError("import_too_large");
  return lines.map((line) => {
    const match = line.match(/^(.+?)\s+[-–]\s+(.+)$/);
    return match ? { text: stripHtml(match[1]), meaning: stripHtml(match[2]) } : { text: stripHtml(line), meaning: null };
  });
}
