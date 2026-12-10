"use client";

import { Sparkles } from "lucide-react";
import { Button, DialogActions } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import type { AddWords } from "../model/use-add-words";
import { Chip } from "./vocab-parts";

export const ADD_INPUT =
  "h-12 w-full min-w-0 rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

export function AddOneWord({ add, aiAvailable, locale }: { add: AddWords; aiAvailable: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const {
    pending,
    word,
    setWord,
    context,
    setContext,
    found,
    setFound,
    missing,
    setMissing,
    meaning,
    setMeaning,
    picked,
    setPicked,
    lookup,
    askAi,
    saveOne,
  } = add;
  return (
    <>
      <div className="flex gap-2">
        <input
          className={ADD_INPUT}
          value={word}
          maxLength={100}
          onChange={(e) => {
            setWord(e.target.value);
            setFound(null);
            setMissing(false);
          }}
          onKeyDown={(e) => e.key === "Enter" && lookup()}
          placeholder={tr("vocab.add.word")}
          aria-label={tr("vocab.add.word")}
        />
        <Button size="form" className="font-bold" disabled={pending} onClick={lookup}>
          {tr("vocab.add.lookup")}
        </Button>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{tr("vocab.add.where")}</span>
        <input
          className={ADD_INPUT}
          value={context}
          maxLength={500}
          onChange={(e) => setContext(e.target.value)}
          aria-label={tr("vocab.add.where")}
        />
      </label>
      <p className="text-xs text-muted-foreground">{tr("vocab.add.tip")}</p>
      {found && (
        <>
          <div className="flex flex-col gap-1.5 rounded-2xl border p-3">
            <div className="flex items-center gap-2">
              <b>{found.word.lemma}</b>
              {found.word.cefr && <Chip>{found.word.cefr}</Chip>}
            </div>
            <p className="text-sm">{[found.word.meaningVi, found.word.definitionEn].filter(Boolean).join(" · ")}</p>
            {found.collocations.length > 0 && (
              <>
                <span className="text-sm font-medium">{tr("vocab.add.withColloc")}</span>
                {found.collocations.map((c) => (
                  <label key={c.id} className="flex min-h-11 items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={picked.includes(c.id)}
                      onChange={(e) => setPicked((cur) => (e.target.checked ? [...cur, c.id] : cur.filter((x) => x !== c.id)))}
                    />
                    {c.phrase}
                  </label>
                ))}
              </>
            )}
          </div>
          <DialogActions>
            <Button size="form" className="font-bold" disabled={pending} onClick={saveOne}>
              {tr("vocab.add.save")}
            </Button>
          </DialogActions>
        </>
      )}
      {missing && (
        <>
          <div className="flex flex-col gap-2 rounded-2xl border p-3">
            <p className="text-sm">{tr("vocab.add.notFound")}</p>
            <input
              className={ADD_INPUT}
              value={meaning}
              maxLength={200}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder={tr("vocab.meaningVi")}
              aria-label={tr("vocab.meaningVi")}
            />
            {aiAvailable ? (
              <Button variant="card" className="h-10 self-start rounded-xl px-3 max-md:h-11" disabled={pending} onClick={askAi}>
                <Sparkles className="size-3.5" aria-hidden />
                {tr("vocab.add.ai")}
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">{tr("vocab.add.noAi")}</p>
            )}
            <p className="text-xs text-muted-foreground">{tr("vocab.add.emptyHint")}</p>
          </div>
          <DialogActions>
            <Button size="form" className="font-bold" disabled={pending} onClick={saveOne}>
              {tr("vocab.add.save")}
            </Button>
          </DialogActions>
        </>
      )}
    </>
  );
}
