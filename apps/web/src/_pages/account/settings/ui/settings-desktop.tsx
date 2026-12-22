"use client";

import Link from "next/link";
import { BellIcon, ChevronRightIcon, PaletteIcon, RotateCcwIcon, SparklesIcon, TargetIcon } from "lucide-react";
import { Button, Picker, SectionCard, Segmented, SettingRow, Switch } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { isProgram, type Program } from "@/shared/config";
import { localeOptions, programOptions, themeOptions, timezoneOptions } from "../model/settings-options";
import type { SettingsState } from "../model/use-settings";
import { IeltsGoalCard, TextField, ToeicGoalCard } from "./settings-fields";

export function SettingsDesktop({
  s,
  locale,
  program,
  usage,
}: {
  s: SettingsState;
  locale: Locale;
  program: Program;
  usage: { used: number; limit: number };
}) {
  const tr = (key: string) => t(locale, key);
  return (
    <div className="flex flex-col gap-5 max-md:hidden">
      {programOptions.length > 1 && (
        <SectionCard icon={TargetIcon} title={tr("settingsProgram")}>
          <SettingRow label={tr("program")}>
            <Segmented label={tr("program")} value={program} options={programOptions} disabled={s.pending} onChange={s.changeProgram} />
          </SettingRow>
        </SectionCard>
      )}
      {isProgram("toeic") ? (
        program === "toeic" ? (
          <>
            <ToeicGoalCard s={s} locale={locale} />
            <IeltsGoalCard s={s} locale={locale} />
          </>
        ) : (
          <>
            <IeltsGoalCard s={s} locale={locale} />
            <ToeicGoalCard s={s} locale={locale} />
          </>
        )
      ) : (
        <IeltsGoalCard s={s} locale={locale} />
      )}

      <SectionCard icon={BellIcon} title={tr("settingsStudy")}>
        <SettingRow label={tr("minutesPerDay")} error={s.err("minutes_per_day")}>
          <TextField s={s} f="minutes_per_day" label={tr("minutesPerDay")} type="number" min={15} max={240} step={5} inputMode="numeric" />
        </SettingRow>
        <SettingRow label={tr("daysPerWeek")} error={s.err("days_per_week")}>
          <TextField s={s} f="days_per_week" label={tr("daysPerWeek")} type="number" min={3} max={7} step={1} inputMode="numeric" />
        </SettingRow>
        <SettingRow label={tr("pace.row")}>
          <Link
            href="/ielts/plan/pace?from=account"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary"
            data-testid="settings-pace"
          >
            {tr("pace.rowHint")}
          </Link>
        </SettingRow>
        <SettingRow label={tr("timezone")}>
          <Picker
            label={tr("timezone")}
            className="w-[200px]"
            value={s.draft.timezone}
            options={timezoneOptions(tr, s.draft.timezone)}
            onChange={(v) => s.set({ timezone: v })}
          />
        </SettingRow>
        <SettingRow label={tr("reminderTime")} error={s.err("reminder_time")}>
          <TextField
            s={s}
            f="reminder_time"
            label={tr("reminderTime")}
            type="text"
            inputMode="numeric"
            maxLength={5}
            placeholder="HH:MM"
            autoComplete="off"
            className="w-[136px]"
          />
        </SettingRow>
      </SectionCard>

      <SectionCard icon={PaletteIcon} title={tr("settingsLook")}>
        <SettingRow label={tr("colorMode")}>
          <Segmented label={tr("colorMode")} value={s.theme} options={themeOptions(tr)} onChange={s.changeTheme} />
        </SettingRow>
        <SettingRow label={tr("language")}>
          <Segmented label={tr("language")} value={locale} options={localeOptions(tr)} onChange={s.changeLocale} />
        </SettingRow>
      </SectionCard>

      <SectionCard icon={SparklesIcon} title={tr("settingsAi")}>
        <SettingRow label={tr("aiUsageToday")}>
          <div className="flex flex-col items-end gap-1.5">
            <b className="text-right tabular-nums">
              {usage.used} / {usage.limit}
            </b>
            <div
              className="h-1.5 w-[200px] overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={usage.used}
              aria-valuemin={0}
              aria-valuemax={usage.limit}
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${usage.limit ? Math.min(100, (usage.used / usage.limit) * 100) : 0}%` }}
              />
            </div>
          </div>
        </SettingRow>
        <SettingRow label={tr("aiKeys.open")} hint={tr("aiKeys.openHint")}>
          <Button nativeButton={false} render={<Link href="/settings/keys" />} variant="card" size="form" data-testid="settings-keys">
            {tr("aiKeys.open")}
            <ChevronRightIcon />
          </Button>
        </SettingRow>
        <SettingRow label={tr("voiceSwitch")} hint={tr("voiceSwitchHint")}>
          <Switch checked={s.voice} disabled={s.pending} aria-label={tr("voiceSwitch")} onCheckedChange={s.changeVoice} />
        </SettingRow>
      </SectionCard>

      <SectionCard icon={RotateCcwIcon} title={tr("settingsRetake")}>
        <SettingRow label={tr("retakeTest")}>
          <Button nativeButton={false} render={<Link href={`/${program}/diagnostic`} />} variant="card" size="form">
            {tr("retake")}
            <ChevronRightIcon />
          </Button>
        </SettingRow>
      </SectionCard>

      <div className="flex items-center justify-end gap-4">
        {Object.keys(s.errors).length > 0 ? (
          <p role="alert" className="text-destructive">
            {tr("fixErrors")}
          </p>
        ) : JSON.stringify(s.draft) !== JSON.stringify(s.saved) ? (
          <p className="text-muted-foreground">{tr("unsavedChanges")}</p>
        ) : null}
        <Button type="button" size="form" className="font-bold" disabled={s.pending} onClick={s.save}>
          {tr("save")}
        </Button>
      </div>
    </div>
  );
}
