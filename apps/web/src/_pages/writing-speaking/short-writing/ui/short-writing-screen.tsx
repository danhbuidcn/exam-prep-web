"use client";

import { Clock, Loader2, RotateCcw, Sparkles, X } from "lucide-react";
import type { ShortWritingView } from "@exam-prep/core";
import { canSubmitShort } from "@exam-prep/core/src/modules/writing-speaking/domain/short-text";
import { Button } from "@/shared/ui";
import { RoadFinish } from "@/entities/learning-road";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, outlineBtn, primaryBtn, WsHeader } from "@/features/writing-speaking";
import { WRITING_HREF, useShortWriting } from "../model/use-short-writing";
import { Editor } from "./short-writing-editor";
import { Result } from "./short-writing-result";

export function ShortWritingScreen({ initial, locale, roadNode }: { initial: ShortWritingView; locale: Locale; roadNode: string | null }) {
  const tr = (key: string) => t(locale, key);
  const { data, text, save, busy, flush, onChange, submit, redo, regrade, exit } = useShortWriting(initial, locale, roadNode);
  const mode = data.mode;
  const title = tr(`shortWriting.title.${mode}`);
  const grammar = tr(`road.grammar.${data.grammar}`);
  const editing = data.state === "draft";

  return (
    <div className="flex min-h-screen flex-col">
      <WsHeader
        exit={{ label: roadNode ? tr("road.exit") : tr("writingSpeaking.write"), onClick: () => void exit(), wide: Boolean(roadNode) }}
        title={title}
      >
        {editing && (
          <Button
            size="form"
            className="h-11 rounded-full px-4 font-bold sm:px-5"
            disabled={busy || !canSubmitShort(mode, text)}
            onClick={() => void submit()}
            data-testid="sw-submit"
          >
            {tr("writingSpeaking.submit")}
          </Button>
        )}
      </WsHeader>
      {editing ? (
        <Editor data={data} text={text} onChange={onChange} onBlur={() => void flush()} save={save} locale={locale} grammar={grammar} />
      ) : (
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 sm:p-6" data-testid="sw-result">
          {data.state === "done" && data.result ? (
            <Result result={data.result} mode={mode} title={title} wordCount={data.wordCount} locale={locale} />
          ) : (
            <section className={cn(card, "flex flex-col items-center gap-2 py-8 text-center")} role="status">
              {data.state === "grading" ? (
                <Sparkles className="size-9 text-primary" aria-hidden />
              ) : data.state === "failed" ? (
                <X className="size-9 text-destructive" aria-hidden />
              ) : (
                <Clock className="size-9 text-warning" aria-hidden />
              )}
              <h1 className="text-lg font-bold">
                {data.state === "grading"
                  ? tr("shortWriting.grading")
                  : data.state === "failed"
                    ? fill(tr("writingSpeaking.failedTitle"), { reason: tr(`writingSpeaking.reason.${data.failReason ?? "unknown"}`) })
                    : data.state === "nokey"
                      ? tr("writingSpeaking.noKeyTitle")
                      : tr("shortWriting.quotaTitle")}
              </h1>
              <p className="text-sm text-muted-foreground">
                {data.state === "grading"
                  ? tr("shortWriting.gradingHint")
                  : data.state === "nokey"
                    ? tr("shortWriting.noKeyBody")
                    : data.state === "quota"
                      ? tr("shortWriting.quotaBody")
                      : ""}
              </p>
              {data.state === "grading" && <Loader2 className="mt-2 size-5 animate-spin text-muted-foreground" aria-hidden />}
              {data.state === "failed" && (
                <button type="button" className={outlineBtn} disabled={busy} onClick={() => void regrade()}>
                  <RotateCcw className="size-4" aria-hidden />
                  {tr("writingSpeaking.regrade")}
                </button>
              )}
            </section>
          )}
          {data.state !== "done" && (
            <section className={card}>
              <h2 className="font-bold">{tr("writingSpeaking.yourEssay")}</h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{data.text}</p>
            </section>
          )}
          <section className={cn(card, "flex flex-col items-center gap-3")}>
            {roadNode && <RoadFinish node={roadNode} locale={locale} title={title} />}
            <div className="flex flex-wrap justify-center gap-2">
              {!roadNode && (
                <a href={WRITING_HREF} className={primaryBtn}>
                  {tr("shortWriting.backWriting")}
                </a>
              )}
              {data.state !== "grading" && (
                <button type="button" className={outlineBtn} disabled={busy} onClick={() => void redo()} data-testid="sw-redo">
                  <RotateCcw className="size-4" aria-hidden />
                  {tr("shortWriting.redo")}
                </button>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
