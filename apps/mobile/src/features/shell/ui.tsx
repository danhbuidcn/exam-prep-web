import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFA" },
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
  title: { fontSize: 26, fontWeight: "700", marginBottom: 8, color: "#0F172A", textAlign: "left" },
  button: { backgroundColor: "#0F766E", borderRadius: 10, padding: 14, alignItems: "center", minHeight: 48, justifyContent: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
