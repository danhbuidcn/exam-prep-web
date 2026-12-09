"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DialogActions, EditDialog } from "@/components/ui/edit-dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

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
          [1, "Task 1", tr("s4.task1Sub")],
          [2, "Task 2", tr("s4.task2Sub")],
        ]
      : [
          [1, "Part 1", tr("s4.part1Sub")],
          [2, "Part 2", tr("s4.part2Sub")],
          [3, "Part 3", tr("s4.part3Sub")],
        ];
  const info = !sel.length
    ? { text: tr(kind === "writing" ? "s4.scopeNone" : "s4.sScopeNone"), tone: "bad" }
    : full
      ? { text: tr(kind === "writing" ? "s4.scopeFull" : "s4.sScopeFull"), tone: "ok" }
      : { text: tr(kind === "writing" ? "s4.scopePart" : "s4.sScopePart"), tone: "" };
  const href = (parts: number[]) =>
    kind === "writing"
      ? `/ielts/writing/${testId}${parts.length === 2 ? "" : `?task=${parts[0]}`}`
      : `/ielts/speaking/${testId}?parts=${parts.join(",")}`;
  const go = (parts: number[]) => {
    setGoing(true);
    router.push(href(parts));
  };
  const startLabel = full ? tr("s4.start") : kind === "writing" ? tr("s4.practicePart") : fill(tr("s4.practiceParts"), { n: sel.length });

  return (
    <EditDialog open onOpenChange={(o) => !o && router.replace(closeHref, { scroll: false })} title={title} closeLabel={tr("s4.close")}>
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
          {tr("s4.cancel")}
        </Button>
        {resume && resume.answered > 0 && (
          <Button type="button" variant="card" size="form" disabled={going} onClick={() => go(resume.parts)}>
            {tr("s4.continue")}
          </Button>
        )}
        <Button type="button" size="form" className="font-bold" disabled={!sel.length || going} onClick={() => go(sel)}>
          {startLabel}
        </Button>
      </DialogActions>
    </EditDialog>
  );
}
