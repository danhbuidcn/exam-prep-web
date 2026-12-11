"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/ui";
import { DialogActions, EditDialog } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export function ScopeDialog({
  kind,
  testId,
  title,
  subtitle,
  closeHref,
  resume,
  locale,
}: {
  kind: "writing" | "speaking";
  testId: string;
  title: string;
  subtitle: string;
  closeHref: string;
  resume?: { parts: number[]; answered: number } | null;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const all = kind === "writing" ? [1, 2] : [1, 2, 3];
  const [sel, setSel] = useState<number[]>(all);
  const [going, setGoing] = useState(false);
  const full = sel.length === all.length;
  const opts =
    kind === "writing"
      ? [
          [1, "Task 1", tr("writingSpeaking.task1Sub")],
          [2, "Task 2", tr("writingSpeaking.task2Sub")],
        ]
      : [
          [1, "Part 1", tr("writingSpeaking.part1Sub")],
          [2, "Part 2", tr("writingSpeaking.part2Sub")],
          [3, "Part 3", tr("writingSpeaking.part3Sub")],
        ];
  const info = !sel.length
    ? { text: tr(kind === "writing" ? "writingSpeaking.scopeNone" : "writingSpeaking.sScopeNone"), tone: "bad" }
    : full
      ? { text: tr(kind === "writing" ? "writingSpeaking.scopeFull" : "writingSpeaking.sScopeFull"), tone: "ok" }
      : { text: tr(kind === "writing" ? "writingSpeaking.scopePart" : "writingSpeaking.sScopePart"), tone: "" };
  const href = (parts: number[]) =>
    kind === "writing"
      ? `/ielts/writing/${testId}${parts.length === 2 ? "" : `?task=${parts[0]}`}`
      : `/ielts/speaking/${testId}?parts=${parts.join(",")}`;
  const go = (parts: number[]) => {
    setGoing(true);
    router.push(href(parts));
  };
  const startLabel = full
    ? tr("writingSpeaking.start")
    : kind === "writing"
      ? tr("writingSpeaking.practicePart")
      : fill(tr("writingSpeaking.practiceParts"), { n: sel.length });

  return (
    <EditDialog
      open
      onOpenChange={(o) => !o && router.replace(closeHref, { scroll: false })}
      title={title}
      closeLabel={tr("writingSpeaking.close")}
    >
      <p className="text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-3 space-y-2">
        {opts.map(([n, label, sub]) => (
          <label
            key={n as number}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 hover:bg-muted/60"
          >
            <input
              type="checkbox"
              className="size-5 accent-[var(--primary)]"
              checked={sel.includes(n as number)}
              onChange={(e) => setSel((s) => (e.target.checked ? [...s, n as number].sort() : s.filter((x) => x !== n)))}
            />
            <span>
              <b className="block text-sm">{label}</b>
              <span className="text-xs text-muted-foreground">{sub}</span>
            </span>
          </label>
        ))}
      </div>
      <p
        className={cn(
          "mt-3 rounded-xl px-3 py-2 text-sm",
          info.tone === "ok"
            ? "bg-primary/10 text-primary-text"
            : info.tone === "bad"
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-muted-foreground",
        )}
      >
        {info.text}
      </p>
      <DialogActions>
        <Button type="button" variant="card" size="form" onClick={() => router.replace(closeHref, { scroll: false })}>
          {tr("writingSpeaking.cancel")}
        </Button>
        {resume && resume.answered > 0 && (
          <Button type="button" variant="card" size="form" disabled={going} onClick={() => go(resume.parts)}>
            {tr("writingSpeaking.continue")}
          </Button>
        )}
        <Button type="button" size="form" className="font-bold" disabled={!sel.length || going} onClick={() => go(sel)}>
          {startLabel}
        </Button>
      </DialogActions>
    </EditDialog>
  );
}
