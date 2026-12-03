"use client";

import { useState, useSyncExternalStore } from "react";
import { ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, type Locale } from "@/lib/i18n";

const key = (slug: string) => `guide-helpful:${slug}`;
const noop = () => () => {};

/** "Was this page helpful?": the answer stays on this device only (local storage), nothing is sent. */
export function Helpful({ slug, locale }: { slug: string; locale: Locale }) {
  const saved = useSyncExternalStore(noop, () => localStorage.getItem(key(slug)), () => "");
  const [vote, setVote] = useState<string | null>(null);
  const answer = vote ?? saved;
  const choose = (value: "yes" | "no") => {
    try { localStorage.setItem(key(slug), value); } catch { /* private mode: the thanks still shows */ }
    setVote(value);
  };
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
      <b className="text-sm">{t(locale, "guideHelpful")}</b>
      {answer ? (
        <span role="status" className="text-sm text-muted-foreground">{t(locale, "guideThanks")}</span>
      ) : (
        <span className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => choose("yes")}><ThumbsUpIcon aria-hidden />{t(locale, "guideYes")}</Button>
          <Button type="button" variant="outline" onClick={() => choose("no")}><ThumbsDownIcon aria-hidden />{t(locale, "guideNo")}</Button>
        </span>
      )}
    </div>
  );
}
