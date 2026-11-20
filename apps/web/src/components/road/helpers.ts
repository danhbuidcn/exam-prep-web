import type { RoadItem, RoadStep, RoadUnit } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";

export type TierCode = "pre" | "foundation" | "format" | "precision";

/** Colour class of a tier (`.u-*` in road.css): pre-IELTS blue, foundation green, format purple, precision deep purple. */
export const TIER_CLASS: Record<TierCode, string> = { pre: "u-s", foundation: "u-p", format: "u-l", precision: "u-r" };

export function stepName(locale: Locale, step: Pick<RoadStep, "type" | "no">): string {
  if (step.type === "check") return t(locale, "road.stepCheck");
  if (step.type === "review") return t(locale, "road.stepReview");
  return fill(t(locale, "road.stepName"), { n: step.no });
}

/** "Đọc · Passage 1" style title: the kind, then the picked content when there is one. */
export function itemTitle(locale: Locale, item: Pick<RoadItem, "kind" | "title">): string {
  const kind = t(locale, `road.kind.${item.kind}`);
  return item.title ? `${kind} · ${item.title}` : kind;
}

/** Name of a question type: the main types of the format units have a text, other test types read as words. */
export function questionTypeName(locale: Locale, type: string): string {
  const key = `road.qtype.${type}`;
  const text = t(locale, key);
  return text === key ? type.replace(/_/g, " ") : text;
}

const DETAIL_KINDS = new Set(["weekly_check", "diagnostic", "vocab_review", "writing_sentence", "writing_paragraph"]);

export function itemDetail(locale: Locale, item: Pick<RoadItem, "kind" | "minutes" | "questionType" | "href">): string {
  const parts = [fill(t(locale, "road.minutes"), { n: item.minutes })];
  if (item.questionType) parts.push(questionTypeName(locale, item.questionType));
  else if (DETAIL_KINDS.has(item.kind)) parts.push(t(locale, `road.detail.${item.kind}`));
  else if (item.kind === "speaking") parts.push(t(locale, item.href?.includes("parts=1&") || item.href?.endsWith("parts=1") ? "road.detail.speaking1" : "road.detail.speaking3"));
  return parts.join(" · ");
}

/** Focus of a unit (unit list, step caption): grammar (foundation), main question type (format). */
export function unitFocus(locale: Locale, unit: Pick<RoadUnit, "tier" | "grammar" | "questionType">): string {
  if (unit.questionType) return fill(t(locale, `road.qtypeSkill.${unit.questionType.skill}`), { t: questionTypeName(locale, unit.questionType.slug) });
  if (unit.grammar) return fill(t(locale, "road.focus.foundation"), { g: t(locale, `road.grammar.${unit.grammar}`).toLowerCase() });
  return t(locale, `road.focus.${unit.tier === "format" ? "precision" : unit.tier}`);
}

export const tierName = (locale: Locale, tier: TierCode) => t(locale, `road.tierName.${tier}`);
