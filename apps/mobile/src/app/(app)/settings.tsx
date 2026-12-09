import { useTranslation } from "react-i18next";

import { AppScreen } from "@/features/shell/AppScreen";
import { SettingsScreen } from "@/features/settings/SettingsScreen";

export default function Settings() {
  const { t } = useTranslation();
  return (
    <AppScreen title={t("shell.settings")} back>
      <SettingsScreen />
    </AppScreen>
  );
}
