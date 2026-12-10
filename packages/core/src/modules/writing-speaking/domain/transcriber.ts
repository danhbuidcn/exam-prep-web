import type { TimedWord } from "./metrics";

export type Transcript = { text: string; words: TimedWord[] };

export interface Transcriber {
  name: string;
  transcribe(audio: Uint8Array, opts: { mimeType: string; durationMs: number; part: number; index: number }): Promise<Transcript>;
}
