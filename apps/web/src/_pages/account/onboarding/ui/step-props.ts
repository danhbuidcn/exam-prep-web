import type { Draft } from "@exam-prep/shared";
import type { Locale } from "@exam-prep/i18n";

export type StepProps = {
  d: Draft;
  set: (patch: Partial<Draft>) => void;
  tr: (key: string) => string;
  locale: Locale;
  today: string;
  daysPerWeek: number;
  valid: boolean;
};
