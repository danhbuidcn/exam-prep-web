import { SPEAKING_SAMPLES } from "./data/speaking";
import { WRITING_SAMPLES } from "./data/writing";
import type { Sample, SpeakingPart, SpeakingSample, WritingSample, WritingType } from "./types";

export const ALL_SAMPLES: readonly Sample[] = [...WRITING_SAMPLES, ...SPEAKING_SAMPLES];

export const getSample = (slug: string): Sample | undefined => ALL_SAMPLES.find((s) => s.slug === slug);

export function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export const sampleWordCount = (s: WritingSample): number => countWords(s.paragraphs.join(" "));

/** Lowercase without accents, so "ke hoach" finds "kế hoạch". */
export function fold(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

export type SampleFilter = { type?: WritingType; part?: SpeakingPart; q?: string };

export function listSamples(kind: "writing", filter?: SampleFilter): WritingSample[];
export function listSamples(kind: "speaking", filter?: SampleFilter): SpeakingSample[];
export function listSamples(kind: "writing" | "speaking", { type, part, q }: SampleFilter = {}): Sample[] {
  const key = fold(q?.trim() ?? "");
  return ALL_SAMPLES.filter((s) => {
    if (s.kind !== kind) return false;
    if (type && s.kind === "writing" && s.type !== type) return false;
    if (part && s.kind === "speaking" && s.part !== part) return false;
    return key === "" || fold(`${s.title} ${s.keywords.join(" ")}`).includes(key);
  });
}

export const countSamples = (kind: "writing" | "speaking"): number => ALL_SAMPLES.filter((s) => s.kind === kind).length;
