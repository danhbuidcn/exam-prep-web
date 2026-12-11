"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { EditDialog } from "@/shared/ui";
import { Segmented } from "@/shared/ui";
import { Switch } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";

export type ImpSettings = { sound: boolean; prep: "0" | "30" | "60"; vi: boolean; hints: boolean };

const KEY = "ws-impromptu-settings";

const DEFAULTS: ImpSettings = { sound: true, prep: "60", vi: true, hints: false };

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
        aria-label={tr("writingSpeaking.settings")}
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full hover:bg-muted"
      >
        <SlidersHorizontal className="size-5" aria-hidden />
      </button>
      <EditDialog open={open} onOpenChange={setOpen} title={tr("writingSpeaking.settings")} closeLabel={tr("writingSpeaking.close")}>
        {row(
          tr("writingSpeaking.setSound"),
          <Switch checked={settings.sound} onCheckedChange={(v) => update({ sound: v })} aria-label={tr("writingSpeaking.setSound")} />,
        )}
        <div className="space-y-2 border-b py-3">
          <span className="text-sm">{tr("writingSpeaking.setPrep")}</span>
          <Segmented
            label={tr("writingSpeaking.setPrep")}
            value={settings.prep}
            full
            onChange={(v) => update({ prep: v })}
            options={[
              ["0", tr("writingSpeaking.prepOff")],
              ["30", tr("writingSpeaking.prep30")],
              ["60", tr("writingSpeaking.prep60")],
            ]}
          />
        </div>
        {row(
          tr("writingSpeaking.setVi"),
          <Switch checked={settings.vi} onCheckedChange={(v) => update({ vi: v })} aria-label={tr("writingSpeaking.setVi")} />,
        )}
        {row(
          tr("writingSpeaking.setHints"),
          <Switch checked={settings.hints} onCheckedChange={(v) => update({ hints: v })} aria-label={tr("writingSpeaking.setHints")} />,
        )}
        <p className="pt-2 text-xs text-muted-foreground">{tr("writingSpeaking.setLocal")}</p>
      </EditDialog>
    </>
  );
}
