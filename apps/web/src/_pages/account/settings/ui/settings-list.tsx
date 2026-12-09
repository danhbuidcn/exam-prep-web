"use client";

import { useState } from "react";
import {
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  GlobeIcon,
  LayersIcon,
  MicIcon,
  PaletteIcon,
  RotateCcwIcon,
  SparklesIcon,
  TargetIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DatePicker, dmy } from "@/components/ui/date-picker";
import { EditDialog } from "@/components/ui/edit-dialog";
import { ListGroup, ListRow } from "@/components/ui/list-group";
import { PickerDialog, type Option } from "@/components/ui/picker";
import { t, type Locale } from "@exam-prep/i18n";
import { isProgram, type Program } from "@/lib/nav";
import type { SettingsDraft, SettingsField } from "../model/settings-validation";
import {
  BAND_OPTIONS,
  SKILLS,
  bandValue,
  labelOf,
  localeOptions,
  moduleOptions,
  programOptions,
  themeOptions,
  timezoneOptions,
} from "../model/settings-options";

type Theme = "system" | "light" | "dark";
type Pick = "target_overall" | "ielts_module" | "timezone" | "program" | "theme" | "locale";
type Edit = "minutes_per_day" | "days_per_week" | "toeic_target" | "reminder_time" | "exam_date" | "toeic_exam_date" | "skills";

const NUMBER_LIMITS: Partial<Record<Edit, { min: number; max: number; step: number }>> = {
  minutes_per_day: { min: 15, max: 240, step: 5 },
  days_per_week: { min: 3, max: 7, step: 1 },
  toeic_target: { min: 10, max: 990, step: 5 },
};
const EDIT_TITLE: Record<Edit, string> = {
  minutes_per_day: "minutesPerDay",
  days_per_week: "daysPerWeek",
  toeic_target: "toeicTarget",
  reminder_time: "reminderTime",
  exam_date: "ieltsExamDate",
  toeic_exam_date: "toeicExamDate",
  skills: "bandSkills",
};

