import ts from "typescript";

const TOOL_DIRECTIVE = /^(\/\/|\/\*)\s*(eslint-|@ts-|prettier-|istanbul |webpackChunkName|c8 |#region|#endregion)|^\/\/\/ <reference/;

export function findCommentRanges(text, fileName) {
  const kind = fileName.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, kind);
  const ranges = new Map();
  const collect = (position) => {
    const found = [...(ts.getLeadingCommentRanges(text, position) ?? []), ...(ts.getTrailingCommentRanges(text, position) ?? [])];
    for (const range of found) {
      if (!TOOL_DIRECTIVE.test(text.slice(range.pos, range.end))) ranges.set(range.pos, range.end);
    }
  };
  const visit = (node) => {
    if (node.kind === ts.SyntaxKind.JsxText) return;
    collect(node.pos);
    collect(node.end);
    const children = node.getChildren(source);
    if (children.length === 0) return;
    children.forEach(visit);
  };
  visit(source);
  collect(source.endOfFileToken.pos);
  return [...ranges].sort((a, b) => a[0] - b[0]);
}

export function stripComments(text, fileName) {
  const REMOVED = "\u0000";
  let output = text;
  for (const [start, end] of findCommentRanges(text, fileName).reverse()) {
    let from = start;
    let to = end;
    const braceOpen = output.slice(0, from).match(/\{\s*$/);
    const braceClose = output.slice(to).match(/^\s*\}/);
    if (braceOpen && braceClose && isJsxExpressionComment(output.slice(0, from))) {
      from -= braceOpen[0].length;
      to += braceClose[0].length;
    }
    if (output[from - 1] === " " && (output[to] === " " || output[to] === "}" || output[to] === ")" || output[to] === ";")) from -= 1;
    output = output.slice(0, from) + REMOVED + output.slice(to);
  }
  return output
    .split("\n")
    .filter((line) => !new RegExp(`^\\s*${REMOVED}+\\s*$`).test(line))
    .map((line) => (line.includes(REMOVED) ? line.replaceAll(REMOVED, "").replace(/[ \t]+$/, "") : line))
    .join("\n")
    .replace(/^\n+/, "");
}

function isJsxExpressionComment(before) {
  const lastLine = before.slice(before.lastIndexOf("\n") + 1);
  return /^\s*\{\s*$/.test(lastLine) || />\s*\{\s*$/.test(before.slice(-200));
}
