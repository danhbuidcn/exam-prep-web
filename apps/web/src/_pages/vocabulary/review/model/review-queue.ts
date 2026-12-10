export type Rating = "again" | "hard" | "good" | "easy";
export type ReviewFeedback = { ok: boolean; hint?: boolean; nextDays?: number; msg?: string; later?: boolean; comesBack?: boolean };

export const RATINGS: Rating[] = ["again", "hard", "good", "easy"];

export function advanceQueue<T extends { key: string }>(queue: T[], correct: boolean, requeued: Set<string>): T[] {
  const [head, ...rest] = queue;
  if (!head) return [];
  if (!correct && !requeued.has(head.key)) {
    requeued.add(head.key);
    return [...rest, head];
  }
  return rest;
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[\s.!?,;:]+$/, "");
}

export const typedOk = (given: string, word: string, variants: string[]) =>
  [word, ...variants].some((w) => normalize(w) === normalize(given));

export const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
