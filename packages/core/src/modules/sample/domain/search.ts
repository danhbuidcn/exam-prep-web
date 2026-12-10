import { sampleNotes, type Locale, type SampleNotes } from "@exam-prep/i18n";
import { listOf, type ListSpec } from "@exam-prep/shared";
import { SPEAKING_SAMPLES } from "./data/speaking";
import { WRITING_SAMPLES } from "./data/writing";
import type { Sample, SpeakingPart, SpeakingSample, SpeakingSampleBase, WritingSample, WritingSampleBase, WritingType } from "./types";

const BASE_SAMPLES: readonly (WritingSampleBase | SpeakingSampleBase)[] = [...WRITING_SAMPLES, ...SPEAKING_SAMPLES];

function withNotes(base: WritingSampleBase | SpeakingSampleBase, notes: SampleNotes): Sample {
  const common = {
    keywords: notes.keywords,
    faq: notes.faq,
    analysis: base.analysis.map((item, index) => ({ ...item, note: notes.analysis[index] ?? "" })),
    phrases: base.phrases.map((item, index) => ({ ...item, meaning: notes.phrases[index] ?? "" })),
  };
  if (base.kind === "writing") return { ...base, ...common };
  return { ...base, ...common, items: base.items.map((item, index) => ({ ...item, strategy: notes.strategies?.[index] ?? "" })) };
}

const localized = new Map<Locale, readonly Sample[]>();

export function samplesIn(locale: Locale = "vi"): readonly Sample[] {
  const cached = localized.get(locale);
  if (cached) return cached;
  const notes = sampleNotes(locale);
  const samples = BASE_SAMPLES.map((base) => withNotes(base, notes[base.slug]));
  localized.set(locale, samples);
  return samples;
}

export const getSample = (slug: string, locale: Locale = "vi"): Sample | undefined => samplesIn(locale).find((s) => s.slug === slug);

export function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export const sampleWordCount = (s: WritingSample): number => countWords(s.paragraphs.join(" "));

export function fold(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

export type SampleFilter = { type?: WritingType; part?: SpeakingPart; q?: string; locale?: Locale };

export function listSamples(kind: "writing", filter?: SampleFilter): WritingSample[];
export function listSamples(kind: "speaking", filter?: SampleFilter): SpeakingSample[];
export function listSamples(kind: "writing" | "speaking", { type, part, q, locale }: SampleFilter = {}): Sample[] {
  const key = fold(q?.trim() ?? "");
  return samplesIn(locale).filter((s) => {
    if (s.kind !== kind) return false;
    if (type && s.kind === "writing" && s.type !== type) return false;
    if (part && s.kind === "speaking" && s.part !== part) return false;
    return key === "" || fold(`${s.title} ${s.keywords.join(" ")}`).includes(key);
  });
}

export const countSamples = (kind: "writing" | "speaking"): number => BASE_SAMPLES.filter((s) => s.kind === kind).length;

export const SAMPLE_LIST: ListSpec<Sample> = {
  mode: "page",
  size: 12,
  text: (s) => `${s.title} ${s.keywords.join(" ")}`,
  filters: { type: (s) => (s.kind === "writing" ? s.type : null), part: (s) => (s.kind === "speaking" ? String(s.part) : null) },
};

export const samplePage = (kind: "writing" | "speaking", raw: Record<string, string | undefined>, locale: Locale = "vi") =>
  listOf(listSamples(kind as "writing", { locale }), raw, SAMPLE_LIST);
