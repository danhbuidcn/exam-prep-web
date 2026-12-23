import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { t, toLocale } from "@exam-prep/i18n";
import { callApi, getProfile } from "@/shared/server";
import { cn, fill } from "@/shared/lib";
import type { TopicDetail } from "../model/types";

const dot = { new: "bg-muted text-muted-foreground", doing: "bg-primary/20 text-primary-text", done: "bg-primary text-primary-foreground" };

export async function TopicDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [topic, profile] = await Promise.all([callApi<TopicDetail>("GET", `/ielts/topics/${id}`).catch(() => null), getProfile()]);
  if (!topic) notFound();
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const vi = locale === "vi";
  const done = topic.lessons.filter((l) => l.status === "done").length;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/ielts/topics" className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden />
        {tr("topics.back")}
      </Link>
      <div>
        <p className="text-sm text-muted-foreground">
          {tr(`topics.group.${topic.group}`)} · {topic.cefr}
        </p>
        <h1 className="text-2xl font-semibold">{vi && topic.titleVi ? topic.titleVi : topic.title}</h1>
        <p className="text-sm text-muted-foreground">
          {done}/{topic.lessons.length}
        </p>
      </div>
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="mb-2 text-sm font-semibold">{tr("topics.goals")}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {topic.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </section>
      <ol className="space-y-3">
        {topic.lessons.map((lesson, n) => (
          <li key={n}>
            <Link
              href={`/ielts/topics/${topic.id}/${n + 1}`}
              className="flex items-center gap-3 rounded-2xl border bg-card p-4 hover:bg-muted/40"
            >
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full font-semibold", dot[lesson.status])}>
                {n + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{vi ? lesson.title_vi : lesson.title}</span>
                <span className="block text-sm text-muted-foreground">
                  {fill(tr("topics.minutes"), { n: lesson.est_minutes })} · {tr(`topics.status.${lesson.status}`)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
