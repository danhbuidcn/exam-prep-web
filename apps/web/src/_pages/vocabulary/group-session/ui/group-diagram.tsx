import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { GroupDetail } from "@/features/vocabulary";
import { ColoredWord, type Part } from "@/features/vocabulary";

type Buckets = { kind: "buckets"; buckets: { label_vi: string; words: string[] }[] };
type Family = { kind: "family"; base: string; forms: { suffix: string; word: string; pos: string; gloss_vi: string }[] };
type Verbs = { kind: "verbs"; rows: { verb: string; gist_vi: string; phrases: string[] }[] };
type Scale = { kind: "scale"; items: { word: string; level: number; gloss_vi: string }[] };
type Diagram = Buckets | Family | Verbs | Scale;

const chip = "rounded-full border bg-card px-3 py-1 text-sm font-medium";

export function GroupDiagram({ group, locale }: { group: GroupDetail; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const d = group.diagram as Diagram | null;

  if (group.type === "root" && group.root) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-secondary px-4 py-5" data-testid="diagram-root">
        <div className="text-center">
          <b className="text-4xl font-bold text-warning">{group.root.form}</b>
          {group.root.alt && <span className="ml-2 text-lg text-warning/70">{group.root.alt}</span>}
          <p className="text-sm text-muted-foreground">{group.root.meaningVi}</p>
        </div>
        <ul className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
          {group.words.map((w) => (
            <li key={w.id} className="rounded-xl border bg-card px-3 py-2 text-center text-[17px]">
              <ColoredWord lemma={w.lemma} parts={w.entry.parts as Part[] | undefined} />
            </li>
          ))}
        </ul>
        <p className="flex gap-3 text-xs text-muted-foreground">
          <span>
            <b className="text-warning">■</b> {tr("wordGroups.d.legendRoot")}
          </span>
          <span>
            <b className="text-skill-l">■</b> {tr("wordGroups.d.legendAffix")}
          </span>
        </p>
      </div>
    );
  }

  if (d?.kind === "buckets") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-secondary px-4 py-5" data-testid="diagram-topic">
        <b className="rounded-full bg-primary px-4 py-1.5 text-primary-foreground">{group.titleVi}</b>
        <div className={cn("grid w-full gap-2", d.buckets.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          {d.buckets.map((b) => (
            <div key={b.label_vi} className="flex flex-col gap-2 rounded-xl border bg-card p-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{b.label_vi}</span>
              <p className="flex flex-wrap gap-1.5">
                {b.words.map((w) => (
                  <span key={w} className={chip}>
                    {w}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (d?.kind === "family") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-secondary px-4 py-5" data-testid="diagram-family">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("wordGroups.d.base")}</span>
        <b className="rounded-full bg-primary px-4 py-1.5 text-lg text-primary-foreground">{d.base}</b>
        <ul className="grid w-full gap-2 sm:grid-cols-2">
          {d.forms.map((f) => (
            <li key={f.word} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2">
              <b className="shrink-0 rounded-lg bg-skill-l/12 px-2 py-0.5 text-skill-l">{f.suffix}</b>
              <span className="min-w-0">
                <b>{f.word}</b> <span className="text-xs text-muted-foreground">{f.pos}</span>
                <br />
                <span className="text-sm text-muted-foreground">{f.gloss_vi}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (d?.kind === "verbs") {
    return (
      <div
        className={cn("grid gap-2 rounded-2xl bg-secondary p-3", d.rows.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}
        data-testid="diagram-collocation"
      >
        {d.rows.map((r) => (
          <div key={r.verb} className="flex flex-col gap-2 rounded-xl border bg-card p-3">
            <b className="text-lg text-primary-text">{r.verb}</b>
            <span className="text-sm text-muted-foreground">{r.gist_vi}</span>
            <ul className="flex flex-col gap-1 text-sm">
              {r.phrases.map((p) => (
                <li key={p} className="rounded-lg bg-muted px-2 py-1">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (d?.kind === "scale") {
    const items = [...d.items].sort((a, b) => a.level - b.level);
    return (
      <div className="flex flex-col gap-2 rounded-2xl bg-secondary px-4 py-4" data-testid="diagram-synonym">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("wordGroups.d.scale")}</span>
        <ol className="flex flex-col gap-1.5">
          {items.map((it) => (
            <li key={it.word} className="flex items-center gap-3">
              <span className="h-2 rounded-full bg-primary" style={{ width: `${20 + it.level * 14}%` }} aria-hidden />
              <span className="min-w-0 text-sm">
                <b>{it.word}</b> <span className="text-muted-foreground">{it.gloss_vi}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <p className="flex flex-wrap justify-center gap-1.5 rounded-2xl bg-secondary px-4 py-5" data-testid="diagram-plain">
      {group.words.map((w) => (
        <span key={w.id} className={chip}>
          {w.lemma}
        </span>
      ))}
    </p>
  );
}

export const groupMeta = (locale: Locale, words: number, minutes: number) => fill(t(locale, "wordGroups.s.meta"), { n: words, m: minutes });
