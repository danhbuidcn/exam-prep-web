const VIETNAMESE = /[\u0102\u0103\u00c2\u00e2\u0110\u0111\u00ca\u00ea\u00d4\u00f4\u01a0\u01a1\u01af\u01b0\u1ea0-\u1ef9]/i;
const NO_WORD = /^(—|–|-|Ø|\(.*\))$/;

export function spokenSentence(prompt: string, answer: string): string | null {
  const word = NO_WORD.test(answer.trim()) ? "" : answer.trim();
  if (/_{2,}/.test(prompt)) {
    const filled = prompt
      .replace(/_{2,}(\s*\([^)]*\))?/g, () => word)
      .replace(/\s+/g, " ")
      .trim();
    if (!VIETNAMESE.test(filled)) return filled;
  }
  return word && !VIETNAMESE.test(word) ? word : null;
}
