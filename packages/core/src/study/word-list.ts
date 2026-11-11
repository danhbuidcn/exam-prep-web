// F2: parse a pasted list or an Anki / Quizlet export into { text, meaning } rows.

export const MAX_IMPORT_ROWS = 500;
export const MAX_IMPORT_BYTES = 1024 * 1024;

export class ImportTooLargeError extends Error {
  constructor() {
    super("vocab.import.tooMany");
  }
}

export interface ParsedWord {
  text: string;
  meaning: string | null;
}

/** Column separator guessed from the first data line: tab, then ";", then ",". */
function guessSeparator(line: string): string | null {
  for (const sep of ["\t", ";", ","]) if (line.includes(sep)) return sep;
  return null;
}

const stripHtml = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const unquote = (s: string) => s.trim().replace(/^"([\s\S]*)"$/, "$1").replace(/""/g, '"').trim();

/** Split one CSV line; a separator inside "double quotes" stays in the cell. */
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

/**
 * File import: columns by tab / ";" / ",", column 1 = word, column 2 = meaning.
 * Skips empty lines and lines starting with "#". Throws when more than 500 rows.
 */
export function parseWordFile(content: string): ParsedWord[] {
  if (new TextEncoder().encode(content).length > MAX_IMPORT_BYTES) throw new ImportTooLargeError();
  const lines = content.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#"));
  if (lines.length > MAX_IMPORT_ROWS) throw new ImportTooLargeError();
  const sep = lines.length ? guessSeparator(lines[0]) : null;
  return lines
    .map((line) => {
      const [text, second = ""] = sep ? splitRow(line, sep) : [line];
      const meaning = stripHtml(unquote(second));
      return { text: stripHtml(unquote(text)), meaning: meaning || null };
    })
    .filter((row) => row.text);
}

/** Pasted list: one item per line, "word" or "word - meaning". */
export function parseWordList(content: string): ParsedWord[] {
  const lines = content.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  if (lines.length > MAX_IMPORT_ROWS) throw new ImportTooLargeError();
  return lines.map((line) => {
    const match = line.match(/^(.+?)\s+[-–]\s+(.+)$/);
    return match ? { text: stripHtml(match[1]), meaning: stripHtml(match[2]) } : { text: stripHtml(line), meaning: null };
  });
}
