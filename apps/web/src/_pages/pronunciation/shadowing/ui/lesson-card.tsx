import Link from "next/link";
import { BookOpen, Bookmark, Download, Globe, Headphones, Mic, PenLine, Volume2, type LucideIcon } from "lucide-react";
import type { ShadowKind, ShadowLesson } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { mmss } from "@/features/shadowing";
import { DeleteOwnButton } from "./own-audio-form";

const ICON: Record<ShadowKind, LucideIcon> = {
  news: Globe,
  conversation: Headphones,
  story: BookOpen,
  lesson: PenLine,
  pronunciation: Volume2,
  speaking_mock: Mic,
  user: Download,
};
const TINT: Record<ShadowKind, string> = {
  news: "var(--skill-l)",
  conversation: "var(--skill-s)",
  story: "var(--skill-r)",
  lesson: "var(--skill-w)",
  pronunciation: "var(--primary-text)",
  speaking_mock: "var(--skill-s)",
  user: "var(--primary-text)",
};

export function LessonCard({
  item,
  locale,
  own,
  saved,
  onSave,
  href,
}: {
  item: ShadowLesson;
  locale: Locale;
  own: boolean;
  saved: boolean;
  onSave: () => void;
  href: string;
}) {
  const tr = (key: string) => t(locale, key);
  const Icon = ICON[item.kind];
  return (
    <article className="relative overflow-hidden rounded-2xl border bg-card" style={{ ["--k" as string]: TINT[item.kind] }}>
      <Link href={href} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span
          className="relative flex h-24 items-center justify-center text-[var(--k)]"
          style={{ background: "color-mix(in srgb, var(--k) 14%, var(--card))" }}
        >
          <Icon className="size-8" aria-hidden />
          {item.cefr && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-foreground">
              {item.cefr}
            </span>
          )}
          <span className="absolute bottom-2 right-2.5 rounded-md bg-foreground/80 px-1.5 text-xs font-semibold tabular-nums text-background">
            {mmss(item.seconds)}
          </span>
        </span>
        <span className="flex min-h-[84px] flex-col gap-1 p-3.5">
          <b className="line-clamp-2 text-[15px] leading-snug">{item.title}</b>
          <small className="mt-auto truncate text-xs text-muted-foreground">
            {[fill(tr("shadowing.sentences"), { n: item.sentences }), item.category].filter(Boolean).join(" · ")}
          </small>
        </span>
      </Link>
      <button
        type="button"
        onClick={onSave}
        aria-pressed={saved}
        aria-label={fill(tr(saved ? "shadowing.unsave" : "shadowing.save"), { name: item.title })}
        className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full bg-card/95 text-muted-foreground shadow-sm hover:text-primary-text"
      >
        <Bookmark className={cn("size-[18px]", saved && "fill-current text-primary-text")} aria-hidden />
      </button>
      {own && <DeleteOwnButton id={item.id} name={item.title} locale={locale} />}
    </article>
  );
}

export function Empty({ icon: Icon, title, desc, action }: { icon: LucideIcon; title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-3xl border bg-card px-6 py-14 text-center">
      <Icon className="size-8 text-muted-foreground" aria-hidden />
      <p className="text-lg font-semibold">{title}</p>
      {desc && <p className="max-w-md text-sm text-muted-foreground">{desc}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
