const VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const NO_WORD = /^(—|–|-|Ø|\(.*\))$/;

/** The English sentence to read after a right answer: the blank filled in, else the answer itself. Vietnamese text is never read. */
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
