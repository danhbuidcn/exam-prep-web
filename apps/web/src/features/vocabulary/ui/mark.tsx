import { cn } from "@/shared/lib";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function splitAtForm(text: string, forms: string[]): [string, string, string] | null {
  for (const f of [...forms].sort((a, b) => b.length - a.length)) {
    const m = new RegExp(`(?<![A-Za-z])${escapeRe(f).replace(/ /g, "[\\s-]+")}(?![A-Za-z])`, "i").exec(text);
    if (m) return [text.slice(0, m.index), m[0], text.slice(m.index + m[0].length)];
  }
  return null;
}

export function KeywordText({ text, forms, className }: { text: string; forms: string[]; className?: string }) {
  const hit = splitAtForm(text, forms);
  if (!hit) return <span className={className}>{text}</span>;
  return (
    <span className={className}>
      {hit[0]}
      <b className="font-bold text-destructive">{hit[1]}</b>
      {hit[2]}
    </span>
  );
}

export type Part = { text: string; kind: "root" | "affix"; gloss_vi: string };

export function partsSpell(lemma: string, parts: Part[] | undefined): parts is Part[] {
  if (!parts?.length) return false;
  const joined = parts
    .map((p) => p.text)
    .join("")
    .toLowerCase();
  const word = lemma.toLowerCase();
  return joined === word || `${joined}e` === word;
}

export function ColoredWord({ lemma, parts, className }: { lemma: string; parts?: Part[]; className?: string }) {
  if (!partsSpell(lemma, parts)) return <span className={className}>{lemma}</span>;
  return (
    <span className={className}>
      {parts.map((p, i) => (
        <span key={i} className={cn(p.kind === "root" ? "font-bold text-warning" : "text-skill-l")}>
          {p.text}
        </span>
      ))}
      {parts
        .map((p) => p.text)
        .join("")
        .toLowerCase() !== lemma.toLowerCase() && <span>{lemma.slice(-1)}</span>}
    </span>
  );
}
