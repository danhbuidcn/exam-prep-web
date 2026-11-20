// Speech to text for Speaking answers. whisper.cpp server when WHISPER_URL answers; otherwise the answer
// waits ("waiting_whisper"). SPEECH_FIXTURE=1 (e2e only) returns fixed transcripts instead.
import { spreadWords, type TimedWord } from "./metrics";

export type Transcript = { text: string; words: TimedWord[] };

export interface Transcriber {
  name: string;
  transcribe(audio: Uint8Array, opts: { mimeType: string; durationMs: number; part: number; index: number }): Promise<Transcript>;
}

/** Fixed answers by part, used by e2e runs where the browser's fake microphone only plays a tone. */
export const FIXTURE_ANSWERS: Record<number, string[]> = {
  1: [
    "I am a student. Uh, I study business at a university in Hanoi. I like it because the teachers are very good and I can learn a lot of things.",
    "I like my hometown because it is quiet and the food is very good. People are friendly and I can relax there on weekends.",
    "Yes I think so because there are many cafes and the rent is cheap, but there are not many good jobs for young people.",
  ],
  2: [
    "I want to talk about Da Lat. I go there last year with my family. Uh, the weather was very cool and the scenery is beautiful. We visited a flower garden and ate local food. I like it because I can relax and forget about work.",
  ],
  3: [
    "I think people travel because they want to see new things and meet new people. It is a good experience for everyone.",
    "In the past tourism was small, whereas nowadays a lot of people travel abroad every year because flights are cheaper.",
    "On the one hand mass tourism brings money, on the other hand it can damage the environment and local culture.",
  ],
};

export const fixtureTranscriber: Transcriber = {
  name: "fixture",
  async transcribe(_audio, { durationMs, part, index }) {
    const list = FIXTURE_ANSWERS[part] ?? FIXTURE_ANSWERS[1];
    const text = list[index % list.length];
    const words = spreadWords(text, Math.max(durationMs / 1000, text.split(/\s+/).length * 0.42));
    // One clear pause in the middle, so the pause count is not always zero.
    const mid = Math.floor(words.length / 2);
    for (let i = mid; i < words.length; i++) {
      words[i] = { ...words[i], start: words[i].start + 0.8, end: words[i].end + 0.8 };
    }
    return { text, words };
  },
};

type WhisperJson = {
  text?: string;
  segments?: { text?: string; start?: number; end?: number; words?: { word: string; start: number; end: number; probability?: number }[]; tokens?: unknown }[];
  transcription?: { text: string; offsets?: { from: number; to: number } }[];
};

/** whisper.cpp `server` (POST /inference, multipart). Word timings when the server returns them, otherwise spread evenly. */
export function whisperTranscriber(url: string): Transcriber {
  return {
    name: "whisper",
    async transcribe(audio, { mimeType, durationMs }) {
      const form = new FormData();
      const ext = mimeType.includes("ogg") ? "ogg" : mimeType.includes("mp4") ? "m4a" : mimeType.includes("wav") ? "wav" : "webm";
      form.append("file", new Blob([audio as unknown as ArrayBuffer], { type: mimeType }), `answer.${ext}`);
      form.append("response_format", "verbose_json");
      form.append("temperature", "0");
      const res = await fetch(`${url.replace(/\/$/, "")}/inference`, { method: "POST", body: form, signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`whisper ${res.status}`);
      const json = (await res.json()) as WhisperJson;
      const words: TimedWord[] = [];
      for (const seg of json.segments ?? []) {
        for (const w of seg.words ?? []) if (w.word.trim()) words.push({ w: w.word.trim(), start: w.start, end: w.end, p: w.probability });
      }
      const text = (json.text ?? json.segments?.map((s) => s.text ?? "").join(" ") ?? json.transcription?.map((s) => s.text).join(" ") ?? "").replace(/\s+/g, " ").trim();
      return { text, words: words.length ? words : spreadWords(text, durationMs / 1000) };
    },
  };
}

let override: Transcriber | null | undefined;
export function setTranscriber(t: Transcriber | null | undefined) {
  override = t;
}

export function getTranscriber(): Transcriber | null {
  if (override !== undefined) return override;
  if (process.env.SPEECH_FIXTURE === "1") return fixtureTranscriber;
  if (process.env.WHISPER_URL) return whisperTranscriber(process.env.WHISPER_URL);
  return null;
}
