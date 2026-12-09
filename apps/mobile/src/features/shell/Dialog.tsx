import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text } from "react-native";

/** A box in the middle of the screen; tapping outside closes it. */
export function Dialog({
  title,
  visible,
  onClose,
  children,
}: {
  title?: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="close">
        <Pressable style={s.box} onPress={() => {}}>
          {title ? <Text style={s.title}>{title}</Text> : null}
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
            {children}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function DialogOption({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[s.option, selected && s.optionOn]}
    >
      <Text style={[s.optionText, selected && s.optionTextOn]}>{label}</Text>
      {selected ? <Text style={s.optionTextOn}>✓</Text> : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.5)", justifyContent: "center", padding: 24 },
  box: { backgroundColor: "#fff", borderRadius: 16, padding: 20, maxHeight: "80%" },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  content: { gap: 10 },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  optionOn: { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
  optionText: { fontSize: 16 },
  optionTextOn: { color: "#1d4ed8", fontWeight: "600" },
});
