import Link from "next/link";
import { getLocale, getOr404 } from "@/shared/server";
import { EntryCard } from "@/features/vocabulary";
import type { WordPage } from "@/features/vocabulary";
import { SaveButton } from "@/features/vocabulary";
import { fill } from "@/shared/lib";
import { t } from "@exam-prep/i18n";

export async function WordEntryPage({ params }: { params: Promise<{ lemma: string }> }) {
  const { lemma } = await params;
  const [locale, page] = await Promise.all([getLocale(), getOr404<WordPage>(`/ielts/vocab/entries/${lemma}`)]);
  const tr = (key: string) => t(locale, key);
  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/ielts/vocab?tab=lib"
        className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-primary-text hover:underline"
      >
        ‹ {tr("vocab.tab.library")}
      </Link>
      {page.entries.map((entry) => (
        <section key={entry.id} className="flex flex-col gap-3 rounded-[20px] border bg-card p-4 sm:p-6">
          <div className="flex items-start gap-2">
            <EntryCard word={entry} locale={locale} className="min-w-0 flex-1" />
            <SaveButton kind="word" contentRef={entry.id} text={entry.lemma} userWordId={entry.userWordId} locale={locale} />
          </div>
        </section>
      ))}
      {page.group && (
        <p className="flex flex-wrap items-center gap-3 rounded-2xl bg-secondary px-4 py-3">
          <span>{fill(tr("wordGroups.e.belongs"), { title: locale === "vi" ? page.group.titleVi : page.group.titleEn })}</span>
          <Link
            href={`/ielts/vocab/group/${page.group.slug}`}
            className="inline-flex h-10 max-md:h-11 items-center rounded-2xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/85"
          >
            {tr("wordGroups.e.learnGroup")}
          </Link>
        </p>
      )}
    </div>
  );
}
