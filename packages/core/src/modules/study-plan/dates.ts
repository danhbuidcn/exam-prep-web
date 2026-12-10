const toTime = (day: string) => Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
const fromTime = (time: number) => new Date(time).toISOString().slice(0, 10);

export const addDays = (day: string, days: number) => fromTime(toTime(day) + days * 86_400_000);

export const daysBetween = (from: string, to: string) => Math.round((toTime(to) - toTime(from)) / 86_400_000);

export const weekdayOf = (day: string) => (new Date(toTime(day)).getUTCDay() + 6) % 7;

export const mondayOf = (day: string) => addDays(day, -weekdayOf(day));

export const weekIndexOf = (start: string, day: string) => Math.floor(daysBetween(start, mondayOf(day)) / 7) + 1;

export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));
