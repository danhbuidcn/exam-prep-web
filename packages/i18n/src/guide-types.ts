export type GuideLink = { label: string; href: string };
export type GuideSectionId =
  | "start"
  | "today"
  | "road"
  | "vocab"
  | "grammar"
  | "dictation"
  | "pron"
  | "skills"
  | "shadowing"
  | "mock"
  | "tools"
  | "errorlog"
  | "tutor"
  | "progress"
  | "account"
  | "tips";
export type GuideSection = {
  id: GuideSectionId;
  title: string;
  lead: string;
  steps: string[];
  tip: string;
  note?: string;
  important?: string;
  links: GuideLink[];
};
export type FaqItem = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };
export type GuideContent = {
  sections: GuideSection[];
  faq: FaqGroup[];
  imageAlts: Partial<Record<GuideSectionId, string>>;
};
