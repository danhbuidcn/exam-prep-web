import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PROGRAMS, type Program } from "@exam-prep/shared";

import { useAuth } from "@/features/auth/AuthProvider";
import { useProfile } from "@/features/auth/useGate";
import { Dialog, DialogOption } from "@/features/shell/Dialog";
import { useProgress } from "@/features/shell/useProgress";
import { api } from "@/lib/api";

/** Phone header: program button (or ‹ back) · screen title · avatar menu, then the XP / streak / level line. */
export function AppHeader({ title, back }: { title: string; back?: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const qc = useQueryClient();
  const { session, signOut } = useAuth();
  const { data: me } = useProfile();
  const { data: progress } = useProgress();
  const [menu, setMenu] = useState(false);
  const [picker, setPicker] = useState(false);
  const name = me?.display_name || session?.user.email || "";
  const program: Program = me?.program === "toeic" ? "toeic" : "ielts";

  async function chooseProgram(p: Program) {
    setPicker(false);
    if (p === program) return;
    await api.patch("/me", { program: p });
    await qc.invalidateQueries({ queryKey: ["me"] });
  }

  return (
    <View style={s.wrap}>
      <View style={s.bar}>
        {back ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t("shell.back")} onPress={() => router.back()} style={s.side}>
            <Text style={s.back}>‹</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("shell.program")}
            onPress={() => setPicker(true)}
            style={[s.side, s.pill]}
          >
            <Text style={s.pillText}>{program.toUpperCase()} ▾</Text>
          </Pressable>
        )}
        <Text style={s.title} numberOfLines={1}>
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("shell.accountMenu")}
          onPress={() => setMenu(true)}
          style={[s.side, s.avatarSide]}
        >
          <View style={s.avatar}>
            <Text style={s.avatarText}>{name.slice(0, 1).toUpperCase()}</Text>
          </View>
        </Pressable>
      </View>
      {!back && progress ? (
        <View style={s.stats}>
          <Text style={s.stat}>🔥 {progress.streak}</Text>
          <Text style={s.stat}>
            {t("shell.xp")} {progress.xp}
          </Text>
          <Text style={s.stat}>
            {t("shell.level")} {progress.level}
          </Text>
        </View>
      ) : null}

      <Dialog visible={picker} title={t("shell.program")} onClose={() => setPicker(false)}>
        {PROGRAMS.map((p) => (
          <DialogOption key={p} label={p.toUpperCase()} selected={p === program} onPress={() => void chooseProgram(p)} />
        ))}
      </Dialog>
      <Dialog visible={menu} onClose={() => setMenu(false)}>
        <Text style={s.menuName}>{me?.display_name ?? ""}</Text>
        <Text style={s.menuEmail}>{session?.user.email}</Text>
        <DialogOption
          label={t("shell.account")}
          onPress={() => {
            setMenu(false);
            router.push("/account");
          }}
        />
        <DialogOption
          label={t("shell.settings")}
          onPress={() => {
            setMenu(false);
            router.push("/settings");
          }}
        />
        <DialogOption
          label={t("auth.logout")}
          onPress={() => {
            setMenu(false);
            void signOut();
          }}
        />
      </Dialog>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { borderBottomWidth: 1, borderBottomColor: "#e2e8f0", backgroundColor: "#fff" },
  bar: { flexDirection: "row", alignItems: "center", minHeight: 52, paddingHorizontal: 12 },
  side: { minWidth: 72, minHeight: 44, justifyContent: "center" },
  avatarSide: { alignItems: "flex-end" },
  back: { fontSize: 32, color: "#2563eb", lineHeight: 36 },
  pill: { alignSelf: "center" },
  pillText: { color: "#2563eb", fontWeight: "700" },
  title: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: "700" },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#2563eb", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "700" },
  stats: { flexDirection: "row", justifyContent: "center", gap: 20, paddingBottom: 8 },
  stat: { fontSize: 13, color: "#475569", fontWeight: "600" },
  menuName: { fontSize: 16, fontWeight: "700" },
  menuEmail: { color: "#64748b", marginBottom: 6 },
});
