"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { ShadowKind, ShadowLesson } from "@exam-prep/core";
import { foldText } from "@exam-prep/shared";
import { t, type Locale } from "@exam-prep/i18n";
import { CEFR_LEVELS, useLocalState } from "@/features/shadowing";

export const KINDS: ShadowKind[] = ["news", "conversation", "story", "lesson", "pronunciation", "speaking_mock"];
export type Tab = "all" | ShadowKind | "saved";
export const TABS: Tab[] = ["all", ...KINDS, "saved", "user"];
export const PAGE = 24;

export function useShadowingFilters(items: ShadowLesson[], locale: Locale) {
  const tr = (key: string) => t(locale, key);
  const params = useSearchParams();
  const router = useRouter();
  const tab = (TABS as string[]).includes(params.get("kind") ?? "") ? (params.get("kind") as Tab) : "all";
  const q = (params.get("q") ?? "").slice(0, 60);
  const short = params.get("short") === "1";
  const sort = params.get("sort") ?? "new";
  const part = params.get("part") ?? "all";
  const topic = params.get("topic") ?? "all";
  const [savedLevel, setSavedLevel] = useLocalState<string>("shadowing:level", "all");
  const level = params.get("level") ?? savedLevel;
  const [saved, setSaved] = useLocalState<string[]>("shadowing:saved", []);
  const [shown, setShown] = useState(PAGE);
  const categories = useMemo(() => [...new Set(items.map((x) => x.category).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [items]);

  const go = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(`/ielts/shadowing${qs ? `?${qs}` : ""}`, { scroll: false });
  };
  const tabHref = (k: Tab) => {
    const next = new URLSearchParams();
    if (k !== "all") next.set("kind", k);
    if (params.get("level")) next.set("level", params.get("level")!);
    if (q) next.set("q", q);
    const qs = next.toString();
    return `/ielts/shadowing${qs ? `?${qs}` : ""}`;
  };

  const counts = useMemo(() => {
    const n: Record<string, number> = { all: items.length, saved: saved.filter((id) => items.some((x) => x.id === id)).length };
    for (const x of items) n[x.kind] = (n[x.kind] ?? 0) + 1;
    return n;
  }, [items, saved]);

  const list = useMemo(() => {
    const key = foldText(q);
    const out = items.filter((x) => {
      if (tab === "saved" ? !saved.includes(x.id) : tab !== "all" && x.kind !== tab) return false;
      if (level !== "all" && x.cefr !== level) return false;
      if (topic !== "all" && x.category !== topic) return false;
      if (short && x.seconds > 300) return false;
      if (part !== "all" && String(x.part) !== part) return false;
      if (key && !foldText(`${x.title} ${x.category}`).includes(key)) return false;
      return true;
    });
    if (sort === "short") out.sort((a, b) => a.seconds - b.seconds);
    else if (sort === "level") out.sort((a, b) => CEFR_LEVELS.indexOf(a.cefr) - CEFR_LEVELS.indexOf(b.cefr));
    return out;
  }, [items, tab, saved, level, topic, short, part, q, sort]);

  const viewKey = [tab, level, topic, short, part, q, sort].join("|");
  useEffect(() => setShown(PAGE), [viewKey]);

  const toggleSave = (x: ShadowLesson) => {
    const on = saved.includes(x.id);
    setSaved(on ? saved.filter((id) => id !== x.id) : [...saved, x.id]);
    toast(tr(on ? "shadowing.unsaved" : "shadowing.saved"));
  };

  const playerQuery = () => {
    const next = new URLSearchParams();
    if (tab !== "all") next.set("kind", tab);
    if (params.get("level")) next.set("level", params.get("level")!);
    const qs = next.toString();
    return qs ? `?${qs}` : "";
  };

  return {
    tab,
    q,
    short,
    sort,
    part,
    topic,
    level,
    setSavedLevel,
    saved,
    shown,
    setShown,
    categories,
    go,
    tabHref,
    counts,
    list,
    toggleSave,
    playerQuery,
  };
}
