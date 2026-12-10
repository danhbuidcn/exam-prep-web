"use client";

import type { ComponentProps } from "react";
import { TargetIcon } from "lucide-react";
import { DatePicker, Input, Picker, SectionCard, Segmented, SettingRow } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { BAND_OPTIONS, SKILLS, bandValue, moduleOptions } from "../model/settings-options";
import type { SettingsDraft, SettingsField } from "../model/settings-validation";
import type { SettingsState } from "../model/use-settings";

const INPUT = "h-12 rounded-lg bg-card px-3 dark:bg-card";

type FieldProps = { s: SettingsState; f: SettingsField; label: string };

export function TextField({ s, f, label, className, ...extra }: FieldProps & ComponentProps<typeof Input>) {
  return (
    <Input
      value={s.draft[f]}
      aria-invalid={!!s.errors[f]}
      aria-label={label}
      onChange={(e) => s.set({ [f]: e.target.value } as Partial<SettingsDraft>)}
      {...extra}
      className={cn(INPUT, "w-24", className)}
    />
  );
}

export function BandField({ s, f, label, className, align }: FieldProps & { className: string; align?: "left" | "right" }) {
  return (
    <Picker
      label={label}
      className={className}
      align={align}
      value={bandValue(s.draft[f])}
      options={BAND_OPTIONS}
      onChange={(v) => s.set({ [f]: v } as Partial<SettingsDraft>)}
    />
  );
}

export function DateField({ s, f, label, locale }: FieldProps & { locale: Locale }) {
  return (
    <DatePicker
      value={s.draft[f]}
      min={s.today}
      today={s.today}
      label={label}
      locale={locale}
      invalid={!!s.errors[f]}
      onChange={(v) => s.set({ [f]: v } as Partial<SettingsDraft>)}
    />
  );
}

export function IeltsGoalCard({ s, locale }: { s: SettingsState; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <SectionCard icon={TargetIcon} title={tr("settingsIelts")}>
      <SettingRow label={tr("bandOverall")}>
        <BandField s={s} f="target_overall" label={tr("bandOverall")} className="w-[104px]" />
      </SettingRow>
      <SettingRow label={tr("bandSkills")} block>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          {SKILLS.map(([f, key]) => (
            <span key={f} className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
              <span>{tr(key)}</span>
              <BandField s={s} f={f} label={tr(key)} className="w-full" align="left" />
            </span>
          ))}
        </div>
      </SettingRow>
      <SettingRow label={tr("ieltsModule")}>
        <Segmented
          label={tr("ieltsModule")}
          value={s.draft.ielts_module}
          options={moduleOptions(tr)}
          onChange={(v) => s.set({ ielts_module: v })}
        />
      </SettingRow>
      <SettingRow label={tr("ieltsExamDate")} error={s.err("exam_date")}>
        <DateField s={s} f="exam_date" label={tr("ieltsExamDate")} locale={locale} />
      </SettingRow>
    </SectionCard>
  );
}

export function ToeicGoalCard({ s, locale }: { s: SettingsState; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <SectionCard icon={TargetIcon} title={tr("settingsToeic")}>
      <SettingRow label={tr("toeicTarget")} error={s.err("toeic_target")}>
        <TextField s={s} f="toeic_target" label={tr("toeicTarget")} type="number" min={10} max={990} step={5} inputMode="numeric" />
      </SettingRow>
      <SettingRow label={tr("toeicExamDate")} error={s.err("toeic_exam_date")}>
        <DateField s={s} f="toeic_exam_date" label={tr("toeicExamDate")} locale={locale} />
      </SettingRow>
    </SectionCard>
  );
}
