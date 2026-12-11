"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { Button, Picker } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { ReplayPicker } from "./replay-picker";
import type { GapSetting, ReplaySetting } from "../model/use-sentence-player";
import type { DictationRun } from "../model/use-dictation-run";

const SPEEDS = ["0.5", "0.75", "1", "1.25", "1.5"];
const REPLAYS: ReplaySetting[] = ["0", "1", "2", "3", "inf"];
const GAPS: GapSetting[] = ["0.5", "1", "2", "3"];

export function PlayerBar({ d, reveal, locale }: { d: DictationRun; reveal: () => void; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { player, pending, revealed, settings, updateSettings, speed, setRate } = d;
  return player.error ? (
    <div role="alert" className="space-y-2 rounded-2xl border border-destructive/40 bg-destructive/8 p-4">
      <b className="block text-destructive">{tr("dictation.audioError")}</b>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="card" className="h-11" onClick={() => void player.play()}>
          {tr("dictation.retry")}
        </Button>
        <Button variant="ghost" className="h-11 text-destructive" disabled={pending} onClick={reveal}>
          {tr(revealed !== null ? "dictation.hideSentence" : "dictation.showSentence")}
        </Button>
      </div>
      {revealed !== null && <p lang="en">{revealed}</p>}
    </div>
  ) : (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted p-3">
      <Button
        className="h-12 gap-2 px-5 text-base font-bold"
        onClick={() => (player.playing ? player.stop() : void player.play())}
        aria-label={tr(player.playing ? "dictation.pause" : "dictation.play")}
      >
        {player.playing ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
        {tr(player.playing ? "dictation.pause" : "dictation.play")}
      </Button>
      <Button variant="card" className="h-11 gap-1.5 px-3" onClick={() => void player.play()}>
        <RotateCcw className="size-4" aria-hidden />
        {tr("dictation.replay")}
      </Button>
      <ReplayPicker
        className="ml-auto w-36"
        replay={settings.replay}
        gap={settings.gap}
        replayOptions={REPLAYS.map((v) => [
          v,
          v === "0" ? tr("dictation.replayOff") : v === "inf" ? tr("dictation.replayLoop") : fill(tr("dictation.replayTimes"), { n: v }),
        ])}
        gapOptions={GAPS.map((v) => [v, fill(tr("dictation.gapSeconds"), { n: v })])}
        label={tr("dictation.autoReplay")}
        gapLabel={tr("dictation.gap")}
        closeLabel={tr("dictation.close")}
        onReplay={(replay) => updateSettings({ replay })}
        onGap={(gap) => updateSettings({ gap })}
      />
      <Picker
        className="w-24"
        label={tr("dictation.speed")}
        value={speed}
        options={SPEEDS.map((v) => [v, `${v}×`])}
        onChange={(v) => setRate(Number(v))}
      />
    </div>
  );
}
