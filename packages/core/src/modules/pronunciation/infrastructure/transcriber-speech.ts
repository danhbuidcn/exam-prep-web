import { plainWord } from "../domain/grade";
import type { Speech } from "../domain/pronunciation-repository";

type Transcriber = {
  name: string;
  transcribe(
    audio: Uint8Array,
    options: { mimeType: string; durationMs: number; part: number; index: number },
  ): Promise<{ text: string; words: { p?: number | null }[] }>;
};

const FIXTURE = "fixture";

export const transcriberSpeech = (transcriber: Transcriber | null): Speech => ({
  async hear({ audio, mimeType, durationMs, index, expectedWord }) {
    if (transcriber?.name === FIXTURE) return { heard: plainWord(expectedWord), score: null };
    if (!transcriber || !audio.length) return null;
    try {
      const result = await transcriber.transcribe(audio, { mimeType, durationMs, part: 0, index });
      const probabilities = result.words.map((word) => word.p).filter((p): p is number => typeof p === "number");
      const score = probabilities.length ? Math.round((100 * probabilities.reduce((sum, p) => sum + p, 0)) / probabilities.length) : null;
      return { heard: result.text, score };
    } catch {
      return null;
    }
  },
});
