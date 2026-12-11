import Link from "next/link";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { RootDetail } from "@/features/vocabulary";
import { ColoredWord, type Part } from "@/features/vocabulary";
import { Chip } from "@/features/vocabulary";

export function RootOverview({ root, locale }: { root: RootDetail; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <div className="flex flex-col gap-5">
      <Link href="/ielts/vocab" className="inline-flex min-h-11 w-fit items-center text-sm font-medium text-primary-text hover:underline">
        ‹ {tr("wordGroups.r.back")}
      </Link>

      <section className="flex flex-col items-center gap-2 rounded-[20px] border bg-card px-4 py-8 text-center" data-testid="root-hero">
        <p className="text-5xl font-bold text-warning">
          {root.form}
          {root.alt && <span className="ml-3 text-3xl text-warning/70">{root.alt}</span>}
        </p>
        <p className="text-lg font-medium">{root.meaningVi}</p>
        <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{tr("wordGroups.r.legend")}:</span>
          <span>
            <b className="text-warning">■</b> {tr("wordGroups.d.legendRoot")}
          </span>
          <span>
            <b className="text-skill-l">■</b> {tr("wordGroups.d.legendAffix")}
          </span>
        </p>
        {root.forms.length > 1 && (
          <p className="text-xs text-muted-foreground">{fill(tr("wordGroups.r.changes"), { forms: root.forms.join(" · ") })}</p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{fill(tr("wordGroups.r.table"), { n: root.words.length })}</h2>
        <ul className="grid gap-2 sm:grid-cols-2" data-testid="root-table">
          {root.words.map((w) => (
            <li key={w.id} className="min-w-0">
              {w.hasEntry ? (
                <Link
                  href={`/ielts/vocab/word/${encodeURIComponent(w.lemma)}`}
                  className="flex min-h-12 items-center gap-3 rounded-2xl border bg-card px-3.5 py-2 hover:bg-muted"
                >
                  <ColoredWord lemma={w.lemma} parts={w.parts as Part[]} className="text-[17px]" />
                  <span className="text-xs text-muted-foreground">{w.pos}</span>
                  <span className="ml-auto min-w-0 text-right text-sm text-muted-foreground">{w.meaningVi}</span>
                </Link>
              ) : (
                <div className="flex min-h-12 items-center gap-3 rounded-2xl border border-dashed px-3.5 py-2 text-muted-foreground">
                  <span className="text-[17px]">{w.lemma}</span>
                  <span className="text-xs">{w.pos}</span>
                  <span className="ml-auto text-xs">{tr("wordGroups.r.noEntry")}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {!!root.groups.length && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{tr("wordGroups.r.groups")}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {root.groups.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/ielts/vocab/group/${g.slug}`}
                  className={cn(
                    "flex min-h-14 flex-col gap-0.5 rounded-2xl border bg-card px-4 py-3 hover:bg-muted",
                    g.status === "next" && "border-primary",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <b>{locale === "vi" ? g.titleVi : g.titleEn}</b>
                    {g.done && <Chip tone="success">{tr("wordGroups.done")}</Chip>}
                    {g.status === "next" && <Chip>{tr("wordGroups.next")}</Chip>}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {fill(tr("wordGroups.words"), { n: g.wordCount })}
                    {g.part ? ` · ${g.part}` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!root.affixes.length && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{tr("wordGroups.r.affixes")}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {root.affixes.map((a) => (
              <li key={a.text} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2 text-sm">
                <b className="text-skill-l">{a.text}</b>
                <span className="text-muted-foreground">{a.gloss_vi}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-1 rounded-2xl bg-secondary px-4 py-3 text-sm">
        <b>{tr("wordGroups.r.origin")}</b>
        <p>{root.originNoteVi}</p>
      </section>
    </div>
  );
}
