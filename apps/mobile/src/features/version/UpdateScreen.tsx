import { useTranslation } from "react-i18next";
import { Linking, Text } from "react-native";

import { Button, Screen, useShellColors } from "@/features/shell/ui";

/** Blocks the app until the user installs a newer build. */
export function UpdateScreen({ updateUrl }: { updateUrl: string | null }) {
  const { t } = useTranslation();
  const colors = useShellColors();
  return (
    <Screen title={t("version.updateTitle")}>
      <Text style={{ color: colors.text }}>{t("version.updateBody")}</Text>
      {updateUrl ? <Button label={t("version.updateButton")} onPress={() => void Linking.openURL(updateUrl)} /> : null}
    </Screen>
  );
}
