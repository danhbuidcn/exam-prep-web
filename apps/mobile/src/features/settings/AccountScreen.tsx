import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/features/auth/AuthProvider";
import { changePassword, deleteAccount } from "@/features/auth/authActions";
import { Button, ErrorText, Field, InfoText } from "@/features/auth/ui";
import { Dialog } from "@/features/shell/Dialog";
import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";

/** Email, change password, and "Your rights": Terms, Privacy, delete account. */
export function AccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { session } = useAuth();
  const [dialog, setDialog] = useState<"password" | "delete" | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [busy, setBusy] = useState(false);

  const close = () => {
    setDialog(null);
    setPassword("");
    setConfirm("");
    setError(undefined);
  };

  async function savePassword() {
    setBusy(true);
    const r = await changePassword(supabase.auth, password, confirm);
    setBusy(false);
    if (!r.ok) return setError(t(`account.${r.error}`));
    close();
    setInfo(t("account.infoPasswordChanged"));
  }

  async function remove() {
    setBusy(true);
    // On success the session is dropped and the gate sends the user to the login screen.
    const ok = await deleteAccount(() => api.delete("/me"), supabase.auth);
    setBusy(false);
    if (!ok) setError(t("account.deleteFailed"));
  }

  return (
    <>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.card}>
          <Item label={t("account.email")} value={session?.user.email ?? ""} />
          <Item
            label={t("account.changePassword")}
            value={t("account.passwordHint")}
            onPress={() => {
              setInfo(undefined);
              setDialog("password");
            }}
          />
        </View>
        <InfoText>{info}</InfoText>
        <View style={s.card}>
          <Text style={s.cardTitle}>{t("account.yourRights")}</Text>
          <Item label={t("account.termsLink")} value={t("account.view")} onPress={() => router.push("/legal/terms")} />
          <Item label={t("account.privacyLink")} value={t("account.view")} onPress={() => router.push("/legal/privacy")} />
          <Item label={t("account.deleteAccount")} value="" danger onPress={() => setDialog("delete")} />
        </View>
      </ScrollView>

      <Dialog visible={dialog === "password"} title={t("account.changePassword")} onClose={close}>
        <Field
          label={t("account.newPassword")}
          value={password}
          secureTextEntry
          onChangeText={(v) => {
            setPassword(v);
            setError(undefined);
          }}
        />
        <Field
          label={t("account.confirmPassword")}
          value={confirm}
          secureTextEntry
          onChangeText={(v) => {
            setConfirm(v);
            setError(undefined);
          }}
        />
        <ErrorText>{error}</ErrorText>
        <Button label={t("account.savePassword")} disabled={busy} onPress={() => void savePassword()} />
      </Dialog>

      <Dialog visible={dialog === "delete"} title={t("account.deleteTitle")} onClose={close}>
        <Text>{t("account.deleteBody")}</Text>
        <ErrorText>{error}</ErrorText>
        <Button label={t("account.deleteConfirm")} disabled={busy} onPress={() => void remove()} />
        <Button secondary label={t("shell.cancel")} onPress={close} />
      </Dialog>
    </>
  );
}

function Item({ label, value, onPress, danger }: { label: string; value: string; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole={onPress ? "button" : undefined} disabled={!onPress} onPress={onPress} style={s.item}>
      <Text style={[s.itemLabel, danger && s.danger]}>{label}</Text>
      <Text style={s.itemValue} numberOfLines={1}>
        {value}
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  card: { backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#e2e8f0", paddingHorizontal: 16 },
  cardTitle: { fontSize: 17, fontWeight: "700", paddingTop: 14, paddingBottom: 6 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  itemLabel: { fontSize: 16, flexShrink: 1 },
  itemValue: { fontSize: 15, color: "#64748b", flexShrink: 1, textAlign: "right" },
  danger: { color: "#dc2626" },
});
