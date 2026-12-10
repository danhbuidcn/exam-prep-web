import type { Option } from "@/shared/ui";
import type { Locale } from "@exam-prep/i18n";
import type { Program } from "@/shared/config";
import type { Theme } from "./apply-theme";
import { BAND_OPTIONS, bandValue, localeOptions, moduleOptions, programOptions, themeOptions, timezoneOptions } from "./settings-options";
import type { SettingsDraft } from "./settings-validation";

export type Pick = "target_overall" | "ielts_module" | "timezone" | "program" | "theme" | "locale";

export type PickEntry = { title: string; options: Option[]; value: string; onChange: (v: string) => void };

export function pickTable({
  tr,
  saved,
  program,
  theme,
  locale,
  saveField,
  changeProgram,
  changeTheme,
  changeLocale,
}: {
  tr: (key: string) => string;
  saved: SettingsDraft;
  program: Program;
  theme: Theme;
  locale: Locale;
  saveField: (patch: Partial<SettingsDraft>) => Promise<string | null>;
  changeProgram: (v: Program) => void;
  changeTheme: (v: Theme) => void;
  changeLocale: (v: Locale) => void;
}): Record<Pick, PickEntry> {
  return {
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
}
