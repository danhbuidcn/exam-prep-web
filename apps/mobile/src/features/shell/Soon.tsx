import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { AppScreen } from "@/features/shell/AppScreen";
import { navLabelKey } from "@/features/shell/moreItems";

/** Page that is not built yet. `navKey` is a menu key such as `mock-tests`. */
export function Soon({ navKey, back }: { navKey: string; back?: boolean }) {
  const { t } = useTranslation();
  return (
    <AppScreen title={t(navLabelKey(navKey))} back={back}>
      <View style={s.box}>
        <Text style={s.title}>{t("shell.comingSoon")}</Text>
        <Text style={s.desc}>{t("shell.comingSoonDesc")}</Text>
      </View>
    </AppScreen>
  );
}

const s = StyleSheet.create({
  box: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  title: { fontSize: 22, fontWeight: "700" },
  desc: { color: "#64748b", textAlign: "center" },
});
