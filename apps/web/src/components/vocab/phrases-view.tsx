"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DialogActions, EditDialog } from "@/components/ui/edit-dialog";
import { Segmented } from "@/components/ui/segmented";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { TOPICS } from "@/lib/i18n-s3/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Chip, EmptyCard, ProgressBar3, SaveButton } from "./parts";
import type { Collocation, Idea, MyIdea, PhrasalVerb } from "./types";

const card = "flex min-w-0 flex-col gap-1.5 rounded-[20px] border bg-card px-4 py-3.5";
const grid = "grid gap-3 md:grid-cols-2 xl:grid-cols-3";

// ---- Collocations ----

export function CollocView({ items, topic, locale }: { items: Collocation[]; topic?: string; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  if (topic) {
    const list = items.filter((c) => c.topic === topic);
    return (
      <div className="flex flex-col gap-3">
        <Link href="/ielts/vocab?tab=colloc" className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-medium text-primary-text">
          <ChevronLeft className="size-4" aria-hidden />
          {tr("vocab.sub.colloc")}
        </Link>
        <h2 className="text-lg font-semibold">
          {tr(`topic.${topic}`)} · {fill(tr("vocab.collocN"), { n: list.length })}
        </h2>
        {list.length ? (
          <div className={grid}>
            {list.map((c) => (
              <article key={c.id} className={card}>
                <div className="flex items-center gap-2">
                  <b className="min-w-0 text-base font-bold">{c.phrase}</b>
                  <SaveButton kind="collocation" contentRef={c.id} text={c.phrase} userWordId={c.userWordId} locale={locale} />
                </div>
                {c.meaning_vi && <p className="text-sm font-medium text-primary-text">{c.meaning_vi}</p>}
                {c.example && <p className="text-sm italic text-muted-foreground">{c.example}</p>}
              </article>
            ))}
          </div>
        ) : (
          <EmptyCard text={tr("vocab.ph.noMatch")} />
        )}
      </div>
    );
  }
  const topics = TOPICS.filter((tp) => items.some((c) => c.topic === tp));
  return (
    <div className={grid}>
      {topics.map((tp) => {
        const list = items.filter((c) => c.topic === tp);
        const known = list.filter((c) => c.status === "mastered").length;
        const learning = list.filter((c) => c.status === "learning").length;
        return (
          <Link key={tp} href={`/ielts/vocab?tab=colloc&topic=${tp}`} className={cn(card, "hover:border-primary")}>
            <b className="text-base">{tr(`topic.${tp}`)}</b>
            <span className="truncate text-xs text-muted-foreground">{list.slice(0, 3).map((c) => c.phrase).join(" · ")}</span>
            <span className="text-xs text-muted-foreground">{fill(tr("vocab.collocN"), { n: list.length })}</span>
            <ProgressBar3 known={known} learning={learning} total={list.length} />
            <span className="text-xs text-muted-foreground">{fill(tr("vocab.progress"), { m: known, l: learning, f: list.length - known - learning })}</span>
          </Link>
        );
      })}
    </div>
  );
}

// ---- Phrasal verbs ----

type PhType = "all" | "separable" | "inseparable" | "intransitive";
type PhUse = "all" | "writing_ok" | "speaking_only";

export function PhrasalView({ items, locale }: { items: PhrasalVerb[]; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [type, setType] = useState<PhType>("all");
  const [by, setBy] = useState<"particle" | "topic">("particle");
  const [use, setUse] = useState<PhUse>("all");
  const list = items.filter((x) => (type === "all" || x.type === type) && (use === "all" || x.register === use));
  const groups = new Map<string, PhrasalVerb[]>();
  for (const x of by === "particle" ? list : [...list].sort((a, b) => (a.freq_rank ?? 999) - (b.freq_rank ?? 999))) {
    const key = by === "particle" ? x.particle : x.topic ?? "";
    groups.set(key, [...(groups.get(key) ?? []), x]);
  }
  const keys = [...groups.keys()].sort((a, b) => (by === "topic" ? (a ? TOPICS.indexOf(a as never) : 99) - (b ? TOPICS.indexOf(b as never) : 99) : a.localeCompare(b)));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="max-w-full overflow-x-auto">
          <Segmented
            label={tr("vocab.ph.type")}
            value={type}
            onChange={setType}
            options={(["all", "separable", "inseparable", "intransitive"] as const).map((v) => [v, tr(`vocab.ph.${v}`)])}
          />
        </div>
        <Segmented label={tr("vocab.ph.view")} value={by} onChange={setBy} options={[["particle", tr("vocab.ph.byParticle")], ["topic", tr("vocab.ph.byTopic")]]} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">{tr("vocab.ph.useIn")}</span>
        <Segmented
          label={tr("vocab.ph.useIn")}
          value={use}
          onChange={setUse}
          options={[["all", tr("vocab.ph.all")], ["writing_ok", tr("vocab.ph.writeSafe")], ["speaking_only", tr("vocab.ph.speakOnly")]]}
        />
      </div>
      {keys.length === 0 && <EmptyCard text={tr("vocab.ph.noMatch")} />}
      {keys.map((key) => (
        <section key={key || "other"} className="flex flex-col gap-3">
          <h3 className="text-base font-semibold">{by === "particle" ? `… ${key}` : key ? tr(`topic.${key}`) : tr("vocab.ph.other")}</h3>
          <div className={grid}>
            {groups.get(key)!.map((x) => {
              const sense = x.senses[0];
              return (
                <article key={x.id} className={card}>
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-base font-bold">{x.phrase}</b>
                    {x.type && <span className="text-xs text-muted-foreground">{tr(`vocab.ph.${x.type}`)}</span>}
                    <SaveButton kind="phrasal" contentRef={x.id} text={x.phrase} userWordId={x.userWordId} locale={locale} />
                  </div>
                  {sense?.meaning_vi && <p className="text-sm font-medium text-primary-text">{sense.meaning_vi}</p>}
                  {sense?.example && <p className="text-sm italic text-muted-foreground">{sense.example}</p>}
                  {x.register === "writing_ok" ? (
                    <span className="self-start rounded-lg bg-success/14 px-2 py-1 text-xs text-success">{tr("vocab.ph.tagWrite")}</span>
                  ) : x.register === "speaking_only" ? (
                    <span className="self-start rounded-lg bg-amber-500/18 px-2 py-1 text-xs text-warning">
                      {x.formal_alt ? fill(tr("vocab.ph.tagSpeak"), { w: x.formal_alt }) : tr("vocab.ph.tagSpeakPlain")}
                    </span>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// ---- Ideas ----

const textarea = "min-h-28 w-full rounded-2xl border border-input bg-card p-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

export function IdeasView({ ideas, mine: initialMine, locale }: { ideas: Idea[]; mine: MyIdea[]; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [kind, setKind] = useState<"w2" | "s3">("w2");
  const [mine, setMine] = useState(initialMine);
  const [draft, setDraft] = useState("");
  const [rewrite, setRewrite] = useState<{ idea: Idea; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  const list = ideas.filter((i) => i.use_for.includes(kind));
  const topics = [...new Set(list.map((i) => i.topic))];

  const save = async (text: string, idea?: Idea) => {
    if (!text.trim()) {
      toast(tr("vocab.idea.writeFirst"));
      return false;
    }
    setPending(true);
    try {
      const body = { text: text.trim().slice(0, 600), topic: idea?.topic ?? null, ideaRef: idea?.id ?? null };
      const { id } = await s3Action<{ id: string }>("POST", "/ielts/vocab/ideas", body);
      setMine((cur) => [{ id, idea_ref: body.ideaRef, topic: body.topic, text: body.text, created_at: new Date().toISOString() }, ...cur]);
      toast.success(tr("vocab.idea.saved"));
      return true;
    } catch {
      toast.error(tr("vocab.failed"));
      return false;
    } finally {
      setPending(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await s3Action("DELETE", `/ielts/vocab/ideas/${id}`);
      setMine((cur) => cur.filter((x) => x.id !== id));
      toast(tr("vocab.idea.deleted"));
    } catch {
      toast.error(tr("vocab.failed"));
    }
  };

  const column = (items: Idea[], side: "for" | "against") => (
    <div className="flex min-w-0 flex-col gap-2.5">
      <h3 className="text-base font-semibold">{tr(`vocab.idea.${side}`)}</h3>
      {items.filter((i) => i.side === side).map((i) => (
        <article key={i.id} className="flex flex-col gap-1.5 rounded-2xl border bg-card px-4 py-3.5">
          <b className="text-sm">{i.claim}</b>
          {i.band != null && <Chip className="self-start">{fill(tr("vocab.idea.band"), { b: Number(i.band).toFixed(1) })}</Chip>}
          {i.reason && (
            <p className="text-sm">
              <b>{tr("vocab.idea.why")}</b> {i.reason}
            </p>
          )}
          {i.example && <p className="text-sm italic text-muted-foreground">{i.example}</p>}
          {i.explanation_vi && <p className="text-sm font-medium text-primary-text">{i.explanation_vi}</p>}
          <Button variant="card" className="h-9 self-start rounded-xl px-3 max-md:h-11" onClick={() => setRewrite({ idea: i, text: i.claim })}>
            {tr("vocab.idea.rewrite")}
          </Button>
        </article>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Segmented label={tr("vocab.sub.ideas")} value={kind} onChange={setKind} options={[["w2", tr("vocab.idea.t2")], ["s3", tr("vocab.idea.p3")]]} />
      </div>
      {topics.map((tp) => (
        <section key={tp} className="rounded-[20px] border bg-card">
          <h2 className="border-b px-4 py-3 text-lg font-semibold sm:px-5">{tr(`topic.${tp}`)}</h2>
          <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2">
            {column(list.filter((i) => i.topic === tp), "for")}
            {column(list.filter((i) => i.topic === tp), "against")}
          </div>
        </section>
      ))}
      <section className="rounded-[20px] border bg-card">
        <h2 className="border-b px-4 py-3 text-lg font-semibold sm:px-5">{fill(tr("vocab.idea.bank"), { n: mine.length })}</h2>
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          <textarea className={textarea} maxLength={600} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={tr("vocab.idea.placeholder")} aria-label={tr("vocab.idea.mine")} />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs tabular-nums text-muted-foreground">{draft.length}/600</span>
            <Button className="h-10 rounded-2xl px-5 font-bold max-md:h-11" disabled={pending} onClick={async () => { if (await save(draft)) setDraft(""); }}>
              {tr("vocab.saveBtn")}
            </Button>
          </div>
          {mine.map((x) => (
            <div key={x.id} className="flex items-start gap-2 border-t pt-3">
              <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm">{x.text}</p>
              <button type="button" onClick={() => remove(x.id)} aria-label={tr("vocab.idea.delete")} className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-destructive max-md:size-11">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
        </div>
      </section>

      <EditDialog open={rewrite !== null} onOpenChange={(o) => !o && setRewrite(null)} title={tr("vocab.idea.rewrite")} closeLabel={tr("vocab.close")}>
        {rewrite && (
          <>
            <textarea className={textarea} maxLength={600} value={rewrite.text} onChange={(e) => setRewrite({ ...rewrite, text: e.target.value })} aria-label={tr("vocab.idea.mine")} autoFocus />
            <DialogActions>
              <Button variant="card" size="form" onClick={() => setRewrite(null)}>{tr("vocab.cancel")}</Button>
              <Button size="form" className="font-bold" disabled={pending} onClick={async () => { if (await save(rewrite.text, rewrite.idea)) setRewrite(null); }}>
                {tr("vocab.idea.saveBank")}
              </Button>
            </DialogActions>
          </>
        )}
      </EditDialog>
    </div>
  );
}
