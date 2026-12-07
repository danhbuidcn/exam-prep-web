// Small Markdown subset for tutor answers: paragraphs, "> quotes", "-"/"*" and "1." lists, "#" headings; inline **bold**, *italic*, `code`.

export type Inline = { kind: "text" | "bold" | "italic" | "code"; text: string };
export type Block =
  | { kind: "p"; inline: Inline[] }
  | { kind: "quote"; inline: Inline[] }
  | { kind: "heading"; inline: Inline[] }
  | { kind: "ul"; items: Inline[][] }
  | { kind: "ol"; items: Inline[][] };

const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\*(?!\s)(.+?)\*|(?<![\w])_(.+?)_(?![\w])/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > at) out.push({ kind: "text", text: text.slice(at, m.index) });
    if (m[1] !== undefined) out.push({ kind: "bold", text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: "code", text: m[2] });
    else out.push({ kind: "italic", text: m[3] ?? m[4] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ kind: "text", text: text.slice(at) });
  return out;
}

const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBER = /^\s*\d+[.)]\s+(.*)$/;
const QUOTE = /^\s*>\s?(.*)$/;
const HEADING = /^\s*#{1,6}\s+(.*)$/;

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "p", inline: parseInline(paragraph.join("\n")) });
    paragraph = [];
  };
  for (const line of source.replace(/\r\n?/g, "\n").split("\n")) {
    const bullet = BULLET.exec(line);
    const number = NUMBER.exec(line);
    const quote = QUOTE.exec(line);
    const heading = HEADING.exec(line);
    const last = blocks[blocks.length - 1];
    if (line.trim() === "") flush();
    else if (heading) {
      flush();
      blocks.push({ kind: "heading", inline: parseInline(heading[1]) });
    } else if (bullet || number) {
      flush();
      const kind = bullet ? "ul" : "ol";
      const item = parseInline((bullet ?? number)![1]);
      if (last?.kind === kind) last.items.push(item);
      else blocks.push(kind === "ul" ? { kind, items: [item] } : { kind, items: [item] });
    } else if (quote) {
      flush();
      if (last?.kind === "quote") last.inline.push({ kind: "text", text: "\n" }, ...parseInline(quote[1]));
      else blocks.push({ kind: "quote", inline: parseInline(quote[1]) });
    } else paragraph.push(line);
  }
  flush();
  return blocks;
}
