import { Tabs } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";

import { useProfile } from "@/features/auth/useGate";
import { MoreDialog } from "@/features/shell/MoreDialog";

const glyph = (g: string) => {
  const Icon = () => <Text style={{ fontSize: 18 }}>{g}</Text>;
  return Icon;
};

/** Bottom tabs: Overview · Plan · Mock tests · Stats · More (More opens a dialog instead of a page). */
export default function TabsLayout() {
  const { t } = useTranslation();
  const { data: me } = useProfile();
  const [more, setMore] = useState(false);
  return (
    <>
      <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: "#2563eb" }}>
        <Tabs.Screen name="index" options={{ title: t("nav.dashboard"), tabBarIcon: glyph("⌂") }} />
        <Tabs.Screen name="plan" options={{ title: t("nav.plan"), tabBarIcon: glyph("➜") }} />
        <Tabs.Screen name="mock-tests" options={{ title: t("nav.mock_tests"), tabBarIcon: glyph("✎") }} />
        <Tabs.Screen name="stats" options={{ title: t("nav.stats"), tabBarIcon: glyph("▤") }} />
        <Tabs.Screen
          name="more"
          options={{ title: t("shell.more"), tabBarIcon: glyph("⋯") }}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              setMore(true);
            },
          }}
        />
      </Tabs>
      <MoreDialog program={me?.program === "toeic" ? "toeic" : "ielts"} visible={more} onClose={() => setMore(false)} />
    </>
  );
}
