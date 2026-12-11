import Link from "next/link";
import { Mic, NotebookPen } from "lucide-react";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import { t, type Locale } from "@exam-prep/i18n";
import { band, card, chip, primaryBtn, type FeedbackList } from "@/features/writing-speaking";
import { cn, fill, frameStateOf, listApiPath, type SearchParams } from "@/shared/lib";
import { callApi } from "@/shared/server";
import { ListFrame, type ListFilterDef } from "@/shared/ui";

const STATUS_TONE: Record<string, string> = {
  graded: "border-success/40 text-success",
  grading: "border-primary/40 text-primary-text",
  quota: "border-warning/40 text-warning",
  waiting_whisper: "border-warning/40 text-warning",
  failed: "border-destructive/40 text-destructive",
  too_short: "text-muted-foreground",
  none: "text-muted-foreground",
};

const fmtDate = (iso: string, locale: Locale) =>
  new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: DEFAULT_TIMEZONE,
  });

const FEEDBACK_PAGE = 10;

export async function FeedbackListView({ locale, query }: { locale: Locale; query: SearchParams }) {
  const tr = (key: string) => t(locale, key);
  const data = await callApi<FeedbackList>("GET", listApiPath("/ielts/feedback", query, ["skill"]));
  const skill = data.filters.skill as "writing" | "speaking" | undefined;
  const empty = data.total === 0 && !data.q && !skill;
  const filters: ListFilterDef[] = [
    {
      key: "skill",
      label: tr("list.f.skill"),
      options: [
        { value: "writing", label: tr("writingSpeaking.write") },
        { value: "speaking", label: tr("writingSpeaking.speak") },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("writingSpeaking.fbTitle")}</h1>
      {empty ? (
        <>
          <p className="text-muted-foreground">{tr("writingSpeaking.fbEmptyHint")}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {(["writing", "speaking"] as const).map((s) => (
              <Link key={s} href={`/ielts/feedback/${s}/sample`} className={cn(card, "flex items-center gap-3 hover:border-primary/50")}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                  {s === "writing" ? <NotebookPen className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block">{s === "writing" ? "Writing Task 2" : "Speaking · Part 1–3"}</b>
                  <span className="text-sm text-muted-foreground">
                    {tr(s === "writing" ? "writingSpeaking.write" : "writingSpeaking.speak")}
                  </span>
                </span>
                <span className={cn(chip, "border-warning/40 text-warning")}>{tr("writingSpeaking.sample")}</span>
              </Link>
            ))}
          </div>
          <Link href="/ielts/mock-tests?skill=writing" className={primaryBtn}>
            {tr("writingSpeaking.doATest")}
          </Link>
        </>
      ) : (
        <ListFrame
          locale={locale}
          placeholder={tr("list.search.feedback")}
          filters={filters}
          facets={data.facets}
          state={frameStateOf(data, FEEDBACK_PAGE)}
          total={data.total}
          defaultSize={FEEDBACK_PAGE}
        >
          <ul className="space-y-2" data-testid="list-rows">
            {data.items.map((x) => {
              const scope =
                x.scope === "full"
                  ? tr("writingSpeaking.scope.full")
                  : x.scope === "impromptu"
                    ? tr("writingSpeaking.scope.impromptu")
                    : x.scope === "task"
                      ? fill(tr("writingSpeaking.scope.task"), { n: x.tasks.join(", ") })
                      : fill(tr("writingSpeaking.scope.parts"), { n: x.tasks.join(", ") });
              return (
                <li key={`${x.skill}-${x.id}`} data-testid="list-row">
                  <Link
                    href={`/ielts/feedback/${x.skill}/${x.id}`}
                    className={cn(card, "flex flex-wrap items-center gap-3 py-3 hover:border-primary/50")}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                      {x.skill === "writing" ? <NotebookPen className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate">{x.title}</b>
                      <span className="text-sm text-muted-foreground">
                        {tr(x.skill === "writing" ? "writingSpeaking.write" : "writingSpeaking.speak")} · {scope} ·{" "}
                        {fmtDate(x.createdAt, locale)}
                      </span>
                    </span>
                    {x.band !== null && x.status === "graded" ? (
                      <b className="text-xl tabular-nums">
                        {tr("writingSpeaking.band")} {band(x.band)}
                      </b>
                    ) : (
                      <span className={cn(chip, STATUS_TONE[x.status])}>{tr(`writingSpeaking.st.${x.status}`)}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </ListFrame>
      )}
    </div>
  );
}
