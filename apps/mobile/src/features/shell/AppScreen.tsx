import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/features/shell/AppHeader";

export function AppScreen({ title, back, children }: { title: string; back?: boolean; children: ReactNode }) {
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <AppHeader title={title} back={back} />
      <View style={s.body}>{children}</View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f8fafc" },
  body: { flex: 1 },
});
