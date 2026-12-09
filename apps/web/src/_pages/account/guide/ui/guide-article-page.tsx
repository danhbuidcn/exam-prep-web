import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { getProfile } from "@/lib/api";
import { GUIDE_UPDATED, guideSections } from "../model/guide-articles";
import { t, toLocale } from "@exam-prep/i18n";
import { PageTitle } from "@/components/ui/section-card";
import { Helpful } from "./helpful-vote";
import { ArticleBody, articleHeadings } from "./guide-parts";
import { Button } from "@/components/ui/button";

export async function GuideArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, profile] = await Promise.all([params, getProfile()]);
  const locale = toLocale(profile.locale);
  const sections = guideSections(locale);
  const index = sections.findIndex((section) => section.id === slug);
  if (index < 0) notFound();
  const section = sections[index];
  const previous = sections[index - 1];
  const next = sections[index + 1];
  const updated = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(GUIDE_UPDATED),
  );
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_200px]">
      <article className="flex min-w-0 flex-col gap-5">
        <nav aria-label="breadcrumb" className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link href="/guide" className="hover:text-foreground">
            {t(locale, "userGuide")}
          </Link>
          <ChevronRightIcon className="size-3.5" aria-hidden />
          <span aria-current="page">{section.title}</span>
        </nav>
        <PageTitle>{section.title}</PageTitle>
        <ArticleBody section={section} locale={locale} />
        <Helpful slug={section.id} locale={locale} />
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>
            {t(locale, "guideUpdated")}: {updated}
          </span>
          <span className="flex items-center gap-2">
            {t(locale, "guideMoreHelp")}
            <Button nativeButton={false} render={<Link href="/ielts/tutor" />} variant="outline">
              {t(locale, "guideAskTutor")}
            </Button>
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {previous ? (
            <Link href={`/guide/${previous.id}`} rel="prev" className="flex flex-col gap-0.5 rounded-xl border bg-card p-3 hover:bg-muted">
              <small className="flex items-center gap-1 text-muted-foreground">
                <ChevronLeftIcon className="size-3.5" aria-hidden />
                {t(locale, "guidePrev")}
              </small>
              <b>{previous.title}</b>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/guide/${next.id}`}
              rel="next"
              className="flex flex-col gap-0.5 rounded-xl border bg-card p-3 text-right hover:bg-muted"
            >
              <small className="flex items-center justify-end gap-1 text-muted-foreground">
                {t(locale, "guideNext")}
                <ChevronRightIcon className="size-3.5" aria-hidden />
              </small>
              <b>{next.title}</b>
            </Link>
          )}
        </div>
      </article>
      <nav aria-label={t(locale, "guideOnPage")} className="sticky top-20 hidden self-start xl:block">
        <p className="pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t(locale, "guideOnPage")}</p>
        <ul className="flex flex-col gap-1 border-l text-sm">
          {articleHeadings(section, locale).map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                className="-ml-px block border-l border-transparent px-3 py-1 text-muted-foreground hover:border-primary hover:text-foreground"
              >
                {heading.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