export function SettingsList({
  locale,
  program,
  saved,
  today,
  usage,
  voice,
  theme,
  pending,
  saveField,
  changeVoice,
  changeTheme,
  changeLocale,
  changeProgram,
}: {
  locale: Locale;
  program: Program;
  saved: SettingsDraft;
  today: string;
  usage: { used: number; limit: number };
  voice: boolean;
  theme: Theme;
  pending: boolean;
  saveField: (patch: Partial<SettingsDraft>) => Promise<string | null>;
  changeVoice: (granted: boolean) => void;
  changeTheme: (v: Theme) => void;
  changeLocale: (v: Locale) => void;
  changeProgram: (v: Program) => void;
}) {
  const tr = (key: string) => t(locale, key);
  const [picking, setPicking] = useState<Pick | null>(null);
  const [editing, setEditing] = useState<Edit | null>(null);
  const [value, setValue] = useState("");
  const [skills, setSkills] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);

  const picks: Record<Pick, { title: string; options: Option[]; value: string; onChange: (v: string) => void }> = {
    target_overall: {
      title: tr("bandOverall"),
      options: BAND_OPTIONS,
      value: bandValue(saved.target_overall),
      onChange: (v) => void saveField({ target_overall: v }),
    },
    ielts_module: {
      title: tr("ieltsModule"),
      options: moduleOptions(tr),
      value: saved.ielts_module,
      onChange: (v) => void saveField({ ielts_module: v as SettingsDraft["ielts_module"] }),
    },
    timezone: {
      title: tr("timezone"),
      options: timezoneOptions(tr, saved.timezone),
      value: saved.timezone,
      onChange: (v) => void saveField({ timezone: v }),
    },
    program: { title: tr("program"), options: programOptions, value: program, onChange: (v) => changeProgram(v as Program) },
    theme: { title: tr("colorMode"), options: themeOptions(tr), value: theme, onChange: (v) => changeTheme(v as Theme) },
    locale: { title: tr("language"), options: localeOptions(tr), value: locale, onChange: (v) => changeLocale(v as Locale) },
  };
  const pickRow = (k: Pick, icon: typeof TargetIcon, label: string, shown?: string) => (
    <ListRow
      icon={icon}
      label={label}
      value={shown ?? labelOf(picks[k].options, picks[k].value)}
      ariaHaspopup="listbox"
      onClick={() => setPicking(k)}
    />
  );

  const openEdit = (k: Edit) => {
    setError(null);
    if (k === "skills") {
      const base = Number(saved.target_overall) || 6;
      setSkills(Object.fromEntries(SKILLS.map(([f]) => [f, Number(saved[f]) || base])));
    } else setValue(saved[k as SettingsField]);
    setEditing(k);
  };
  const editRow = (k: Edit, icon: typeof TargetIcon, label: string, shown: string) => (
    <ListRow icon={icon} label={label} value={shown} ariaHaspopup="dialog" onClick={() => openEdit(k)} />
  );
  const done = async () => {
    if (!editing) return;
    const patch: Partial<SettingsDraft> =
      editing === "skills" ? Object.fromEntries(SKILLS.map(([f]) => [f, skills[f].toFixed(1)])) : { [editing]: value };
    const message = await saveField(patch);
    setError(message);
    if (!message) setEditing(null);
  };
  const date = (iso: string) => (iso ? dmy(iso) : tr("notSet"));

  let body: React.ReactNode = null;
  if (editing === "skills") {
    body = (
      <div className="mt-2">
        {SKILLS.map(([f, key]) => {
          const step = (d: number) => setSkills((s) => ({ ...s, [f]: Math.min(9, Math.max(4, s[f] + d)) }));
          const stepButton = (d: number, sign: string, aria: string) => (
            <button
              type="button"
              onClick={() => step(d)}
              aria-label={tr(aria).replace("{name}", tr(key))}
              className="inline-flex size-11 items-center justify-center rounded-lg border border-input bg-card text-lg"
            >
              {sign}
            </button>
          );
          return (
            <div key={f} className="flex items-center justify-between gap-3 border-t py-2.5 first:border-t-0">
              <span className="min-w-0 flex-1">{tr(key)}</span>
              <span className="flex items-center gap-1">
                {stepButton(-0.5, "−", "decrease")}
                <b className="min-w-10 text-center tabular-nums">{skills[f]?.toFixed(1)}</b>
                {stepButton(0.5, "+", "increase")}
              </span>
            </div>
          );
        })}
      </div>
    );
  } else if (editing === "exam_date" || editing === "toeic_exam_date") {
    body = (
      <div className="mt-1 font-medium">
        {tr(EDIT_TITLE[editing])}
        <div className="mt-1.5">
          <DatePicker
            full
            value={value}
            min={today}
            today={today}
            label={tr(EDIT_TITLE[editing])}
            locale={locale}
            invalid={!!error}
            onChange={setValue}
          />
        </div>
        {value && (
          <button
            type="button"
            onClick={() => setValue("")}
            className="mt-3 h-12 w-full rounded-lg font-medium text-destructive hover:bg-muted"
          >
            {tr("clearExamDate")}
          </button>
        )}
      </div>
    );
  } else if (editing) {
    const limits = NUMBER_LIMITS[editing];
    body = (
      <label className="mt-1 block font-medium">
        {tr(EDIT_TITLE[editing])}
        <Input
          autoFocus
          type={limits ? "number" : "text"}
          inputMode="numeric"
          {...(limits ?? { maxLength: 5, placeholder: "HH:MM", autoComplete: "off" })}
          value={value}
          aria-invalid={!!error}
          onChange={(e) => setValue(e.target.value)}
          className="mt-1.5 h-12 rounded-lg bg-card px-3 dark:bg-card"
        />
      </label>
    );
  }

  const ielts = (
    <ListGroup key="ielts" label={tr("settingsIelts")}>
      {pickRow("target_overall", TargetIcon, tr("bandOverall"))}
      {editRow(
        "skills",
        LayersIcon,
        tr("bandSkills"),
        SKILLS.some(([f]) => saved[f]) ? SKILLS.map(([f]) => bandValue(saved[f]) || "—").join(" · ") : tr("notSet"),
      )}
      {pickRow("ielts_module", BookOpenIcon, tr("ieltsModule"))}
      {editRow("exam_date", CalendarIcon, tr("ieltsExamDate"), date(saved.exam_date))}
    </ListGroup>
  );
  const toeic = (
    <ListGroup key="toeic" label={tr("settingsToeic")}>
      {editRow("toeic_target", TargetIcon, tr("toeicTarget"), saved.toeic_target || tr("notSet"))}
      {editRow("toeic_exam_date", CalendarIcon, tr("toeicExamDate"), date(saved.toeic_exam_date))}
    </ListGroup>
  );

  return (
    <div className="flex flex-col gap-2">
      {programOptions.length > 1 && <ListGroup label={tr("settingsProgram")}>{pickRow("program", BookOpenIcon, tr("program"))}</ListGroup>}
      {isProgram("toeic") ? (program === "toeic" ? [toeic, ielts] : [ielts, toeic]) : ielts}
      <ListGroup label={tr("settingsStudy")}>
        {editRow("minutes_per_day", ClockIcon, tr("minutesPerDay"), tr("minutesValue").replace("{n}", saved.minutes_per_day))}
        {editRow("days_per_week", CalendarIcon, tr("daysPerWeek"), tr("daysValue").replace("{n}", saved.days_per_week))}
        <ListRow icon={TargetIcon} label={tr("pace.row")} hint={tr("pace.rowHint")} href="/ielts/plan/pace?from=account" />
        {pickRow("timezone", GlobeIcon, tr("timezone"))}
        {editRow("reminder_time", BellIcon, tr("reminderTime"), saved.reminder_time || tr("notSet"))}
      </ListGroup>
      <ListGroup label={tr("settingsLook")}>
        {pickRow("theme", PaletteIcon, tr("colorMode"))}
        {pickRow("locale", GlobeIcon, tr("language"))}
      </ListGroup>
      <ListGroup label={tr("settingsAi")}>
        <ListRow
          icon={SparklesIcon}
          label={tr("aiUsageToday")}
          right={
            <b className="text-sm tabular-nums text-muted-foreground">
              {usage.used} / {usage.limit}
            </b>
          }
        />
        <ListRow
          icon={MicIcon}
          label={tr("voiceSwitch")}
          hint={tr("voiceSwitchHint")}
          right={<Switch checked={voice} disabled={pending} aria-label={tr("voiceSwitch")} onCheckedChange={changeVoice} />}
        />
      </ListGroup>
      <ListGroup label={tr("settingsRetake")}>
        <ListRow icon={RotateCcwIcon} label={tr("retakeTest")} href={`/${program}/diagnostic`} />
      </ListGroup>

      {picking && (
        <PickerDialog
          open
          onOpenChange={(o) => !o && setPicking(null)}
          title={picks[picking].title}
          closeLabel={tr("close")}
          options={picks[picking].options}
          value={picks[picking].value}
          onChange={picks[picking].onChange}
        />
      )}
      {editing && (
        <EditDialog
          open
          onOpenChange={(o) => !o && setEditing(null)}
          title={tr(EDIT_TITLE[editing])}
          closeLabel={tr("cancel")}
          doneLabel={tr("done")}
          doneDisabled={pending}
          onDone={done}
        >
          {body}
          {error && (
            <p role="alert" className="mt-1.5 text-xs text-destructive">
              {error}
            </p>
          )}
        </EditDialog>
      )}
    </div>
  );
}
