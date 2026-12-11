import type { PronAnswer, PronItem, PronLearnerItem } from "@exam-prep/core";
import { plainWord } from "@exam-prep/core/src/modules/pronunciation/domain/grade";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

export type Draft = { sel: string | number | null; multi: number[]; place: (string | null)[]; pick: number | null; typed: string };
export const blankDraft = (item: PronLearnerItem): Draft => ({
  sel: null,
  multi: [],
  place: (item.words ?? []).map(() => null),
  pick: null,
  typed: "",
});

export type Checked = {
  correct: boolean;
  counted: boolean;
  item: PronItem;
  audioUrl: string | null;
  skipped?: boolean;
  heard?: string | null;
  score?: number | null;
};

export function isReady(item: PronLearnerItem, draft: Draft): boolean {
  if (item.type === "group") return draft.multi.length > 0;
  if (item.type === "sort") return draft.place.every((p) => p != null);
  if (item.type === "say") return false;
  if (item.typed) return draft.typed.trim().length > 0;
  return draft.sel != null;
}

export function answerOf(item: PronLearnerItem, draft: Draft): PronAnswer {
  if (item.type === "group") return draft.multi;
  if (item.type === "sort") return draft.place.map((p) => p ?? "");
  if (item.typed) return draft.typed.trim();
  return draft.sel as string | number;
}

export const slash = (ipa: string) => (ipa.startsWith("/") ? ipa : `/${ipa}/`);

export function answerText(locale: Locale, item: PronItem, draft?: Draft): string {
  switch (item.type) {
    case "count":
      return fill(t(locale, "pronunciation.ansCount"), { n: String(item.answer), ipa: item.ipa ?? "" });
    case "group": {
      const part = item.parts?.[item.target ?? 0];
      return part ? `${part[0].split("").join("·")} = ${part[1]}` : "";
    }
    case "silent":
      return fill(t(locale, "pronunciation.ansSilent"), {
        l: (item.silent ?? []).map((i) => item.word?.[i] ?? "").join(", "),
        ipa: item.ipa ?? "",
      });
    case "sort":
      return (item.words ?? [])
        .filter(([, bin], i) => !draft || draft.place[i] !== bin)
        .map(([word, bin]) => `${word} → ${slash(bin)}`)
        .join(" · ");
    case "stress":
      return `${(item.syllables ?? []).map((s, i) => (i === item.answer ? s.toUpperCase() : s)).join("·")} ${item.ipa ?? ""}`;
    case "pair": {
      const option = (item.options ?? []).find((o) => Array.isArray(o) && o[0] === item.answer) as [string, string] | undefined;
      return option ? `${option[0]} ${option[1]}` : String(item.answer);
    }
    case "context":
      return `${item.sentence?.[1] ?? ""} ${item.answer}`;
    case "ipa-word":
      return item.typed ? String(item.answer) : `${item.answer} ${item.ipa ?? ""}`;
    case "say":
      return `${plainWord(item.word ?? "")} ${item.ipa ?? ""}`;
    default:
      return String(item.answer ?? "");
  }
}

export function promptOf(locale: Locale, item: PronLearnerItem): string {
  switch (item.type) {
    case "group":
      return fill(t(locale, "pronunciation.prompt.group"), { s: item.sound ?? "" });
    case "hear-ipa":
    case "sort":
      return item.prompt ?? "";
    case "ipa-word":
      return t(locale, item.typed ? "pronunciation.prompt.ipaWordTyped" : "pronunciation.prompt.ipaWord");
    case "word-ipa":
      return t(locale, "pronunciation.prompt.wordIpa");
    case "weak":
      return t(locale, item.count ? "pronunciation.prompt.weakCount" : "pronunciation.prompt.weak");
    default:
      return t(locale, `pronunciation.prompt.${item.type}`);
  }
}
