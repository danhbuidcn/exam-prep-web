"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { validationMessages, todayInTimezone, type Profile } from "@exam-prep/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { applyTheme } from "@/components/shell/theme-toggle";
import { setLocaleAction, setThemeAction } from "@/components/shell/actions";
import { cn } from "@/lib/utils";
import { t, type Locale } from "@/lib/i18n";
import type { Program } from "@/lib/nav";
import { ProgramSwitch } from "@/components/shell/program-switch";
import { draftFromProfile, validateSettings, type SettingsDraft, type SettingsErrors, type SettingsField } from "@/lib/settings";
import { pauseStudy, saveSettings, setVoiceConsent } from "./actions";

const BANDS = Array.from({ length: 11 }, (_, i) => 4 + i * 0.5);
const TIMEZONES = ["Asia/Ho_Chi_Minh", "Asia/Bangkok", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Europe/London", "America/New_York", "America/Los_Angeles"];
const SKILLS = [
  ["target_l", "skill.listening"],
  ["target_r", "skill.reading"],
  ["target_w", "skill.writing"],
  ["target_s", "skill.speaking"],
] as const;
const fieldClass = "h-10 rounded-md border bg-background px-3 text-sm";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card px-5 pb-2">
      <h2 className="pb-2 pt-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-2 border-t py-3 sm:flex-row sm:items-center sm:gap-4">
      <div>
        <p className="font-medium">{label}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="flex flex-col items-start gap-1 sm:items-end">
        {children}
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      </div>
    </div>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-muted p-0.5">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn("rounded-md px-3 py-1.5 text-sm transition-colors", value === v ? "bg-card font-medium text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground")}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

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
  const [draft, setDraft] = useState<SettingsDraft>(() => draftFromProfile(profile));
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [pausedUntil, setPausedUntil] = useState<string | null>(profile.paused_until);
  const [voice, setVoice] = useState(profile.send_audio_to_ai);
  const [theme, setTheme] = useState<"system" | "light" | "dark">(
    profile.theme === "light" || profile.theme === "dark" ? profile.theme : "system",
  );
  const [pending, start] = useTransition();
  const tr = (key: string) => t(locale, key);
  const today = todayInTimezone(profile.timezone);
  const paused = pausedUntil !== null && pausedUntil > today;
  const err = (f: SettingsField) => (errors[f] ? validationMessages[locale][errors[f]!] : undefined);
  const set = (patch: Partial<SettingsDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const text = (f: SettingsField, type: string, extra?: React.ComponentProps<typeof Input>) => (
    <Input
      type={type}
      value={draft[f]}
      aria-invalid={!!errors[f]}
      className="h-10 w-40"
      onChange={(e) => set({ [f]: e.target.value } as Partial<SettingsDraft>)}
      {...extra}
    />
  );
  const bandSelect = (f: SettingsField, label: string) => (
    <select aria-label={label} className={fieldClass} value={draft[f]} onChange={(e) => set({ [f]: e.target.value } as Partial<SettingsDraft>)}>
      {BANDS.map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}
    </select>
  );

  const save = () => {
    const found = validateSettings(draft, today);
    setErrors(found);
    if (Object.keys(found).length) return;
    start(async () => {
      const res = await saveSettings(draft);
      if (res.errors) setErrors(res.errors);
      else if (res.failed) toast.error(tr("saveFailed"));
      else toast.success(tr("saved"));
    });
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

  const ielts = (
    <Card key="ielts" title={tr("settingsIelts")}>
      <Row label={tr("bandOverall")}>{bandSelect("target_overall", tr("bandOverall"))}</Row>
      <Row label={tr("bandSkills")}>
        <div className="flex flex-wrap gap-3">
          {SKILLS.map(([f, key]) => (
            <label key={f} className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {tr(key)}
              {bandSelect(f, tr(key))}
            </label>
          ))}
        </div>
      </Row>
      <Row label={tr("ieltsModule")}>
        <Segmented
          label={tr("ieltsModule")}
          value={draft.ielts_module}
          options={[["academic", tr("moduleAcademic")], ["general", tr("moduleGeneral")]]}
          onChange={(v) => set({ ielts_module: v })}
        />
      </Row>
      <Row label={tr("ieltsExamDate")} error={err("exam_date")}>{text("exam_date", "date", { min: today })}</Row>
    </Card>
  );
  const toeic = (
    <Card key="toeic" title={tr("settingsToeic")}>
      <Row label={tr("toeicTarget")} error={err("toeic_target")}>{text("toeic_target", "number", { min: 10, max: 990, step: 5, inputMode: "numeric" })}</Row>
      <Row label={tr("toeicExamDate")} error={err("toeic_exam_date")}>{text("toeic_exam_date", "date", { min: today })}</Row>
    </Card>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold max-lg:sr-only">{tr("settings")}</h1>
      <Card title={tr("program")}>
        <Row label={tr("program")}><ProgramSwitch program={program} locale={locale} /></Row>
      </Card>
      {program === "toeic" ? [toeic, ielts] : [ielts, toeic]}

      <Card title={tr("settingsStudy")}>
        <Row label={tr("minutesPerDay")} error={err("minutes_per_day")}>{text("minutes_per_day", "number", { min: 15, max: 240, step: 5, inputMode: "numeric" })}</Row>
        <Row label={tr("daysPerWeek")} error={err("days_per_week")}>{text("days_per_week", "number", { min: 3, max: 7, step: 1, inputMode: "numeric" })}</Row>
        <Row label={tr("timezone")}>
          <select aria-label={tr("timezone")} className={fieldClass} value={draft.timezone} onChange={(e) => set({ timezone: e.target.value })}>
            {(TIMEZONES.includes(draft.timezone) ? TIMEZONES : [draft.timezone, ...TIMEZONES]).map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
        </Row>
        <Row label={tr("reminderTime")} error={err("reminder_time")}>{text("reminder_time", "text", { inputMode: "numeric", maxLength: 5, className: "h-10 w-28" })}</Row>
        <Row label={tr("pause")}>
          {paused ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary-text">{tr("pausedUntil").replace("{date}", pausedUntil!)}</span>
              <Button type="button" variant="outline" disabled={pending} onClick={() => pause(null)}>{tr("resume")}</Button>
            </div>
          ) : (
            <div className="inline-flex gap-2">
              {([1, 7, 30] as const).map((n) => (
                <Button key={n} type="button" variant="outline" disabled={pending} onClick={() => pause(n)}>{tr("pauseDays").replace("{n}", String(n))}</Button>
              ))}
            </div>
          )}
        </Row>
      </Card>

      <Card title={tr("settingsLook")}>
        <Row label={tr("colorMode")}>
          <Segmented
            label={tr("colorMode")}
            value={theme}
            options={[["system", tr("themeSystem")], ["light", tr("themeLight")], ["dark", tr("themeDark")]]}
            onChange={(v) => {
              setTheme(v);
              applyTheme(v);
              start(() => setThemeAction(v));
            }}
          />
        </Row>
        <Row label={tr("language")}>
          <Segmented
            label={tr("language")}
            value={locale}
            options={[["vi", tr("langVi")], ["en", tr("langEn")]]}
            onChange={(v) => start(() => setLocaleAction(v))}
          />
        </Row>
      </Card>

      <Card title={tr("settingsAi")}>
        <Row label={tr("aiUsageToday")}>
          <div className="flex items-center gap-3">
            <b>{usage.used} / {usage.limit}</b>
            <div className="h-2 w-28 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={usage.used} aria-valuemin={0} aria-valuemax={usage.limit}>
              <div className="h-full bg-primary" style={{ width: `${usage.limit ? Math.min(100, (usage.used / usage.limit) * 100) : 0}%` }} />
            </div>
          </div>
        </Row>
        <Row label={tr("voiceSwitch")} hint={tr("voiceSwitchHint")}>
          <Switch checked={voice} disabled={pending} aria-label={tr("voiceSwitch")} onCheckedChange={changeVoice} />
        </Row>
      </Card>

      <Card title={tr("settingsRetake")}>
        <Row label={tr("retakeTest")}>
          <Button render={<Link href={`/${program}/placement`} />} variant="outline">{tr("retake")}</Button>
        </Row>
      </Card>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t bg-background/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        {Object.keys(errors).length > 0 && <p role="alert" className="text-sm text-destructive">{tr("fixErrors")}</p>}
        <Button type="button" className="h-10" disabled={pending} onClick={save}>{tr("save")}</Button>
      </div>
    </div>
  );
}
