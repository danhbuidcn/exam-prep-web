"use client";

import { useMemo, useState } from "react";
import { buildGrammarCards } from "@exam-prep/core/src/study/grammar-cards";
import { s3Action } from "@/shared/api";
import { SavedScope, lessonScope } from "@/components/take/saved-state";
import { Segmented } from "@/components/ui/segmented";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { LessonCards } from "./lesson-cards";
import { MdBlocks, parseLesson } from "./lesson-markdown";
import { BackLink, PageHead, card, type Lang, type Lesson } from "@/components/grammar/shared";

export function LessonView({
  lesson,
  locale,
  back,
  userId,
  children,
}: {
  lesson: Lesson;
  locale: Locale;
  back: { href: string; label: string };
  userId: string;
  children: React.ReactNode;
}) {
  const tr = (key: string) => t(locale, key);
  const [lang, setLang] = useState<Lang>(lesson.explainLang === "en" ? "en" : "vi");
  const text = (lang === "en" ? lesson.content_en : lesson.content_vi) ?? lesson.content_vi ?? lesson.content_en ?? "";
  const sections = parseLesson(text);
  const hasText = Boolean(lesson.content_vi || lesson.content_en);
  const cards = useMemo(
    () => buildGrammarCards({ name: lang === "en" ? lesson.name_en : lesson.name_vi, focus: lesson.focus ?? "", content: text }),
    [lang, lesson.name_en, lesson.name_vi, lesson.focus, text],
  );
  const [view, setView] = useState<"cards" | "full">("cards");
  const asCards = hasText && view === "cards" && cards.length > 3;

  const change = (v: Lang) => {
    setLang(v);
    void s3Action("PUT", "/ielts/grammar/lang", { lang: v }).catch(() => undefined);
  };

  return (
    <div className="space-y-4">
      <PageHead
        title={lesson.name_en}
        sub={locale === "vi" && lesson.name_vi.trim().toLowerCase() !== lesson.name_en.trim().toLowerCase() ? lesson.name_vi : undefined}
        action={
          hasText ? (
            <div className="flex flex-wrap items-center gap-2">
              <Segmented<"cards" | "full">
                value={view}
                onChange={setView}
                label={tr("grammar.cards.view")}
                options={[
                  ["cards", tr("grammar.cards.viewCards")],
                  ["full", tr("grammar.cards.viewFull")],
                ]}
              />
              <Segmented<Lang>
                value={lang}
                onChange={change}
                label={tr("grammar.lang.label")}
                options={[
                  ["vi", tr("grammar.lang.vi")],
                  ["en", tr("grammar.lang.en")],
                ]}
              />
            </div>
          ) : undefined
        }
      />
      <div className="-mt-2">
        <BackLink href={back.href} label={back.label} />
      </div>
      {asCards && (
        <SavedScope scope={lessonScope(userId, "grammar", lesson.id)}>
          <LessonCards cards={cards} locale={locale}>
            {children}
          </LessonCards>
        </SavedScope>
      )}
      {!asCards && lesson.focus && (
        <p className="rounded-xl bg-primary/8 px-4 py-3 text-[15px]">
          <b>{tr("grammar.focus")}</b> {lesson.focus}
        </p>
      )}
      {!asCards &&
        sections.map((s, i) => (
          <section key={i} className={cn(card, "space-y-3 p-4 sm:p-5")}>
            {s.title && <h2 className="text-lg font-semibold">{s.title}</h2>}
            <MdBlocks blocks={s.blocks} />
          </section>
        ))}
      {!asCards && lesson.high_band_examples?.length > 0 && (
        <section className={cn(card, "space-y-3 p-4 sm:p-5")}>
          <h2 className="text-lg font-semibold">{tr("grammar.highBand")}</h2>
          {lesson.high_band_examples.map((s, i) => (
            <p key={i} className="text-[15px] italic leading-7 text-muted-foreground">
              {s}
            </p>
          ))}
        </section>
      )}
      {!asCards && children}
    </div>
  );
}
