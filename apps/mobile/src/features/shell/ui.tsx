import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/** Shell colors; match the splash screen backgrounds in app.config.ts. */
export function useShellColors() {
  const dark = useColorScheme() === "dark";
  return dark
    ? { background: "#111716", title: "#F1F5F9", text: "#CBD5E1", accent: "#2DD4BF" }
    : { background: "#F8FAFA", title: "#0F172A", text: "#475569", accent: "#0F766E" };
}

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const colors = useShellColors();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.title }]}>{title}</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useShellColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button, { backgroundColor: colors.accent }]}>
      <Text style={[styles.buttonText, { color: colors.background }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: {
    flex: 1,
    padding: 24,
    gap: 14,
    justifyContent: "center",
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
    alignItems: "stretch",
  },
  title: { fontSize: 26, fontWeight: "700", marginBottom: 8, textAlign: "left" },
  button: { borderRadius: 10, padding: 14, alignItems: "center", minHeight: 48, justifyContent: "center" },
  buttonText: { fontSize: 16, fontWeight: "600" },
});
