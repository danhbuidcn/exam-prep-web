import Link from "next/link";
import { callApi, getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { TOPICS } from "@/lib/i18n-s3/shared";
import { cn } from "@/lib/utils";
import { LessonCard, type DictationListItem } from "@/components/dictation/lesson-card";

const LEVELS = ["A1", "A2", "B1"] as const;

type Search = { level?: string; topic?: string };

/** F7 list: every lesson (no paging), filtered by level and topic. */
export default async function DictationListPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const [{ items }, profile] = await Promise.all([callApi<{ items: DictationListItem[] }>("GET", "/ielts/dictation"), getProfile()]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const level = LEVELS.find((l) => l === query.level);
  const topic = TOPICS.find((x) => x === query.topic);
  const shown = items.filter((it) => (!level || it.cefr === level) && (!topic || it.topic === topic));
  const href = (over: Search) => {
    const params = new URLSearchParams(Object.entries({ level, topic, ...over }).filter(([, v]) => v) as [string, string][]);
    const qs = params.toString();
    return `/ielts/dictation${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("dictation.title")}</h1>
      <nav aria-label={tr("dictation.level")} className="flex gap-0.5 overflow-x-auto rounded-lg bg-muted p-[3px]">
        {[undefined, ...LEVELS].map((l) => (
          <Link
            key={l ?? "all"}
            href={href({ level: l })}
            aria-current={level === l ? "true" : undefined}
            className={cn("inline-flex min-h-9 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium max-md:min-h-11", level === l ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground")}
          >
            {l ?? tr("dictation.allLevels")}
          </Link>
        ))}
      </nav>
      <nav aria-label={tr("dictation.topic")} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {[undefined, ...TOPICS].map((x) => (
          <Link
            key={x ?? "all"}
            href={href({ topic: x })}
            aria-current={topic === x ? "true" : undefined}
            className={cn("inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm font-medium max-md:min-h-11", topic === x ? "border-primary bg-primary/10 text-primary-text" : "bg-card hover:border-primary/60")}
          >
            {x ? tr(`topic.${x}`) : tr("dictation.allTopics")}
          </Link>
        ))}
      </nav>
      {shown.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((it) => <LessonCard key={it.id} item={it} locale={locale} />)}
        </div>
      ) : (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">{tr("dictation.empty")}</p>
      )}
    </div>
  );
}
