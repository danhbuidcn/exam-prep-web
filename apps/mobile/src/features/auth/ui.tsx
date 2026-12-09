import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ReactNode } from "react";

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView style={s.screen}>
      <View style={s.body}>
        <Text style={s.title}>{title}</Text>
        {children}
      </View>
    </SafeAreaView>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, ...rest } = props;
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput style={s.input} autoCapitalize="none" accessibilityLabel={label} {...rest} />
    </View>
  );
}

export function Button({
  label,
  onPress,
  disabled,
  secondary,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[s.btn, secondary && s.btnSecondary, disabled && s.disabled]}
    >
      <Text style={[s.btnText, secondary && s.btnTextSecondary]}>{label}</Text>
    </Pressable>
  );
}

export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={s.check}>
      <View style={[s.box, value && s.boxOn]}>{value ? <Text style={s.tick}>✓</Text> : null}</View>
      <Text style={s.checkText}>{label}</Text>
    </Pressable>
  );
}

export const ErrorText = ({ children }: { children?: string }) => (children ? <Text style={s.error}>{children}</Text> : null);
export const InfoText = ({ children }: { children?: string }) => (children ? <Text style={s.info}>{children}</Text> : null);

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  body: { flex: 1, padding: 24, gap: 14, justifyContent: "center" },
  title: { fontSize: 26, fontWeight: "700", marginBottom: 8 },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: "500" },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 12, fontSize: 16 },
  btn: { backgroundColor: "#2563eb", borderRadius: 10, padding: 14, alignItems: "center", minHeight: 48, justifyContent: "center" },
  btnSecondary: { backgroundColor: "transparent" },
  disabled: { opacity: 0.5 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  btnTextSecondary: { color: "#2563eb" },
  check: { flexDirection: "row", gap: 10, alignItems: "flex-start", minHeight: 44 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: "#64748b", alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  tick: { color: "#fff", fontWeight: "700" },
  checkText: { flex: 1, fontSize: 14, lineHeight: 20 },
  error: { color: "#dc2626", fontSize: 14 },
  info: { color: "#15803d", fontSize: 14 },
});
