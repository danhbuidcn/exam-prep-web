"use client";

import Link from "next/link";
import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ChevronLeft, Clock, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { writingSpeakingApiAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, primaryBtn } from "./writing-speaking-header";

export const band = (b: number) => Number(b).toFixed(1);

export function BackLink({ locale }: { locale: Locale }) {
  return (
    <Link href="/ielts/feedback" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" aria-hidden />
      {t(locale, "s4.feedbackBack")}
    </Link>
  );
}

export function Poller({ path, active }: { path: string; active: boolean }) {
  const router = useRouter();
  const busy = useRef(false);
  useEffect(() => {
    if (!active) return;
    const run = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        await writingSpeakingApiAction("POST", path);
        router.refresh();
      } catch {
      } finally {
        busy.current = false;
      }
    };
    void run();
    const id = setInterval(run, 15_000);
    return () => clearInterval(id);
  }, [active, path, router]);
  return null;
}

export function StateCard({
  state,
  locale,
  reason,
  regrade,
  extra,
}: {
  state: "grading" | "quota" | "nokey" | "failed" | "waiting_whisper" | "none" | "too_short";
  locale: Locale;
  reason?: string | null;
  regrade?: { path: string; body?: unknown };
  extra?: React.ReactNode;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [pending, start] = useTransition();
  const title =
    state === "grading"
      ? tr("s4.grading")
      : state === "quota"
        ? tr("s4.quotaTitle")
        : state === "nokey"
          ? tr("s4.noKeyTitle")
          : state === "failed"
            ? fill(tr("s4.failedTitle"), { reason: tr(`s4.reason.${reason ?? "unknown"}`) })
            : state === "waiting_whisper"
              ? tr("s4.waitWhisperTitle")
              : state === "none"
                ? tr("s4.noneTitle")
                : tr("s4.shortTitle");
  const hint =
    state === "grading"
      ? tr("s4.gradingHint")
      : state === "quota"
        ? tr("s4.quotaHint")
        : state === "nokey"
          ? tr("s4.noKeyHint")
          : state === "waiting_whisper"
            ? tr("s4.waitWhisperHint")
            : state === "none"
              ? tr("s4.noneHint")
              : null;
  const Icon = state === "grading" ? Clock : AlertTriangle;
  return (
    <section
      role="status"
      className={cn(card, "flex flex-col items-center gap-3 py-8 text-center", state === "failed" && "border-destructive/40")}
    >
      <Icon
        className={cn(
          "size-8",
          state === "grading" ? "animate-pulse text-primary-text" : state === "failed" ? "text-destructive" : "text-warning",
        )}
        aria-hidden
      />
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="max-w-lg text-sm text-muted-foreground">{hint}</p>}
      {state === "waiting_whisper" && <code className="rounded-lg bg-muted px-3 py-1.5 text-xs">{tr("s4.whisperCmd")}</code>}
      {extra}
      {state === "failed" && regrade && (
        <button
          type="button"
          className={primaryBtn}
          disabled={pending}
          onClick={() =>
            start(async () => {
              try {
                await writingSpeakingApiAction("POST", regrade.path, regrade.body);
                toast.success(tr("s4.regradeSent"));
                router.refresh();
              } catch {
                toast.error(tr("s4.checkFailed"));
              }
            })
          }
        >
          <RotateCcw className="size-4" aria-hidden />
          {tr("s4.regrade")}
        </button>
      )}
    </section>
  );
}
