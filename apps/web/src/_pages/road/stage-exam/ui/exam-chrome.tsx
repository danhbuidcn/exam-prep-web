import Link from "next/link";
import { ChevronLeft, Clock } from "lucide-react";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

export const EXAM_BACK = "/ielts/plan";
const btn = "inline-flex h-14 w-full items-center justify-center gap-2 rounded-full text-base font-semibold disabled:opacity-50";
export const btnPri = cn(btn, "bg-primary text-primary-foreground hover:bg-primary/85");
export const btnOut = cn(btn, "border bg-card hover:bg-muted");
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function ExamTop({ title, timer, inQuestion, locale }: { title: string; timer?: number; inQuestion: boolean; locale: Locale }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-card px-4">
      <Link href={EXAM_BACK} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold" data-testid="exam-exit">
        <ChevronLeft className="size-[18px]" aria-hidden />
        {t(locale, inQuestion ? "exam.exit" : "exam.back")}
      </Link>
      <span className="min-w-0 flex-1 truncate text-center text-sm font-semibold">{title}</span>
      {timer != null ? (
        <span
          className="inline-flex items-center gap-1 text-sm font-semibold tabular-nums"
          aria-label={t(locale, "exam.timeLeft")}
          data-testid="exam-timer"
        >
          <Clock className="size-4" aria-hidden />
          {clock(timer)}
        </span>
      ) : (
        <span className="w-16" />
      )}
    </header>
  );
}
