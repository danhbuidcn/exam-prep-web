// Splits a grammar lesson (the "## A. …" text) into small cards: 1 idea per card, a tap question after each idea, a 3-point recap.
// Pure data, no UI words: the screen adds its own labels. The same lesson text feeds the full page and the cards.
export type Card =
  | { kind: "intro"; title: string; goal: string; cards: number; minutes: number }
  | { kind: "teach"; title: string; say: string; example: string | null; head: string[]; rows: string[][] }
  | { kind: "mistake"; title: string; wrong: string; right: string; why: string }
  | { kind: "check"; options: string[]; answer: number; why: string }
  | { kind: "tip"; text: string }
  | { kind: "recap"; points: string[] }
  | { kind: "explain" };

export type CardLesson = { name: string; focus: string; content: string };

/** Minutes a learner needs per card (reading + the tap). A lesson stays at or under 10. */
const MINUTES: Record<Card["kind"], number> = { intro: 0, teach: 1.25, mistake: 0.75, check: 0.5, tip: 0.5, recap: 0.5, explain: 1 };
export const MAX_LESSON_CARD_MINUTES = 10;
export const cardMinutes = (cards: Card[]) => Math.ceil(cards.reduce((n, c) => n + MINUTES[c.kind], 0));

const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isDivider = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
const strip = (s: string) => s.replace(/\*\*|`/g, "").trim();
/** First sentence(s) up to ~160 characters, so a card reads in a few seconds. */
const shorten = (s: string) => {
  const parts = s.split(/(?<=[.!?])\s+/);
  let out = parts[0];
  for (const p of parts.slice(1)) if ((out + " " + p).length <= 160) out += " " + p;
  return out;
};

/** The wrong/right pair of a section, first as written, then swapped so the right one is not always first. */
function checkOf(wrong: string, right: string, why: string, index: number): Card {
  const rightFirst = index % 2 === 0;
  return { kind: "check", options: rightFirst ? [right, wrong] : [wrong, right], answer: rightFirst ? 0 : 1, why };
}

export function buildGrammarCards(lesson: CardLesson): Card[] {
  const sections = lesson.content.replace(/\r\n/g, "\n").split(/^## /m).slice(1);
  const cards: Card[] = [];
  const whys: string[] = [];
  let tip: string | null = null;
  sections.forEach((section, index) => {
    const lines = section.split("\n");
    const title = strip(lines[0]).replace(/^[A-Z]\.\s*/, "");
    const lead: string[] = [];
    let example: string | null = null;
    let wrong = "";
    let right = "";
    let why = "";
    const table: string[][] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      if (line.startsWith("|")) {
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          if (!isDivider(lines[i])) table.push(cells(lines[i]));
          i++;
        }
        i--;
        continue;
      }
      const pair = /^\*\*(?:Không nói|Don't say):\*\*\s*✗\s*(.+?)\s*→\s*✓\s*(.+)$/.exec(line);
      if (pair) { wrong = strip(pair[1]); right = strip(pair[2].split(/\s+\/\s+✗/)[0]); continue; }
      const reason = /^\*\*(?:Vì sao|Why):\*\*\s*(.+)$/.exec(line);
      if (reason) { why = strip(reason[1]); continue; }
      const bandTip = /^\*\*(?:Mẹo lấy band|Band tip):\*\*\s*(.+)$/.exec(line);
      if (bandTip) { tip = strip(bandTip[1]); continue; }
      const sample = /^[^:*]+:\s*\*([^*].*)\*$/.exec(line);
      if (sample) { example = strip(sample[1]); continue; }
      lead.push(line);
    }
    const [head = [], ...rows] = table;
    cards.push({ kind: "teach", title, say: shorten(strip(lead.join(" "))), example, head, rows });
    if (wrong && right) {
      cards.push({ kind: "mistake", title, wrong, right, why });
      cards.push(checkOf(wrong, right, why, index));
    }
    if (why) whys.push(why);
  });
  if (tip) cards.push({ kind: "tip", text: tip });
  const points = [...whys, ...(tip ? [tip] : []), lesson.focus].filter(Boolean).slice(0, 3);
  cards.push({ kind: "recap", points }, { kind: "explain" });
  return [{ kind: "intro", title: lesson.name, goal: lesson.focus, cards: cards.length + 1, minutes: cardMinutes(cards) }, ...cards];
}
