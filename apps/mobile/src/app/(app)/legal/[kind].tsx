import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text } from "react-native";
import { LEGAL_UPDATED, legalContent, type LegalKind } from "@exam-prep/i18n";

import { AppScreen } from "@/features/shell/AppScreen";

/** Terms of Use or Privacy Policy (Vietnamese text), same words as the web pages. */
export default function Legal() {
  const { t } = useTranslation();
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const doc = legalContent("vi")[kind === "privacy" ? "privacy" : ("terms" satisfies LegalKind)];
  return (
    <AppScreen title={doc.title} back>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.updated}>{t("account.legalUpdated", { date: LEGAL_UPDATED })}</Text>
        {doc.sections.map((sec, i) => (
          <Text key={sec.title} style={s.block}>
            <Text style={s.heading}>{`${i + 1}. ${sec.title}\n`}</Text>
            {sec.lines.join("\n")}
          </Text>
        ))}
      </ScrollView>
    </AppScreen>
  );
}

const s = StyleSheet.create({
  content: { padding: 20, gap: 16 },
  updated: { color: "#64748b" },
  block: { fontSize: 15, lineHeight: 22 },
  heading: { fontSize: 17, fontWeight: "700" },
});
