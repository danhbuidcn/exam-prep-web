"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EditDialog } from "@/shared/ui";
import { Segmented } from "@/shared/ui";
import { learningApiAction } from "@/shared/api";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { SrsSettings, SrsSettingsWithAi } from "../model/vocab-types";

type Exercise = SrsSettings["exercises"][number];
const EXERCISES: Exercise[] = ["flip", "choice", "typing", "sentence"];
const RECOGNITION_ONLY: Exercise[] = ["flip", "choice"];

export function SrsSettingsDialog({
  open,
  onOpenChange,
  locale,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const [settings, setSettings] = useState<SrsSettingsWithAi | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    learningApiAction<SrsSettingsWithAi>("GET", "/ielts/vocab/settings")
      .then((s) => alive && (setSettings(s), setError(false)))
      .catch(() => alive && toast.error(tr("vocab.failed")));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const update = async (next: SrsSettings) => {
    if (!settings) return;
    const exercises = next.mode === "recognition" ? next.exercises.filter((e) => RECOGNITION_ONLY.includes(e)) : next.exercises;
    setSettings({ ...settings, ...next, exercises });
    if (!exercises.length) {
      setError(true);
      return;
    }
    setError(false);
    try {
      await learningApiAction("PUT", "/ielts/vocab/settings", { mode: next.mode, batch: next.batch, exercises }, "/ielts/vocab");
    } catch {
      toast.error(tr("vocab.failed"));
    }
  };

  return (
    <EditDialog open={open} onOpenChange={onOpenChange} title={tr("vocab.settings")} closeLabel={tr("vocab.close")}>
      {settings && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">{tr("vocab.set.mode")}</p>
          <Segmented
            full
            label={tr("vocab.set.mode")}
            value={settings.mode}
            options={(["recognition", "production", "mixed"] as const).map((m) => [m, tr(`vocab.mode.${m}`)])}
            onChange={(mode) => update({ ...settings, mode })}
          />
          <p className="text-sm font-medium">{tr("vocab.set.batch")}</p>
          <Segmented
            full
            label={tr("vocab.set.batch")}
            value={String(settings.batch)}
            options={[
              ["20", "20"],
              ["40", "40"],
              ["50", "50"],
              ["0", tr("vocab.set.all")],
            ]}
            onChange={(v) => update({ ...settings, batch: Number(v) })}
          />
          <p className="text-sm font-medium">{tr("vocab.set.exercises")}</p>
          <div className="flex flex-col">
            {EXERCISES.map((ex) => {
              const disabled =
                (settings.mode === "recognition" && !RECOGNITION_ONLY.includes(ex)) || (ex === "sentence" && !settings.aiAvailable);
              const on = settings.exercises.includes(ex) && !disabled;
              return (
                <label key={ex} className={cn("flex min-h-11 items-center gap-3 text-sm", disabled && "opacity-50")}>
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={on}
                    disabled={disabled}
                    onChange={(e) =>
                      update({
                        ...settings,
                        exercises: e.target.checked ? [...settings.exercises, ex] : settings.exercises.filter((x) => x !== ex),
                      })
                    }
                  />
                  {tr(`vocab.ex.${ex}`)}
                  {ex === "sentence" && ` ${tr("vocab.set.ai")}`}
                </label>
              );
            })}
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {tr("vocab.set.needOne")}
            </p>
          )}
          <p className="text-xs text-muted-foreground">{tr("vocab.set.note")}</p>
        </div>
      )}
    </EditDialog>
  );
}
