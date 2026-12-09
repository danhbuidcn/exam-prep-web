"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shuffle, SlidersHorizontal, Zap } from "lucide-react";
import { ImpromptuTabs } from "./impromptu-tabs";
import { toast } from "sonner";
import { s4Action } from "@/shared/api";
import { EditDialog } from "@/components/ui/edit-dialog";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { SpeakingScreen } from "@/components/ws/speaking-screen";
import type { ImpromptuHistory, SpeakingTaking, SpinResult } from "@/components/ws/types";
import { band } from "@/components/ws/result-parts";
import { WsHeader, outlineBtn, primaryBtn } from "@/components/ws/ws-header";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

export type ImpSettings = { sound: boolean; prep: "0" | "30" | "60"; vi: boolean; hints: boolean };
const KEY = "ws-impromptu-settings";
const DEFAULTS: ImpSettings = { sound: true, prep: "60", vi: true, hints: false };
const CATS: Record<number, string[]> = {
  1: ["random", "daily_life", "people", "travel_places", "work_money", "tech_media", "study"],
  2: ["random", "person", "place", "object", "event", "activity"],
  3: ["random", "daily_life", "people", "travel_places", "work_money", "tech_media", "study"],
};

export function useImpSettings(): [ImpSettings, (patch: Partial<ImpSettings>) => void] {
  const [s, setS] = useState<ImpSettings>(DEFAULTS);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {}
  }, []);
  const update = (patch: Partial<ImpSettings>) =>
    setS((cur) => {
      const next = { ...cur, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  return [s, update];
}

export function SettingsButton({
  settings,
  update,
  locale,
  initialOpen = false,
}: {
  settings: ImpSettings;
  update: (p: Partial<ImpSettings>) => void;
  locale: Locale;
  initialOpen?: boolean;
}) {
  const tr = (key: string) => t(locale, key);
  const [open, setOpen] = useState(initialOpen);
  const row = (label: string, control: React.ReactNode) => (
    <div className="flex min-h-12 items-center justify-between gap-3 border-b py-2 last:border-0">
      <span className="text-sm">{label}</span>
      {control}
    </div>
  );
  return (
    <>
      <button
        type="button"
        aria-label={tr("s4.settings")}
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full hover:bg-muted"
      >
        <SlidersHorizontal className="size-5" aria-hidden />
      </button>
      <EditDialog open={open} onOpenChange={setOpen} title={tr("s4.settings")} closeLabel={tr("s4.close")}>
        {row(
          tr("s4.setSound"),
          <Switch checked={settings.sound} onCheckedChange={(v) => update({ sound: v })} aria-label={tr("s4.setSound")} />,
        )}
        <div className="space-y-2 border-b py-3">
          <span className="text-sm">{tr("s4.setPrep")}</span>
          <Segmented
            label={tr("s4.setPrep")}
            value={settings.prep}
            full
            onChange={(v) => update({ prep: v })}
            options={[
              ["0", tr("s4.prepOff")],
              ["30", tr("s4.prep30")],
              ["60", tr("s4.prep60")],
            ]}
          />
        </div>
        {row(tr("s4.setVi"), <Switch checked={settings.vi} onCheckedChange={(v) => update({ vi: v })} aria-label={tr("s4.setVi")} />)}
        {row(
          tr("s4.setHints"),
          <Switch checked={settings.hints} onCheckedChange={(v) => update({ hints: v })} aria-label={tr("s4.setHints")} />,
        )}
        <p className="pt-2 text-xs text-muted-foreground">{tr("s4.setLocal")}</p>
      </EditDialog>
    </>
  );
}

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
        s4Action<SpinResult>("GET", `/ielts/impromptu/spin?part=${part}${cat !== "random" ? `&category=${cat}` : ""}`),
        new Promise((r) => setTimeout(r, 900)),
      ]);
      setTopic(res);
    } catch {
      toast.error(tr("s4.empty"));
    } finally {
      setSpinning(false);
    }
  };
  const begin = async () => {
    if (!topic) return;
    setStarting(true);
    try {
      const { attemptId } = await s4Action<{ attemptId: string }>("POST", "/ielts/impromptu/attempts", { promptId: topic.id });
      router.push(`/ielts/impromptu/run/${attemptId}`);
    } catch {
      setStarting(false);
      toast.error(tr("s4.submitFailed"));
    }
  };

  return (
    <div className="min-h-screen">
      <WsHeader
        exit={{
          label: tr("s4.list"),
          onClick: () => {
            if (topic && exits === 0) {
              setTopic(null);
              setExits(1);
            } else router.push("/ielts/dashboard");
          },
        }}
        title={tr("s4.impTitle")}
      >
        <SettingsButton settings={settings} update={update} locale={locale} initialOpen={openSettings} />
      </WsHeader>
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-5">
          <ImpromptuTabs active="practice" locale={locale} />
          <p className="text-sm text-muted-foreground">{tr("s4.impDesc")}</p>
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
          <div role="group" aria-label={tr("s4.category")} className="flex flex-wrap gap-2">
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
                {c === "random" ? tr("s4.catRandom") : tr(`s4.cat.${c}`)}
              </button>
            ))}
          </div>
          <section className="flex min-h-64 flex-col lg:min-h-96 items-center justify-center gap-4 rounded-3xl border bg-card p-6 text-center">
            {spinning ? (
              <>
                <Shuffle className="size-10 animate-spin text-primary-text [animation-duration:900ms]" aria-hidden />
                <p className="text-muted-foreground" role="status">
                  {tr("s4.spinning")}
                </p>
              </>
            ) : topic ? (
              <>
                <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">
                  Part {topic.part}
                  {topic.category ? ` · ${tr(`s4.cat.${topic.category}`)}` : ""}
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
                    {tr("s4.start")}
                  </button>
                  <button type="button" className={outlineBtn} onClick={() => void spin()}>
                    {tr("s4.spinAgain")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Zap className="size-10 text-primary-text" aria-hidden />
                <p className="text-muted-foreground">{tr("s4.pressSpin")}</p>
                <button type="button" className={cn(primaryBtn, "h-14 min-w-40 text-base")} onClick={() => void spin()}>
                  <Shuffle className="size-5" aria-hidden />
                  {tr("s4.spin")}
                </button>
              </>
            )}
          </section>
        </div>
        <aside aria-label={tr("s4.recent")} className="min-w-0 space-y-2 lg:sticky lg:top-20">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{tr("s4.recent")}</h2>
            <Link
              href="/ielts/impromptu/history"
              className="inline-flex min-h-9 items-center text-sm font-medium text-primary-text hover:underline"
            >
              {tr("s4.history")}
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">{tr("s4.histEmpty")}</p>
          ) : (
            <ul className="space-y-2">
              {recent.map((x) => (
                <li key={x.id}>
                  <Link
                    href={x.status === "recording" ? `/ielts/impromptu/run/${x.id}` : `/ielts/feedback/speaking/${x.id}`}
                    className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 hover:border-primary/50"
                  >
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-sm">{x.topic}</b>
                      <span className="text-xs text-muted-foreground">
                        {new Date(x.createdAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: DEFAULT_TIMEZONE })} ·
                        Part {x.part}
                      </span>
                    </span>
                    {x.band !== null ? (
                      <b className="text-sm tabular-nums">{band(x.band)}</b>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {x.status === "recording" ? tr("s4.unfinished") : tr("s4.st.grading")}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}

export function ImpromptuRun({ data, locale }: { data: SpeakingTaking; locale: Locale }) {
  const [settings, update] = useImpSettings();
  return (
    <SpeakingScreen
      data={data}
      locale={locale}
      exitHref="/ielts/impromptu"
      impromptu={{
        prepSeconds: Number(settings.prep),
        showHints: settings.hints,
        settingsSlot: <SettingsButton settings={settings} update={update} locale={locale} />,
      }}
    />
  );
}
