"use client";

import { useState } from "react";
import {
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  GlobeIcon,
  KeyRoundIcon,
  LayersIcon,
  MicIcon,
  PaletteIcon,
  RotateCcwIcon,
  SparklesIcon,
  TargetIcon,
} from "lucide-react";
import { Switch } from "@/shared/ui";
import { dmy } from "@/shared/ui";
import { EditDialog } from "@/shared/ui";
import { ListGroup, GroupListRow } from "@/shared/ui";
import { PickerDialog } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { isProgram, type Program } from "@/shared/config";
import type { SettingsDraft, SettingsField } from "../model/settings-validation";
import type { Theme } from "../model/apply-theme";
import { EDIT_TITLE, EditBody, type Edit } from "./settings-edit-body";
import { pickTable, type Pick } from "../model/settings-picks";
import { SKILLS, bandValue, labelOf, programOptions } from "../model/settings-options";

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

  const picks = pickTable({ tr, saved, program, theme, locale, saveField, changeProgram, changeTheme, changeLocale });
  const pickRow = (k: Pick, icon: typeof TargetIcon, label: string, shown?: string) => (
    <GroupListRow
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
    <GroupListRow icon={icon} label={label} value={shown} ariaHaspopup="dialog" onClick={() => openEdit(k)} />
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
        <GroupListRow icon={TargetIcon} label={tr("pace.row")} hint={tr("pace.rowHint")} href="/ielts/plan/pace?from=account" />
        {pickRow("timezone", GlobeIcon, tr("timezone"))}
        {editRow("reminder_time", BellIcon, tr("reminderTime"), saved.reminder_time || tr("notSet"))}
      </ListGroup>
      <ListGroup label={tr("settingsLook")}>
        {pickRow("theme", PaletteIcon, tr("colorMode"))}
        {pickRow("locale", GlobeIcon, tr("language"))}
      </ListGroup>
      <ListGroup label={tr("settingsAi")}>
        <GroupListRow
          icon={SparklesIcon}
          label={tr("aiUsageToday")}
          right={
            <b className="text-sm tabular-nums text-muted-foreground">
              {usage.used} / {usage.limit}
            </b>
          }
        />
        <GroupListRow icon={KeyRoundIcon} label={tr("aiKeys.open")} hint={tr("aiKeys.openHint")} href="/settings/keys" />
        <GroupListRow
          icon={MicIcon}
          label={tr("voiceSwitch")}
          hint={tr("voiceSwitchHint")}
          right={<Switch checked={voice} disabled={pending} aria-label={tr("voiceSwitch")} onCheckedChange={changeVoice} />}
        />
      </ListGroup>
      <ListGroup label={tr("settingsRetake")}>
        <GroupListRow icon={RotateCcwIcon} label={tr("retakeTest")} href={`/${program}/diagnostic`} />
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
          <EditBody
            editing={editing}
            value={value}
            setValue={setValue}
            skills={skills}
            setSkills={setSkills}
            error={error}
            today={today}
            locale={locale}
            tr={tr}
          />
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
