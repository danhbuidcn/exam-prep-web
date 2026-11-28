"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookmarkIcon, ChevronDownIcon, ChevronRightIcon, HouseIcon, ListChecksIcon, MapIcon, PenLineIcon,
  SearchIcon, SparklesIcon, TargetIcon, UserIcon, Volume2Icon, type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { guideSections, sectionMatches, type GuideSection, type GuideSectionId } from "@/lib/guide-content";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ICONS: Record<GuideSectionId, LucideIcon> = {
  start: TargetIcon, today: HouseIcon, road: MapIcon, vocab: BookmarkIcon, pron: Volume2Icon,
  skills: PenLineIcon, mock: ListChecksIcon, account: UserIcon, tips: SparklesIcon,
};

function Body({ section, locale }: { section: GuideSection; locale: Locale }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px] font-medium">{section.lead}</p>
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-relaxed marker:font-semibold marker:text-primary-text">
        {section.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      {section.tip && (
        <p className="flex items-start gap-2 rounded-xl bg-primary/10 p-3 text-sm">
          <SparklesIcon className="mt-0.5 size-4 shrink-0 text-primary-text" aria-hidden />
          <span><b>{t(locale, "guideTip")}</b> {section.tip}</span>
        </p>
      )}
      {section.links.length > 0 && (
        <p className="flex flex-wrap gap-2">
          {section.links.map((link) => (
            <Button key={link.href} nativeButton={false} render={<Link href={link.href} />} variant="outline">
              {link.label}<ChevronRightIcon />
            </Button>
          ))}
        </p>
      )}
    </div>
  );
}

/** Guide: search box + contents with the selected section on ≥ md; folding list on phones (mockup `s1-guide`). */
export function GuideView({ locale, initialId }: { locale: Locale; initialId?: string }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(initialId ?? "");
  const [openId, setOpenId] = useState(initialId ?? "");
  const shown = guideSections(locale).filter((section) => sectionMatches(section, query));
  const current = shown.find((section) => section.id === selectedId) ?? shown[0];

  return (
    <div className="flex flex-col gap-4">
      <label className="relative block">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          autoComplete="off"
          className="h-11 pl-9 md:h-11"
          placeholder={t(locale, "guideSearch")}
          aria-label={t(locale, "guideSearch")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      {shown.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-1 rounded-2xl border bg-card p-8 text-center">
          <SearchIcon className="size-6 text-muted-foreground" aria-hidden />
          <b>{t(locale, "guideNotFound")}</b>
          <small className="text-muted-foreground">{t(locale, "guideNotFoundHint")}</small>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2 md:hidden">
            {shown.map((section) => {
              const Icon = ICONS[section.id];
              const open = openId === section.id;
              return (
                <section key={section.id} className="overflow-hidden rounded-2xl border bg-card">
                  <h2>
                    <button
                      type="button"
                      aria-expanded={open}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left font-medium"
                      onClick={() => setOpenId(open ? "" : section.id)}
                    >
                      <Icon className="size-5 text-primary-text" aria-hidden />
                      <span className="flex-1">{section.title}</span>
                      <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
                    </button>
                  </h2>
                  {open && <div className="border-t px-4 py-4"><Body section={section} locale={locale} /></div>}
                </section>
              );
            })}
          </div>

          <div className="grid grid-cols-[260px_1fr] items-start gap-5 max-md:hidden">
            <nav aria-label={t(locale, "guideToc")} className="flex flex-col gap-1">
              {shown.map((section) => {
                const Icon = ICONS[section.id];
                return (
                  <button
                    key={section.id}
                    type="button"
                    aria-current={section === current ? "true" : undefined}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-muted aria-[current=true]:bg-primary/10 aria-[current=true]:text-primary-text"
                    onClick={() => setSelectedId(section.id)}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                    {section.title}
                  </button>
                );
              })}
            </nav>
            {current && (
              <article className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
                <h2 className="text-xl font-semibold">{current.title}</h2>
                <Body section={current} locale={locale} />
              </article>
            )}
          </div>
        </>
      )}
    </div>
  );
}
