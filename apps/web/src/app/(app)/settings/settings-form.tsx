"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { BellIcon, ChevronRightIcon, PaletteIcon, RotateCcwIcon, SparklesIcon, TargetIcon } from "lucide-react";
import { validationMessages, todayInTimezone, type Profile } from "@exam-prep/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Picker } from "@/components/ui/picker";
import { DatePicker } from "@/components/ui/date-picker";
import { Segmented } from "@/components/ui/segmented";
import { PageTitle, SectionCard, SettingRow } from "@/components/ui/section-card";
import { applyTheme } from "@/components/shell/theme-toggle";
import { setLocaleAction, setProgramAction, setThemeAction } from "@/components/shell/actions";
import { cn } from "@/lib/utils";
import { t, type Locale } from "@/lib/i18n";
import type { Program } from "@/lib/nav";
import { draftFromProfile, validateSettings, type SettingsDraft, type SettingsErrors, type SettingsField } from "@/lib/settings";
import { pauseStudy, saveSettings, setVoiceConsent } from "./actions";
import { SettingsList } from "./settings-list";
import {
  BAND_OPTIONS, PAUSE_DAYS, SKILLS, bandValue, localeOptions, moduleOptions, programOptions, themeOptions, timezoneOptions,
} from "./options";

type Theme = "system" | "light" | "dark";
const inputClass = "h-12 rounded-lg bg-card px-3 dark:bg-card";

