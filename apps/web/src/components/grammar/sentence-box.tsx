"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { btnPrimary, card } from "./shared";

type Issue = { quote: string; fix: string; whyVi: string };
type Result = { status: "done"; result: { ok: boolean; issues: Issue[] } } | { status: "unavailable" | "quota" | "timeout" | "failed" };

/** "Viết câu của bạn": AI lists mistakes in the learner's sentence (no XP). Hidden when AI is not set up. */
export function SentenceBox({ locale, lessonId, name }: { locale: Locale; lessonId: string; name: string }) {
  const tr = (key: string) => t(locale, key);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  if (result?.status === "unavailable") return null;

  const submit = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      setResult(await s3Action<Result>("POST", "/ielts/grammar/sentence", { lessonId, sentence: text.trim().slice(0, 400) }));
    } catch {
      setResult({ status: "failed" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cn(card, "space-y-3 p-4 sm:p-5")}>
      <h2 className="text-lg font-semibold">{tr("grammar.mine")}</h2>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={400}
        rows={3}
        aria-label={tr("grammar.mine")}
        placeholder={fill(tr("grammar.minePlaceholder"), { name })}
        className="min-h-24 w-full resize-y field-sizing-content rounded-xl border border-input bg-background px-3 py-2.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{tr("grammar.mineHint")}</span>
        <button type="button" onClick={submit} disabled={busy || !text.trim()} className={btnPrimary}>
          <Sparkles className="size-4" aria-hidden />
          {tr("grammar.mineCheck")}
        </button>
      </div>
      {result && (
        <div role="status" className={cn("space-y-1.5 rounded-2xl border px-4 py-3", result.status === "done" && result.result.ok ? "border-success/40 bg-success/8" : "border-warning/40 bg-warning/8")}>
          {result.status === "done" ? (
            result.result.ok || !result.result.issues.length ? (
              <b className="text-success">{tr("grammar.mineOk")}</b>
            ) : (
              <>
                <b>{tr("grammar.mineIssues")}</b>
                {result.result.issues.map((x, i) => (
                  <p key={i} className="text-[15px]">
                    <s className="text-destructive">{x.quote}</s> → <b className="text-success">{x.fix}</b>
                    <span className="block text-sm text-muted-foreground">{x.whyVi}</span>
                  </p>
                ))}
              </>
            )
          ) : (
            <p>{tr(result.status === "quota" ? "grammar.aiQuota" : "grammar.aiFailed")}</p>
          )}
        </div>
      )}
    </section>
  );
}
