"use client";

import type { Profile } from "@exam-prep/shared";
import { PageTitle } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import type { Program } from "@/shared/config";
import { useSettings } from "../model/use-settings";
import { SettingsDesktop } from "./settings-desktop";
import { AppVersion } from "@/features/account-menu";
import { SettingsList } from "./settings-list";

export function SettingsForm({
  profile,
  usage,
  locale,
  program,
  webVersion,
}: {
  profile: Profile;
  usage: { used: number; limit: number };
  locale: Locale;
  program: Program;
  webVersion: string;
}) {
  const s = useSettings(profile, locale);
  const tr = (key: string) => t(locale, key);

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageTitle>{tr("settings")}</PageTitle>

      <div className="md:hidden">
        <SettingsList
          locale={locale}
          program={program}
          saved={s.saved}
          today={s.today}
          usage={usage}
          voice={s.voice}
          theme={s.theme}
          pending={s.pending}
          saveField={s.saveField}
          changeVoice={s.changeVoice}
          changeTheme={s.changeTheme}
          changeLocale={s.changeLocale}
          changeProgram={s.changeProgram}
        />
      </div>

      <SettingsDesktop s={s} locale={locale} program={program} usage={usage} />

      <AppVersion locale={locale} webVersion={webVersion} />
    </div>
  );
}
