"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import type { PaceChoices } from "@exam-prep/core";
import { PaceOptions } from "@/components/road/pace-options";
import { btnPrimary } from "@/components/plan/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { savePaceAction } from "../api/pace-actions";

export function PaceForm({ choices, locale, from }: { choices: PaceChoices; locale: Locale; from: "account" | "road" }) {
  const router = useRouter();
  const [pace, setPace] = useState<number>(choices.current);
  const [pending, start] = useTransition();
  const back =
    from === "account"
      ? { href: "/settings", label: t(locale, "pace.back") }
      : { href: "/ielts/plan/today", label: t(locale, "day.tabToday") };
  const save = () =>
    start(async () => {
      if (await savePaceAction(pace)) {
        toast.success(fill(t(locale, "pace.saved"), { n: pace }));
        router.push(back.href);
      } else toast.error(t(locale, "pace.saveError"));
    });
  return (
    <div className="flex max-w-[880px] flex-col gap-4 xl:max-w-[1200px]" data-testid="pace-page">
      <Link href={back.href} className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-semibold text-primary">
        <ChevronLeft className="size-4" aria-hidden />
        {back.label}
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t(locale, "pace.title")}</h1>
        <p className="text-sm text-muted-foreground">{t(locale, "pace.sub")}</p>
      </header>
      <PaceOptions
        className="xl:grid xl:grid-cols-3"
        locale={locale}
        value={pace}
        onChange={setPace}
        options={choices.choices.map((c) => ({ pace: c.pace, detail: { hours: c.hours, finishOn: c.finishOn } }))}
      />
      <p className="text-sm text-muted-foreground">{t(locale, "pace.rule")}</p>
      <button
        type="button"
        onClick={save}
        disabled={pending}
        className={cn(btnPrimary, "h-14 w-full text-base xl:ml-auto xl:w-80")}
        data-testid="pace-save"
      >
        {fill(t(locale, "pace.save"), { n: pace })}
      </button>
    </div>
  );
}
