// Speech numbers measured on our side, never by AI: speed, pauses, fillers, linkers, confidence.

export type TimedWord = { w: string; start: number; end: number; p?: number };

export type SpeechMetrics = {
  wordCount: number;
  wpm: number;
  pauses: number;
  fillers: Record<string, number>;
  linkers: Record<string, number>;
  confidence: number | null;
};

export const PAUSE_SECONDS = 0.6;
const FILLERS = ["uh", "um", "er", "ah", "erm", "uhm"];
const LINKERS = [
  "however", "because", "although", "though", "so", "but", "and", "also", "moreover", "furthermore", "therefore",
  "for example", "for instance", "on the other hand", "in addition", "as a result", "while", "whereas", "actually", "firstly", "secondly", "finally",
];

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

export function speechMetrics(words: TimedWord[]): SpeechMetrics {
  const spoken = words.filter((x) => clean(x.w));
  const tokens = spoken.map((x) => clean(x.w));
  const fillers: Record<string, number> = {};
  for (const t of tokens) if (FILLERS.includes(t)) fillers[t] = (fillers[t] ?? 0) + 1;
  const real = spoken.filter((x) => !FILLERS.includes(clean(x.w)));

  const joined = ` ${tokens.join(" ")} `;
  const linkers: Record<string, number> = {};
  for (const l of LINKERS) {
    const n = joined.split(` ${l} `).length - 1;
    if (n > 0) linkers[l] = n;
  }

  let pauses = 0;
  for (let i = 1; i < spoken.length; i++) if (spoken[i].start - spoken[i - 1].end >= PAUSE_SECONDS - 1e-9) pauses++;

  const span = spoken.length ? spoken[spoken.length - 1].end - spoken[0].start : 0;
  const wpm = span > 0 ? Math.round((real.length / span) * 60) : 0;
  const probs = spoken.map((x) => x.p).filter((p): p is number => typeof p === "number");
  const confidence = probs.length ? Math.round((probs.reduce((a, b) => a + b, 0) / probs.length) * 100) / 100 : null;
  return { wordCount: real.length, wpm, pauses, fillers, linkers, confidence };
}

/** Speaking speed zone on the 60–200 bar. */
export function speedZone(wpm: number): "slow" | "ideal" | "fast" {
  return wpm < 120 ? "slow" : wpm > 150 ? "fast" : "ideal";
}

/** Words with evenly spread timings, for a transcript that came without them. */
export function spreadWords(text: string, durationSec: number, p = 0.9): TimedWord[] {
  const list = text.split(/\s+/).filter(Boolean);
  const step = list.length ? Math.max(durationSec, 0.1) / list.length : 0;
  return list.map((w, i) => ({ w, start: Math.round(i * step * 100) / 100, end: Math.round((i + 0.8) * step * 100) / 100, p }));
}
