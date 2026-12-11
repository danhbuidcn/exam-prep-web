import Link from "next/link";
import { cn } from "@/shared/lib";
import type { GroupWord } from "../model/group-types";

export const label = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";

export function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-1.5", className)}>
      <h4 className={label}>{title}</h4>
      {children}
    </section>
  );
}

export function EntryRelated({ entry: e, tr }: { entry: GroupWord["entry"]; tr: (key: string) => string }) {
  return (
    <>
      {!!e.family?.length && (
        <Section title={tr("wordGroups.e.family")}>
          <p className="flex flex-wrap gap-1.5">
            {e.family.map((f) => (
              <Link
                key={`${f.word}:${f.pos}`}
                href={`/ielts/vocab/word/${encodeURIComponent(f.word)}`}
                className="rounded-full border px-2.5 py-0.5 text-sm hover:bg-muted"
              >
                {f.word} <span className="text-xs text-muted-foreground">{f.pos}</span>
              </Link>
            ))}
          </p>
        </Section>
      )}

      {!!e.collocations?.length && (
        <Section title={tr("wordGroups.e.colloc")}>
          <p className="flex flex-wrap gap-1.5">
            {e.collocations.map((c) => (
              <span key={c} className="rounded-full bg-muted px-2.5 py-0.5 text-sm">
                {c}
              </span>
            ))}
          </p>
        </Section>
      )}

      {!!e.synonyms?.length && (
        <Section title={tr("wordGroups.e.synonyms")}>
          <ul className="flex flex-col gap-1 text-sm">
            {e.synonyms.map((s) => (
              <li key={s.word}>
                <b>{s.word}</b> — {s.note_vi}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {!!e.antonyms?.length && (
        <Section title={tr("wordGroups.e.antonyms")}>
          <p className="text-sm">{e.antonyms.join(" · ")}</p>
        </Section>
      )}

      {!!e.mistakes_vi?.length && (
        <Section title={tr("wordGroups.e.mistakes")}>
          <ul className="flex flex-col gap-2">
            {e.mistakes_vi.map((m, i) => (
              <li key={i} className="flex flex-col gap-0.5 rounded-xl border px-3 py-2 text-sm">
                <span>
                  <span aria-hidden className="text-destructive">
                    ✗{" "}
                  </span>
                  <s className="text-destructive">{m.wrong}</s>
                </span>
                <span>
                  <span aria-hidden className="text-success">
                    ✓{" "}
                  </span>
                  <b className="text-success">{m.right}</b>
                </span>
                <span className="text-muted-foreground">{m.note_vi}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
