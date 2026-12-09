import { Fragment } from "react";
import { cn } from "@/shared/lib";

type Block =
  | { kind: "h3"; text: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "p"; text: string };

export type MdSection = { title: string | null; blocks: Block[] };

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
const isDivider = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

export function parseLesson(md: string): MdSection[] {
  const sections: MdSection[] = [{ title: null, blocks: [] }];
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const blocks = sections[sections.length - 1].blocks;
    if (!line.trim()) continue;
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      if (h[1].length <= 2) sections.push({ title: h[2].trim(), blocks: [] });
      else blocks.push({ kind: "h3", text: h[2].trim() });
      continue;
    }
    if (line.trim().startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        if (!isDivider(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      i--;
      const [head, ...rest] = rows;
      blocks.push({ kind: "table", head: head ?? [], rows: rest });
      continue;
    }
    const li = /^\s*(?:([-*])|(\d+)[.)])\s+(.*)$/.exec(line);
    if (li && !/^\*[^*\s]/.test(line.trim())) {
      const ordered = Boolean(li[2]);
      const items: string[] = [];
      while (i < lines.length) {
        const m = /^\s*(?:([-*])|(\d+)[.)])\s+(.*)$/.exec(lines[i]);
        if (!m || Boolean(m[2]) !== ordered) break;
        items.push(m[3]);
        i++;
      }
      i--;
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    blocks.push({ kind: "p", text: line.trim() });
  }
  return sections.filter((s) => s.title || s.blocks.length);
}

export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
          return (
            <strong key={i} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        if (part.startsWith("`") && part.endsWith("`"))
          return (
            <code key={i} className="rounded bg-muted px-1 text-[0.95em]">
              {part.slice(1, -1)}
            </code>
          );
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

function Line({ text }: { text: string }) {
  const m = /^(.*?)✗\s*(.*?)\s*→\s*✓\s*(.*)$/.exec(text);
  if (!m) return <Inline text={text} />;
  return (
    <>
      <Inline text={m[1]} />
      <span className="text-destructive">
        ✗ <s>{m[2]}</s>
      </span>
      {" → "}
      <span className="font-medium text-success">✓ {m[3]}</span>
    </>
  );
}

export function MdBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-3 text-[15px] leading-7">
      {blocks.map((b, i) => {
        if (b.kind === "h3")
          return (
            <h3 key={i} className="pt-1 font-semibold">
              {b.text}
            </h3>
          );
        if (b.kind === "table")
          return (
            <div key={i} className="max-w-full overflow-x-auto">
              <table className="w-full max-w-xl border-collapse text-sm">
                {b.head.length > 0 && (
                  <thead>
                    <tr>
                      {b.head.map((c, j) => (
                        <th key={j} className="border bg-secondary px-3 py-2 text-left font-semibold">
                          <Inline text={c} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {b.rows.map((r, j) => (
                    <tr key={j}>
                      {r.map((c, k) => (
                        <td key={k} className="border px-3 py-2 align-top">
                          <Inline text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        if (b.kind === "list") {
          const List = b.ordered ? "ol" : "ul";
          return (
            <List key={i} className={cn("space-y-1 pl-5", b.ordered ? "list-decimal" : "list-disc")}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <Line text={it} />
                </li>
              ))}
            </List>
          );
        }
        const example = /^\*[^*]/.test(b.text);
        const dont = b.text.includes("✗");
        return (
          <p
            key={i}
            className={cn(
              example && "border-l-2 border-primary/50 pl-3 text-muted-foreground",
              dont && "rounded-lg bg-destructive/5 px-3 py-1.5",
            )}
          >
            <Line text={b.text} />
          </p>
        );
      })}
    </div>
  );
}
