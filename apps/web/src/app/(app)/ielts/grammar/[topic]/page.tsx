import Link from "next/link";
import { BackLink, PageHead, card, chip, chipTone, type TopicPage } from "@/components/grammar/shared";
import { getLocale, getOr404 } from "@/components/grammar/server";
import { fill } from "@/lib/format";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default async function GrammarTopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: slug } = await params;
  const [locale, data] = await Promise.all([getLocale(), getOr404<TopicPage>(`/ielts/grammar/topics/${encodeURIComponent(slug)}`)]);
  const tr = (key: string) => t(locale, key);
  const ready = data.lessons.filter((l) => l.status === "ready");
  return (
    <div className="space-y-3">
      <PageHead title={data.topic.name_en} />
      <BackLink href="/ielts/grammar" label={tr("grammar.title")} />
      <p className="text-muted-foreground">
        {locale === "vi" ? `${data.topic.name_vi} · ` : ""}
        {fill(tr("grammar.doneOf"), { x: ready.filter((l) => l.done).length, n: ready.length })}
      </p>
      <section className={cn(card, "divide-y overflow-hidden")}>
        {data.lessons.map((l, i) => {
          const soon = l.status !== "ready";
          const state = soon
            ? <span className={cn(chip, chipTone.muted)}>{tr("grammar.soon")}</span>
            : l.done
              ? <span className={cn(chip, chipTone.ok)}>{fill(tr("grammar.state.done"), { x: l.correct, n: l.questions })}</span>
              : l.at > 0
                ? <span className={cn(chip, chipTone.warn)}>{fill(tr("grammar.state.doing"), { n: Math.min(l.at + 1, l.questions), total: l.questions })}</span>
                : <span className={cn(chip, chipTone.new)}>{tr("grammar.state.new")}</span>;
          const inner = (
            <>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-semibold">{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <b>{l.name_en}</b>
                {locale === "vi" && <span className="text-sm text-muted-foreground">{l.name_vi}</span>}
              </span>
              <span className="max-sm:basis-full max-sm:pl-10">{state}</span>
            </>
          );
          const row = "flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3.5";
          return soon ? (
            <div key={l.id} aria-disabled className={cn(row, "opacity-55")}>{inner}</div>
          ) : (
            <Link key={l.id} href={`/ielts/grammar/${data.topic.slug}/${l.slug}`} className={cn(row, "hover:bg-muted/60")}>{inner}</Link>
          );
        })}
      </section>
    </div>
  );
}
