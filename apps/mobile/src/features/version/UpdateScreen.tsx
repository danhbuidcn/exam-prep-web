import { useTranslation } from "react-i18next";
import { Linking, Text } from "react-native";

import { Button, Screen } from "@/features/shell/ui";

/** Blocks the app until the user installs a newer build. */
export function UpdateScreen({ updateUrl }: { updateUrl: string | null }) {
  const { t } = useTranslation();
  return (
    <Screen title={t("version.updateTitle")}>
      <Text>{t("version.updateBody")}</Text>
      {updateUrl ? <Button label={t("version.updateButton")} onPress={() => void Linking.openURL(updateUrl)} /> : null}
    </Screen>
  );
}
