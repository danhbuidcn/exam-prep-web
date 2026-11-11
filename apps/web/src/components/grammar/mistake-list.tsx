"use client";

import Link from "next/link";
import { useState } from "react";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { answerText, btnOutline, btnPrimary, card, lessonHref, type Lang, type Mistake } from "./shared";

const PAGE = 30;

/** F6 list: "N câu vẫn còn sai" + practise all, groups topic › lesson, 30 cards then "Xem thêm 30". */
export function MistakeList({ items, locale, explainLang }: { items: Mistake[]; locale: Locale; explainLang: Lang }) {
  const tr = (key: string) => t(locale, key);
  const [shown, setShown] = useState(PAGE);
  const visible = items.slice(0, shown);
  const groups: { lessonId: string; first: Mistake; list: Mistake[] }[] = [];
  for (const m of visible) {
    const g = groups.find((x) => x.lessonId === m.lessonId);
    if (g) g.list.push(m);
    else groups.push({ lessonId: m.lessonId, first: m, list: [m] });
  }
  const perLesson = (id: string) => items.filter((m) => m.lessonId === id).length;
  const left = items.length - shown;
  const ok = tr("grammar.alreadyCorrect");

  return (
    <>
      <section className={cn(card, "flex flex-wrap items-center justify-between gap-3 border-primary/30 bg-primary/8 p-4 sm:px-5")}>
        <b>{fill(tr("grammar.stillWrong"), { n: items.length })}</b>
        <Link href="/ielts/grammar/mistakes/practice" className={cn(btnPrimary, "max-sm:w-full")}>{fill(tr("grammar.practiceAll"), { n: items.length })}</Link>
      </section>
      {groups.map(({ lessonId, first, list }) => {
        const head = first.lessonKind === "set"
          ? `${tr("grammar.sets")} › ${first.lessonEn}`
          : `${first.topicEn ?? ""} › ${fill(tr("grammar.lessonN"), { n: first.lessonSlug })} · ${locale === "vi" ? first.lessonVi : first.lessonEn}`;
        return (
          <section key={lessonId} className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="min-w-0 font-semibold">{head}</h2>
              <Link href={`${lessonHref(first.topicSlug, first.lessonSlug, first.lessonKind, lessonId)}/practice?mistakes=1`} className={cn(btnOutline, "min-h-11 px-4 sm:min-h-10")}>
                {fill(tr("grammar.practiceSome"), { n: perLesson(lessonId) })}
              </Link>
            </div>
            {list.map((m) => {
              const e = m.exercise;
              const right = e.alreadyCorrect ? ok : answerText(e, e.answers?.[0] ?? "", ok);
              const why = explainLang === "en" ? e.explanationEn ?? e.explanationVi : e.explanationVi ?? e.explanationEn;
              return (
                <article key={e.id} className={cn(card, "flex flex-col gap-1.5 p-4")}>
                  <span className="text-sm text-muted-foreground">
                    {tr(`grammar.type.${e.type}`)}
                    {m.wrongCount > 1 && ` · ${fill(tr("grammar.wrongTimes"), { n: m.wrongCount })}`}
                  </span>
                  <p className="break-words text-[17px] font-medium leading-[26px]">{e.prompt}</p>
                  <p className="break-words">
                    <span className="mr-2 text-sm text-muted-foreground">{tr("grammar.youAnswered")}</span>
                    <s className="text-destructive">{answerText(e, m.userAnswer, ok)}</s>
                  </p>
                  <p className="break-words">
                    <span className="mr-2 text-sm text-muted-foreground">{tr("grammar.rightAnswer")}</span>
                    <b className="text-success">{right}</b>
                  </p>
                  {why && <p className="text-muted-foreground">{why}</p>}
                </article>
              );
            })}
          </section>
        );
      })}
      {left > 0 && (
        <div className="flex justify-center pt-2">
          <button type="button" onClick={() => setShown(shown + PAGE)} className={cn(btnOutline, "max-sm:w-full")}>{fill(tr("grammar.more"), { n: Math.min(PAGE, left) })}</button>
        </div>
      )}
    </>
  );
}
