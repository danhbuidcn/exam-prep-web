"use client";

import { useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { cn } from "@/shared/lib";
import { Button } from "@/shared/ui";
import type { Lesson } from "../model/types";

const REGISTERS = ["all", "polite", "neutral", "casual"] as const;

function Play({ url, label }: { url: string | null; label: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  if (!url) return null;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        audio.current?.pause();
        audio.current = new Audio(url);
        void audio.current.play();
      }}
      className="flex size-11 shrink-0 items-center justify-center rounded-full text-primary-text hover:bg-primary/10"
    >
      <Volume2 className="size-5" aria-hidden />
    </button>
  );
}

export function Learn({ lesson, tr, vi }: { lesson: Lesson; tr: (key: string) => string; vi: boolean }) {
  const [showVi, setShowVi] = useState(false);
  const [register, setRegister] = useState<(typeof REGISTERS)[number]>("all");
  const [hintOpen, setHintOpen] = useState<number | null>(null);
  const meaning = (it: { vi: string }) => showVi && <p className="text-sm text-muted-foreground">{it.vi}</p>;
  const hintAt = (line: number) => lesson.roleplay?.hints.find((h) => h.line === line);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => setShowVi(!showVi)}>
          {tr(showVi ? "topics.hideMeaning" : "topics.showMeaning")}
        </Button>
        {lesson.kind === "phrases" &&
          REGISTERS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={register === r}
              onClick={() => setRegister(r)}
              className={cn(
                "min-h-11 rounded-full border px-3 text-sm",
                register === r ? "border-primary bg-primary/10 font-medium text-primary-text" : "text-muted-foreground",
              )}
            >
              {tr(`topics.register.${r}`)}
            </button>
          ))}
      </div>
      {lesson.kind === "phrases" && (
        <ul className="space-y-2">
          {(lesson.phrases ?? [])
            .filter((p) => register === "all" || p.register === register)
            .map((p) => (
              <li key={p.text} className="flex items-start gap-2 rounded-2xl border bg-card p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.text}</p>
                  {meaning(p)}
                  {p.use_vi && <p className="text-xs text-muted-foreground">{p.use_vi}</p>}
                </div>
                <Play url={p.audioUrl} label={tr("topics.play")} />
              </li>
            ))}
        </ul>
      )}
      {lesson.kind === "dialogue" && (
        <ul className="space-y-2">
          {lesson.sentences.map((s, i) => (
            <li key={i} className="flex items-start gap-2 rounded-2xl border bg-card p-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-muted-foreground">{s.speaker}</p>
                <p>{s.text}</p>
                {meaning(s)}
              </div>
              <Play url={s.audioUrl} label={tr("topics.play")} />
            </li>
          ))}
        </ul>
      )}
      {lesson.kind === "roleplay" && lesson.roleplay && (
        <ul className="space-y-2">
          {lesson.sentences.map((s, i) => {
            const mine = i % 2 === 1;
            const hint = hintAt(i);
            return (
              <li
                key={i}
                className={cn("flex items-start gap-2 rounded-2xl border p-3", mine ? "border-primary/40 bg-primary/5" : "bg-card")}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-muted-foreground">{mine ? tr("topics.you") : lesson.roleplay!.partner}</p>
                  {mine ? (
                    <>
                      {hint && <p className="text-sm">{vi ? hint.hint_vi : hint.hint}</p>}
                      {hintOpen === i ? (
                        <p className="mt-1 font-medium">
                          {tr("topics.sample")}: {s.text}
                        </p>
                      ) : (
                        <button type="button" className="mt-1 min-h-11 text-sm text-primary-text underline" onClick={() => setHintOpen(i)}>
                          {tr("topics.sample")}
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <p>{s.text}</p>
                      {meaning(s)}
                    </>
                  )}
                </div>
                {(!mine || hintOpen === i) && <Play url={s.audioUrl} label={tr("topics.play")} />}
              </li>
            );
          })}
        </ul>
      )}
      {lesson.vocab.length > 0 && (
        <section className="rounded-2xl border bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold">{tr("topics.vocab")}</h2>
          <ul className="grid gap-1 text-sm sm:grid-cols-2">
            {lesson.vocab.map((v) => (
              <li key={v.word}>
                <span className="font-medium">{v.word}</span> — {v.vi}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
