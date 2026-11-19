import type { RoadItem, RoadStep } from "@exam-prep/core";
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

export function itemDetail(locale: Locale, item: Pick<RoadItem, "kind" | "minutes" | "questionType">): string {
  const parts = [fill(t(locale, "road.minutes"), { n: item.minutes })];
  if (item.questionType) parts.push(item.questionType.replace(/_/g, " "));
  else if (item.kind === "weekly_check" || item.kind === "diagnostic" || item.kind === "vocab_review") parts.push(t(locale, `road.detail.${item.kind}`));
  return parts.join(" · ");
}

export const tierName = (locale: Locale, tier: TierCode) => t(locale, `road.tierName.${tier}`);
