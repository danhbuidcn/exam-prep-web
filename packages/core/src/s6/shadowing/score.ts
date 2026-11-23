// S6 F2: shadowing score. Word by word against the sentence, aligned by the longest common subsequence.
import { dictationToken } from "../../study/answers";

export type ShadowMark = "ok" | "bad" | "miss";
/** One word of the sentence as shown (punctuation kept); `mark` is null for tokens with no letters. */
export type ShadowWord = { text: string; mark: ShadowMark | null };
export type ShadowScore = { words: ShadowWord[]; pct: number; said: string };
export type ShadowLabel = "good" | "fair" | "retry";

/** Lower case, no punctuation, digits as words ("5" = "five"). */
const tokens = (text: string) => text.split(/\s+/).map(dictationToken).filter(Boolean);

/**
 * A matched word is right; where the learner said another word instead it is wrong; the rest is missing.
 * Extra words the learner said cost nothing. pct = right words / sentence words.
 */
export function scoreShadow(sentence: string, said: string): ShadowScore {
  const shown = sentence.split(/\s+/).filter(Boolean);
  const orig = shown.map(dictationToken);
  const o = orig.filter(Boolean);
  const s = tokens(said);
  const n = o.length;
  const m = s.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = o[i] === s[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);

  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (o[i] === s[j]) pairs.push([i++, j++]);
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++;
    else j++;
  }
  pairs.push([n, m]);

  const marks: ShadowMark[] = [];
  let pi = 0;
  let pj = 0;
  for (const [i, j] of pairs) {
    const gapOrig = i - pi;
    const gapSaid = j - pj;
    for (let k = 0; k < gapOrig; k++) marks.push(k < gapSaid ? "bad" : "miss");
    if (i < n) marks.push("ok");
    pi = i + 1;
    pj = j + 1;
  }

  let next = 0;
  const words = shown.map((text, k) => ({ text, mark: orig[k] ? marks[next++] : null }));
  const right = marks.filter((x) => x === "ok").length;
  return { words, pct: n ? Math.round((right / n) * 100) : 0, said: said.trim() };
}

/** ≥ 80% good · 50–79% fair · < 50% try again. */
export const shadowLabel = (pct: number): ShadowLabel => (pct >= 80 ? "good" : pct >= 50 ? "fair" : "retry");

/** Recording stops by itself after min(30, ceil(sentence seconds × 1.5) + 1) seconds. */
export const autoStopSeconds = (sentenceSeconds: number) => Math.min(30, Math.ceil(sentenceSeconds * 1.5) + 1);

/** XP needs at least this score. */
export const SHADOW_XP_MIN = 50;
