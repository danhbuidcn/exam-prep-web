"use client";

import { type Locale } from "@exam-prep/i18n";
import { SpeakingScreen } from "@/features/writing-speaking";
import type { SpeakingTaking } from "@/features/writing-speaking";
import { SettingsButton, useImpSettings } from "./impromptu-settings";

export function ImpromptuRun({ data, locale }: { data: SpeakingTaking; locale: Locale }) {
  const [settings, update] = useImpSettings();
  return (
    <SpeakingScreen
      data={data}
      locale={locale}
      exitHref="/ielts/impromptu"
      impromptu={{
        prepSeconds: Number(settings.prep),
        showHints: settings.hints,
        settingsSlot: <SettingsButton settings={settings} update={update} locale={locale} />,
      }}
    />
  );
}
