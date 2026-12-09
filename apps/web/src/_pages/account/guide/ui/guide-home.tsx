"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRightIcon, SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/ui/section-card";
import { guideSections, searchGuide, type GuideSectionId } from "../model/guide-articles";
import { faqGroups } from "../model/guide-faq";
import { t, type Locale } from "@exam-prep/i18n";
import { FaqItems } from "./faq-list";
import { GUIDE_ICONS, Highlight } from "./guide-parts";

const QUICK_START: GuideSectionId[] = ["start", "today", "road", "vocab", "skills"];

export function GuideHome({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const sections = guideSections(locale);
  const searching = query.trim() !== "";
  const { sections: foundSections, questions } = searchGuide(locale, query);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <PageTitle>{t(locale, "guideHome")}</PageTitle>
        <p className="text-muted-foreground">{t(locale, "guideHomeLead")}</p>
      </div>
      <label className="relative block">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          autoComplete="off"
          className="h-14 pl-12 text-base md:h-14 md:text-base"
          placeholder={t(locale, "guideSearch")}
          aria-label={t(locale, "guideSearch")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      {searching ? (
        foundSections.length + questions.length === 0 ? (
          <div role="status" className="flex flex-col items-center gap-1 rounded-2xl border bg-card p-8 text-center">
            <SearchIcon className="size-6 text-muted-foreground" aria-hidden />
            <b>{t(locale, "guideNotFound")}</b>
            <small className="text-muted-foreground">{t(locale, "guideNotFoundHint")}</small>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {foundSections.length > 0 && (
              <section aria-labelledby="guide-found-articles" className="flex flex-col gap-2">
                <h2 id="guide-found-articles" className="text-lg font-semibold">
                  {t(locale, "guideInArticles")}
                </h2>
                <ul className="flex flex-col gap-2">
                  {foundSections.map((section) => (
                    <li key={section.id}>
                      <Link href={`/guide/${section.id}`} className="flex flex-col gap-0.5 rounded-xl border bg-card p-3 hover:bg-muted">
                        <b>
                          <Highlight text={section.title} query={query} />
                        </b>
                        <small className="text-muted-foreground">
                          <Highlight text={section.lead} query={query} />
                        </small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {questions.length > 0 && (
              <section aria-labelledby="guide-found-faq" className="flex flex-col gap-2">
                <h2 id="guide-found-faq" className="text-lg font-semibold">
                  {t(locale, "guideInFaq")}
                </h2>
                <FaqItems items={questions} query={query} open />
              </section>
            )}
          </div>
        )
      ) : (
        <>
          <section aria-labelledby="guide-quick" className="flex flex-col gap-3">
            <h2 id="guide-quick" className="text-lg font-semibold">
              {t(locale, "guideQuick")}
            </h2>
            <ol className="grid gap-2 md:grid-cols-2">
              {QUICK_START.map((id, index) => {
                const section = sections.find((s) => s.id === id)!;
                return (
                  <li key={id}>
                    <Link href={`/guide/${id}`} className="flex h-full items-start gap-3 rounded-xl border bg-card p-3 hover:bg-muted">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                        {index + 1}
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <b>{section.title}</b>
                        <small className="text-muted-foreground">{section.lead}</small>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="guide-topics" className="flex flex-col gap-3">
            <h2 id="guide-topics" className="text-lg font-semibold">
              {t(locale, "guideTopics")}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {sections
                .filter((section) => !QUICK_START.includes(section.id))
                .map((section) => {
                  const Icon = GUIDE_ICONS[section.id];
                  return (
                    <li key={section.id}>
                      <Link
                        href={`/guide/${section.id}`}
                        className="flex h-full flex-col gap-2 rounded-2xl border bg-card p-4 hover:bg-muted"
                      >
                        <span className="flex size-9 items-center justify-center rounded-[10px] bg-primary/10 text-primary-text">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <b>{section.title}</b>
                        <small className="text-muted-foreground">{section.lead}</small>
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </section>

          <section aria-labelledby="guide-faq" className="flex flex-col gap-3">
            <h2 id="guide-faq" className="text-lg font-semibold">
              {t(locale, "guideFaqShort")}
            </h2>
            <FaqItems items={faqGroups(locale).map((group) => group.items[0])} />
            <Link
              href="/guide/faq"
              className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary-text hover:underline"
            >
              {t(locale, "guideFaqAll")}
              <ChevronRightIcon className="size-4" aria-hidden />
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
