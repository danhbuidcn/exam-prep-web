import Link from "next/link";
import {
  AudioLinesIcon,
  BookXIcon,
  BotIcon,
  BookmarkIcon,
  ChartColumnIcon,
  ChevronRightIcon,
  FileCheckIcon,
  HeadphonesIcon,
  HouseIcon,
  InfoIcon,
  MapIcon,
  PenLineIcon,
  SparklesIcon,
  SpellCheckIcon,
  TargetIcon,
  TriangleAlertIcon,
  UserIcon,
  Volume2Icon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GUIDE_IMAGES, highlightParts, type GuideSection, type GuideSectionId, type GuideLocale } from "../model/guide-articles";
import { t } from "@exam-prep/i18n";

export const GUIDE_ICONS: Record<GuideSectionId, LucideIcon> = {
  start: TargetIcon,
  today: HouseIcon,
  road: MapIcon,
  vocab: BookmarkIcon,
  grammar: SpellCheckIcon,
  dictation: HeadphonesIcon,
  pron: Volume2Icon,
  skills: PenLineIcon,
  shadowing: AudioLinesIcon,
  mock: FileCheckIcon,
  tools: WrenchIcon,
  errorlog: BookXIcon,
  tutor: BotIcon,
  progress: ChartColumnIcon,
  account: UserIcon,
  tips: SparklesIcon,
};

export function Highlight({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightParts(text, query).map((part, index) =>
        part.match ? (
          <mark key={index} className="rounded-sm bg-primary/20 px-0.5 text-inherit underline decoration-primary-text underline-offset-2">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  );
}

const CALLOUT_STYLE = {
  tip: "border-primary/30 bg-primary/10",
  note: "border-sky-500/30 bg-sky-500/10",
  important: "border-amber-500/40 bg-amber-500/10",
} as const;
const CALLOUT_ICON = { tip: SparklesIcon, note: InfoIcon, important: TriangleAlertIcon } as const;

export function Callout({ kind, label, children }: { kind: keyof typeof CALLOUT_STYLE; label: string; children: React.ReactNode }) {
  const Icon = CALLOUT_ICON[kind];
  return (
    <p role="note" data-callout={kind} className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${CALLOUT_STYLE[kind]}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        <b>{label}</b> {children}
      </span>
    </p>
  );
}

export function GuideImage({ id, locale }: { id: GuideSectionId; locale: GuideLocale }) {
  const image = GUIDE_IMAGES[id];
  if (!image) return null;
  const alt = image.alt[locale];
  return (
    <figure className="overflow-hidden rounded-2xl border bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/guide/${id}-light.webp`} alt={alt} width={1200} height={750} loading="lazy" className="h-auto w-full dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/guide/${id}-dark.webp`} alt={alt} width={1200} height={750} loading="lazy" className="hidden h-auto w-full dark:block" />
      <figcaption className="border-t px-3 py-2 text-xs text-muted-foreground">{alt}</figcaption>
    </figure>
  );
}

export function articleHeadings(section: GuideSection, locale: GuideLocale): { id: string; label: string }[] {
  return [
    { id: "steps", label: t(locale, "guideSteps") },
    ...(section.tip || section.note || section.important ? [{ id: "notes", label: t(locale, "guideNotes") }] : []),
    ...(section.links.length ? [{ id: "open", label: t(locale, "guideOpen") }] : []),
  ];
}

export function ArticleBody({ section, locale }: { section: GuideSection; locale: GuideLocale }) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-base font-medium">{section.lead}</p>
      <GuideImage id={section.id} locale={locale} />
      <section aria-labelledby="steps" className="flex scroll-mt-20 flex-col gap-3">
        <h2 id="steps" className="text-lg font-semibold">
          {t(locale, "guideSteps")}
        </h2>
        <ol className="flex list-decimal flex-col gap-2.5 pl-5 text-[15px] leading-relaxed marker:font-semibold marker:text-primary-text">
          {section.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      {(section.tip || section.note || section.important) && (
        <section aria-labelledby="notes" className="flex scroll-mt-20 flex-col gap-2.5">
          <h2 id="notes" className="text-lg font-semibold">
            {t(locale, "guideNotes")}
          </h2>
          {section.tip && (
            <Callout kind="tip" label={t(locale, "guideTip")}>
              {section.tip}
            </Callout>
          )}
          {section.note && (
            <Callout kind="note" label={t(locale, "guideNote")}>
              {section.note}
            </Callout>
          )}
          {section.important && (
            <Callout kind="important" label={t(locale, "guideImportant")}>
              {section.important}
            </Callout>
          )}
        </section>
      )}
      {section.links.length > 0 && (
        <section aria-labelledby="open" className="flex scroll-mt-20 flex-col gap-3">
          <h2 id="open" className="text-lg font-semibold">
            {t(locale, "guideOpen")}
          </h2>
          <p className="flex flex-wrap gap-2">
            {section.links.map((link) => (
              <Button key={link.href} nativeButton={false} render={<Link href={link.href} />} variant="outline">
                {link.label}
                <ChevronRightIcon />
              </Button>
            ))}
          </p>
        </section>
      )}
    </div>
  );
}
