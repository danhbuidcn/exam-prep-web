"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle, Zap } from "lucide-react";
import { ImpromptuTabs } from "./impromptu-tabs";
import { RecentImpromptu } from "./recent-impromptu";
import { toast } from "sonner";
import { writingSpeakingApiAction } from "@/shared/api";
import { Segmented } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { ImpromptuHistory, SpinResult } from "@/features/writing-speaking";
import { WsHeader, outlineBtn, primaryBtn } from "@/features/writing-speaking";
import { SettingsButton, useImpSettings } from "./impromptu-settings";

const CATS: Record<number, string[]> = {
  1: ["random", "daily_life", "people", "travel_places", "work_money", "tech_media", "study"],
  2: ["random", "person", "place", "object", "event", "activity"],
  3: ["random", "daily_life", "people", "travel_places", "work_money", "tech_media", "study"],
};

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {}
}

export function ImpromptuHome({
  locale,
  openSettings,
  recent = [],
}: {
  locale: Locale;
  openSettings?: boolean;
  recent?: ImpromptuHistory;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [settings, update] = useImpSettings();
  const [part, setPart] = useState<"1" | "2" | "3">("1");
  const [cat, setCat] = useState("random");
  const [spinning, setSpinning] = useState(false);
  const [topic, setTopic] = useState<SpinResult | null>(null);
  const [starting, setStarting] = useState(false);
  const [exits, setExits] = useState(0);

  const spin = async () => {
    setSpinning(true);
    setTopic(null);
    if (settings.sound) beep();
    try {
      const [res] = await Promise.all([
        writingSpeakingApiAction<SpinResult>("GET", `/ielts/impromptu/spin?part=${part}${cat !== "random" ? `&category=${cat}` : ""}`),
        new Promise((r) => setTimeout(r, 900)),
      ]);
      setTopic(res);
    } catch {
      toast.error(tr("writingSpeaking.empty"));
    } finally {
      setSpinning(false);
    }
  };
  const begin = async () => {
    if (!topic) return;
    setStarting(true);
    try {
      const { attemptId } = await writingSpeakingApiAction<{ attemptId: string }>("POST", "/ielts/impromptu/attempts", {
        promptId: topic.id,
      });
      router.push(`/ielts/impromptu/run/${attemptId}`);
    } catch {
      setStarting(false);
      toast.error(tr("writingSpeaking.submitFailed"));
    }
  };

  return (
    <div className="min-h-screen">
      <WsHeader
        exit={{
          label: tr("writingSpeaking.list"),
          onClick: () => {
            if (topic && exits === 0) {
              setTopic(null);
              setExits(1);
            } else router.push("/ielts/dashboard");
          },
        }}
        title={tr("writingSpeaking.impTitle")}
      >
        <SettingsButton settings={settings} update={update} locale={locale} initialOpen={openSettings} />
      </WsHeader>
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-5">
          <ImpromptuTabs active="practice" locale={locale} />
          <p className="text-sm text-muted-foreground">{tr("writingSpeaking.impDesc")}</p>
          <Segmented
            label="Part"
            value={part}
            full
            onChange={(v) => {
              setPart(v);
              setCat("random");
              setTopic(null);
            }}
            options={[
              ["1", "Part 1"],
              ["2", "Part 2"],
              ["3", "Part 3"],
            ]}
          />
          <div role="group" aria-label={tr("writingSpeaking.category")} className="flex flex-wrap gap-2">
            {CATS[Number(part)].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => {
                  setCat(c);
                  setTopic(null);
                }}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm",
                  cat === c ? "border-primary bg-primary/10 font-medium text-primary-text" : "bg-card hover:bg-muted",
                )}
              >
                {c === "random" ? tr("writingSpeaking.catRandom") : tr(`writingSpeaking.cat.${c}`)}
              </button>
            ))}
          </div>
          <section className="flex min-h-64 flex-col lg:min-h-96 items-center justify-center gap-4 rounded-3xl border bg-card p-6 text-center">
            {spinning ? (
              <>
                <Shuffle className="size-10 animate-spin text-primary-text [animation-duration:900ms]" aria-hidden />
                <p className="text-muted-foreground" role="status">
                  {tr("writingSpeaking.spinning")}
                </p>
              </>
            ) : topic ? (
              <>
                <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">
                  Part {topic.part}
                  {topic.category ? ` · ${tr(`writingSpeaking.cat.${topic.category}`)}` : ""}
                </span>
                <p className="text-2xl font-semibold">{topic.title}</p>
                {topic.cue && (
                  <ul className="list-disc pl-5 text-left text-sm text-muted-foreground">
                    {topic.cue.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" className={primaryBtn} disabled={starting} onClick={() => void begin()}>
                    <Zap className="size-4" aria-hidden />
                    {tr("writingSpeaking.start")}
                  </button>
                  <button type="button" className={outlineBtn} onClick={() => void spin()}>
                    {tr("writingSpeaking.spinAgain")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Zap className="size-10 text-primary-text" aria-hidden />
                <p className="text-muted-foreground">{tr("writingSpeaking.pressSpin")}</p>
                <button type="button" className={cn(primaryBtn, "h-14 min-w-40 text-base")} onClick={() => void spin()}>
                  <Shuffle className="size-5" aria-hidden />
                  {tr("writingSpeaking.spin")}
                </button>
              </>
            )}
          </section>
        </div>
        <RecentImpromptu recent={recent} locale={locale} />
      </div>
    </div>
  );
}
