import { guideContent, type GuideSection, type GuideSectionId } from "@exam-prep/i18n";
import { faqGroups } from "./guide-faq";

export type { GuideLink, GuideSection, GuideSectionId } from "@exam-prep/i18n";

export type GuideLocale = "vi" | "en";

export const GUIDE_UPDATED = "2026-12-03";

const ORDER: GuideSectionId[] = [
  "start",
  "today",
  "road",
  "vocab",
  "grammar",
  "dictation",
  "pron",
  "skills",
  "shadowing",
  "mock",
  "tools",
  "errorlog",
  "tutor",
  "progress",
  "account",
  "tips",
];

export function guideImageAlt(id: GuideSectionId, locale: GuideLocale): string | undefined {
  return guideContent(locale).imageAlts[id];
}

export const ILLUSTRATED_SECTIONS = Object.keys(guideContent("vi").imageAlts) as GuideSectionId[];

export function guideSections(locale: GuideLocale): GuideSection[] {
  const all = guideContent(locale).sections;
  return ORDER.map((id) => all.find((section) => section.id === id)!);
}

export function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
}

function sectionText(section: GuideSection): string {
  return [section.title, section.lead, ...section.steps, section.tip, section.note ?? "", section.important ?? ""].join(" ");
}

export function sectionMatches(section: GuideSection, query: string): boolean {
  const needle = foldText(query.trim());
  return !needle || foldText(sectionText(section)).includes(needle);
}

export function searchGuide(locale: GuideLocale, query: string) {
  const needle = foldText(query.trim());
  const sections = guideSections(locale).filter((section) => sectionMatches(section, query));
  const questions = faqGroups(locale).flatMap((group) =>
    group.items.filter((item) => !needle || foldText(`${item.q} ${item.a}`).includes(needle)),
  );
  return { sections, questions };
}

export function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const needle = foldText(query.trim());
  if (!needle) return [{ text, match: false }];
  const folded = Array.from(text, (char) => foldText(char) || char).join("");
  const parts: { text: string; match: boolean }[] = [];
  let from = 0;
  for (let at = folded.indexOf(needle); at >= 0; at = folded.indexOf(needle, from)) {
    if (at > from) parts.push({ text: text.slice(from, at), match: false });
    parts.push({ text: text.slice(at, at + needle.length), match: true });
    from = at + needle.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), match: false });
  return parts;
}
