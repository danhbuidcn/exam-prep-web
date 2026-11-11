// Calendar days as `YYYY-MM-DD` strings. All math is in UTC so time zones never shift a day.

const toTime = (day: string) => Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
const fromTime = (time: number) => new Date(time).toISOString().slice(0, 10);

export const addDays = (day: string, days: number) => fromTime(toTime(day) + days * 86_400_000);

export const daysBetween = (from: string, to: string) => Math.round((toTime(to) - toTime(from)) / 86_400_000);

/** 0 = Monday … 6 = Sunday. */
export const weekdayOf = (day: string) => (new Date(toTime(day)).getUTCDay() + 6) % 7;

/** Monday of the week that contains `day`. */
export const mondayOf = (day: string) => addDays(day, -weekdayOf(day));

/** 1-based week number of `day` counted from the Monday `start`. */
export const weekIndexOf = (start: string, day: string) => Math.floor(daysBetween(start, mondayOf(day)) / 7) + 1;

/** The 7 days of the week starting on Monday `monday`. */
export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));
