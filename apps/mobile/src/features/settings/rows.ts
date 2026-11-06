import type { Profile } from '@exam-prep/shared';

import type { SettingsField } from '@/features/settings/fields';

export const BANDS = Array.from({ length: 11 }, (_, i) => 4 + i * 0.5);
export const TIMEZONES = ['Asia/Ho_Chi_Minh', 'Asia/Bangkok', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney', 'Europe/London', 'America/New_York', 'America/Los_Angeles'];

export type RowKind = 'text' | 'choice';
export type Row = {
  field: SettingsField;
  /** Key under `settings.` in the locale files. */
  label: string;
  kind: RowKind;
  /** Text rows: keyboard type. */
  keyboard?: 'numeric' | 'default';
  /** Text rows: the box may be left empty (clears the value). */
  nullable?: boolean;
};

export type Section = { id: 'ielts' | 'toeic' | 'study'; title: string; rows: Row[] };

export const SECTIONS: Section[] = [
  {
    id: 'ielts',
    title: 'settingsIelts',
    rows: [
      { field: 'target_overall', label: 'bandOverall', kind: 'choice' },
      { field: 'target_l', label: 'skill_listening', kind: 'choice' },
      { field: 'target_r', label: 'skill_reading', kind: 'choice' },
      { field: 'target_w', label: 'skill_writing', kind: 'choice' },
      { field: 'target_s', label: 'skill_speaking', kind: 'choice' },
      { field: 'ielts_module', label: 'ieltsModule', kind: 'choice' },
      { field: 'exam_date', label: 'ieltsExamDate', kind: 'text', nullable: true },
    ],
  },
  {
    id: 'toeic',
    title: 'settingsToeic',
    rows: [
      { field: 'toeic_target', label: 'toeicTarget', kind: 'text', keyboard: 'numeric', nullable: true },
      { field: 'toeic_exam_date', label: 'toeicExamDate', kind: 'text', nullable: true },
    ],
  },
  {
    id: 'study',
    title: 'settingsStudy',
    rows: [
      { field: 'minutes_per_day', label: 'minutesPerDay', kind: 'text', keyboard: 'numeric' },
      { field: 'days_per_week', label: 'daysPerWeek', kind: 'text', keyboard: 'numeric' },
      { field: 'timezone', label: 'timezone', kind: 'choice' },
      { field: 'reminder_time', label: 'reminderTime', kind: 'text', nullable: true },
    ],
  },
];

/** The goal card of the chosen program comes first, the other goal card second, study last. */
export function orderedSections(program: Profile['program']): Section[] {
  const first = program === 'toeic' ? 'toeic' : 'ielts';
  const rank = (id: Section['id']) => (id === first ? 0 : id === 'study' ? 2 : 1);
  return [...SECTIONS].sort((a, b) => rank(a.id) - rank(b.id));
}

/** Pause options in days (spec F2). */
export const PAUSE_DAYS = [1, 7, 30] as const;