/** Settings page: cards with one Save button from 768px up, a list that saves each field at once on phones. */
export function SettingsForm({
  profile,
  usage,
  locale,
  program,
}: {
  profile: Profile;
  usage: { used: number; limit: number };
  locale: Locale;
  program: Program;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState<SettingsDraft>(() => draftFromProfile(profile));
  const [draft, setDraft] = useState<SettingsDraft>(saved);
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [pausedUntil, setPausedUntil] = useState<string | null>(profile.paused_until);
  const [voice, setVoice] = useState(profile.send_audio_to_ai);
  const [theme, setTheme] = useState<Theme>(profile.theme === "light" || profile.theme === "dark" ? profile.theme : "system");
  const [pending, start] = useTransition();
  const tr = (key: string) => t(locale, key);
  const today = todayInTimezone(profile.timezone);
  const paused = pausedUntil !== null && pausedUntil > today;
  const err = (f: SettingsField) => (errors[f] ? validationMessages[locale][errors[f]!] : undefined);
  const set = (patch: Partial<SettingsDraft>) => setDraft((d) => ({ ...d, ...patch }));

  // ── Actions shared by both layouts ──
  const save = () => {
    const found = validateSettings(draft, today);
    setErrors(found);
    if (Object.keys(found).length) return;
    start(async () => {
      const res = await saveSettings(draft);
      if (res.errors) setErrors(res.errors);
      else if (res.failed) toast.error(tr("saveFailed"));
      else {
        setSaved(draft);
        toast.success(tr("saved"));
      }
    });
  };
  /** Phone: save one field now. Returns the error message to show in the dialog, or null. */
  const saveField = async (patch: Partial<SettingsDraft>): Promise<string | null> => {
    const next = { ...saved, ...patch };
    const found = validateSettings(next, today);
    const first = Object.values(found)[0];
    if (first) return validationMessages[locale][first];
    const res = await saveSettings(next);
    if (res.errors) return validationMessages[locale][Object.values(res.errors)[0]!];
    if (res.failed) return tr("saveFailed");
    setSaved(next);
    setDraft(next);
    toast.success(tr("saved"));
    return null;
  };
  const pause = (days: 1 | 7 | 30 | null) =>
    start(async () => {
      setPausedUntil(await pauseStudy(days));
      toast.success(tr("saved"));
    });
  const changeVoice = (granted: boolean) => {
    setVoice(granted);
    start(async () => {
      try {
        await setVoiceConsent(granted);
        toast.success(tr("saved"));
      } catch {
        setVoice(!granted);
        toast.error(tr("saveFailed"));
      }
    });
  };
  const changeTheme = (v: Theme) => {
    setTheme(v);
    applyTheme(v);
    start(() => setThemeAction(v));
  };
  const changeLocale = (v: Locale) => start(() => setLocaleAction(v));
  const changeProgram = (p: Program) =>
    start(async () => {
      await setProgramAction(p);
      router.push(`/${p}/dashboard`);
    });

  // ── Desktop / tablet controls ──
  const text = (f: SettingsField, label: string, extra: React.ComponentProps<typeof Input>) => (
    <Input
      value={draft[f]}
      aria-invalid={!!errors[f]}
      aria-label={label}
      onChange={(e) => set({ [f]: e.target.value } as Partial<SettingsDraft>)}
      {...extra}
      className={cn(inputClass, "w-24", extra.className)}
    />
  );
  const bandPicker = (f: SettingsField, label: string, className: string, align?: "left" | "right") => (
    <Picker label={label} className={className} align={align} value={bandValue(draft[f])} options={BAND_OPTIONS} onChange={(v) => set({ [f]: v } as Partial<SettingsDraft>)} />
  );
  const date = (f: SettingsField, label: string) => (
    <DatePicker value={draft[f]} min={today} today={today} label={label} locale={locale} invalid={!!errors[f]} onChange={(v) => set({ [f]: v } as Partial<SettingsDraft>)} />
  );

  const ielts = (
    <SectionCard key="ielts" icon={TargetIcon} title={tr("settingsIelts")}>
      <SettingRow label={tr("bandOverall")}>{bandPicker("target_overall", tr("bandOverall"), "w-[104px]")}</SettingRow>
      <SettingRow label={tr("bandSkills")} block>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          {SKILLS.map(([f, key]) => (
            <span key={f} className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              <span>{tr(key)}</span>
              {bandPicker(f, tr(key), "w-full", "left")}
            </span>
          ))}
        </div>
      </SettingRow>
      <SettingRow label={tr("ieltsModule")}>
        <Segmented label={tr("ieltsModule")} value={draft.ielts_module} options={moduleOptions(tr)} onChange={(v) => set({ ielts_module: v })} />
      </SettingRow>
      <SettingRow label={tr("ieltsExamDate")} error={err("exam_date")}>{date("exam_date", tr("ieltsExamDate"))}</SettingRow>
    </SectionCard>
  );
  const toeic = (
    <SectionCard key="toeic" icon={TargetIcon} title={tr("settingsToeic")}>
      <SettingRow label={tr("toeicTarget")} error={err("toeic_target")}>
        {text("toeic_target", tr("toeicTarget"), { type: "number", min: 10, max: 990, step: 5, inputMode: "numeric" })}
      </SettingRow>
      <SettingRow label={tr("toeicExamDate")} error={err("toeic_exam_date")}>{date("toeic_exam_date", tr("toeicExamDate"))}</SettingRow>
    </SectionCard>
  );

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageTitle>{tr("settings")}</PageTitle>

      <div className="md:hidden">
        <SettingsList
          locale={locale}
          program={program}
          saved={saved}
          today={today}
          usage={usage}
          voice={voice}
          pausedUntil={pausedUntil}
          theme={theme}
          pending={pending}
          saveField={saveField}
          pause={pause}
          changeVoice={changeVoice}
          changeTheme={changeTheme}
          changeLocale={changeLocale}
          changeProgram={changeProgram}
        />
      </div>

      <div className="flex flex-col gap-5 max-md:hidden">
        <SectionCard icon={TargetIcon} title={tr("settingsProgram")}>
          <SettingRow label={tr("program")}>
            <Segmented label={tr("program")} value={program} options={programOptions} disabled={pending} onChange={changeProgram} />
          </SettingRow>
        </SectionCard>
        {program === "toeic" ? [toeic, ielts] : [ielts, toeic]}

        <SectionCard icon={BellIcon} title={tr("settingsStudy")}>
          <SettingRow label={tr("minutesPerDay")} error={err("minutes_per_day")}>
            {text("minutes_per_day", tr("minutesPerDay"), { type: "number", min: 15, max: 240, step: 5, inputMode: "numeric" })}
          </SettingRow>
          <SettingRow label={tr("daysPerWeek")} error={err("days_per_week")}>
            {text("days_per_week", tr("daysPerWeek"), { type: "number", min: 3, max: 7, step: 1, inputMode: "numeric" })}
          </SettingRow>
          <SettingRow label={tr("timezone")}>
            <Picker label={tr("timezone")} className="w-[200px]" value={draft.timezone} options={timezoneOptions(tr, draft.timezone)} onChange={(v) => set({ timezone: v })} />
          </SettingRow>
          <SettingRow label={tr("reminderTime")} error={err("reminder_time")}>
            {text("reminder_time", tr("reminderTime"), { type: "text", inputMode: "numeric", maxLength: 5, placeholder: "HH:MM", autoComplete: "off", className: "w-[136px]" })}
          </SettingRow>
          <SettingRow label={tr("pause")}>
            {paused ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary-text">{tr("pausedUntil").replace("{date}", pausedUntil!)}</span>
                <Button type="button" variant="card" size="form" disabled={pending} onClick={() => pause(null)}>{tr("resume")}</Button>
              </div>
            ) : (
              <Segmented
                label={tr("pause")}
                disabled={pending}
                options={PAUSE_DAYS.map((n): [string, string] => [String(n), tr("pauseDays").replace("{n}", String(n))])}
                onChange={(v) => pause(+v as 1 | 7 | 30)}
              />
            )}
          </SettingRow>
        </SectionCard>

        <SectionCard icon={PaletteIcon} title={tr("settingsLook")}>
          <SettingRow label={tr("colorMode")}>
            <Segmented label={tr("colorMode")} value={theme} options={themeOptions(tr)} onChange={changeTheme} />
          </SettingRow>
          <SettingRow label={tr("language")}>
            <Segmented label={tr("language")} value={locale} options={localeOptions(tr)} onChange={changeLocale} />
          </SettingRow>
        </SectionCard>

        <SectionCard icon={SparklesIcon} title={tr("settingsAi")}>
          <SettingRow label={tr("aiUsageToday")}>
            <div className="flex flex-col items-end gap-1.5">
              <b className="text-right tabular-nums">{usage.used} / {usage.limit}</b>
              <div className="h-1.5 w-[200px] overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={usage.used} aria-valuemin={0} aria-valuemax={usage.limit}>
                <div className="h-full rounded-full bg-primary" style={{ width: `${usage.limit ? Math.min(100, (usage.used / usage.limit) * 100) : 0}%` }} />
              </div>
            </div>
          </SettingRow>
          <SettingRow label={tr("voiceSwitch")} hint={tr("voiceSwitchHint")}>
            <Switch checked={voice} disabled={pending} aria-label={tr("voiceSwitch")} onCheckedChange={changeVoice} />
          </SettingRow>
        </SectionCard>

        <SectionCard icon={RotateCcwIcon} title={tr("settingsRetake")}>
          <SettingRow label={tr("retakeTest")}>
            <Button render={<Link href={`/${program}/placement`} />} variant="card" size="form">
              {tr("retake")}
              <ChevronRightIcon />
            </Button>
          </SettingRow>
        </SectionCard>

        <div className="flex items-center justify-end gap-4">
          {Object.keys(errors).length > 0 ? (
            <p role="alert" className="text-destructive">{tr("fixErrors")}</p>
          ) : JSON.stringify(draft) !== JSON.stringify(saved) ? (
            <p className="text-muted-foreground">{tr("unsavedChanges")}</p>
          ) : null}
          <Button type="button" size="form" className="font-bold" disabled={pending} onClick={save}>{tr("save")}</Button>
        </div>
      </div>
    </div>
  );
}
