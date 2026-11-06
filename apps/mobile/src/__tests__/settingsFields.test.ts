import { describe, expect, it } from '@jest/globals';

import { parseText, validateField } from '@/features/settings/fields';
import { orderedSections } from '@/features/settings/rows';

const today = '2026-11-06';

describe('parseText', () => {
  it('turns numbers and empty boxes into API values', () => {
    expect(parseText('minutes_per_day', ' 90 ')).toBe(90);
    expect(parseText('minutes_per_day', '')).toBeNaN();
    expect(parseText('toeic_target', '')).toBeNull();
    expect(parseText('exam_date', '')).toBeNull();
    expect(parseText('reminder_time', ' 07:30 ')).toBe('07:30');
  });
});

describe('validateField (rules from packages/shared)', () => {
  it('minutes: 15–240', () => {
    expect(validateField('minutes_per_day', 10, today)).toBe('errMinutesRange');
    expect(validateField('minutes_per_day', 241, today)).toBe('errMinutesRange');
    expect(validateField('minutes_per_day', NaN, today)).toBe('errMinutesRange');
    expect(validateField('minutes_per_day', 90, today)).toBeUndefined();
  });
  it('days per week: 3–7', () => {
    expect(validateField('days_per_week', 2, today)).toBe('errDaysRange');
    expect(validateField('days_per_week', 7, today)).toBeUndefined();
  });
  it('reminder time: 08:00–22:00', () => {
    expect(validateField('reminder_time', '07:59', today)).toBe('errReminderRange');
    expect(validateField('reminder_time', '22:01', today)).toBe('errReminderRange');
    expect(validateField('reminder_time', 'abc', today)).toBe('errReminderRange');
    expect(validateField('reminder_time', '08:00', today)).toBeUndefined();
    expect(validateField('reminder_time', null, today)).toBeUndefined();
  });
  it('exam date: empty or from today', () => {
    expect(validateField('exam_date', '2026-11-05', today)).toBe('errExamDatePast');
    expect(validateField('exam_date', '2026-11-06', today)).toBeUndefined();
    expect(validateField('exam_date', null, today)).toBeUndefined();
    expect(validateField('toeic_exam_date', 'not a date', today)).toBe('errExamDatePast');
  });
  it('bands: 4.0–9.0 in steps of 0.5; TOEIC 10–990', () => {
    expect(validateField('target_overall', 6.5, today)).toBeUndefined();
    expect(validateField('target_overall', 6.3, today)).toBe('errBandStep');
    expect(validateField('target_l', 9.5, today)).toBe('errBandRange');
    expect(validateField('toeic_target', 5, today)).toBe('errToeicRange');
    expect(validateField('toeic_target', 'abc' as never, today)).toBe('errToeicRange');
    expect(validateField('toeic_target', 990, today)).toBeUndefined();
  });
});

describe('orderedSections', () => {
  const ids = (p: 'ielts' | 'toeic') => orderedSections(p).map((s) => s.id);
  it('puts the chosen program first and study last', () => {
    expect(ids('ielts')).toEqual(['ielts', 'toeic', 'study']);
    expect(ids('toeic')).toEqual(['toeic', 'ielts', 'study']);
  });
});
