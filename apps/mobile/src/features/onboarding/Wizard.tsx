import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { initialDraft, planFor, STEP_COUNT, stepIsValid, todayInTimezone, type Draft } from "@exam-prep/shared";
import { validationMessages } from "@exam-prep/i18n";

import type { Me } from "@/features/auth/useGate";
import { Button, Check, ErrorText, Field } from "@/features/auth/ui";
import { submitSurvey } from "@/features/onboarding/submit";
import { api } from "@/lib/api";

const PURPOSES = ["study", "immigration", "work", "personal"] as const;
const EXPERIENCES = ["first", "mock", "real"] as const;
const TARGET_BANDS = [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];
const BAND_CHOICES = Array.from({ length: 17 }, (_, i) => 1 + i * 0.5);
const DIFFICULTIES = ["writing", "speaking", "listening", "reading", "time", "vocab"] as const;
const MINUTES = [15, 30, 60, 120];
const SKILLS = [
  ["listening", 0.5],
  ["reading", 0.5],
  ["writing", -0.5],
  ["speaking", -0.5],
] as const;
const clampBand = (n: number) => Math.min(9, Math.max(4, n));

function Option({ on, onPress, label, hint, multi }: { on: boolean; onPress: () => void; label: string; hint?: string; multi?: boolean }) {
  return (
    <Pressable
      accessibilityRole={multi ? "checkbox" : "radio"}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[s.option, on && s.optionOn]}
    >
      <Text style={s.optionLabel}>{label}</Text>
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </Pressable>
  );
}

export function Wizard({ me }: { me: Me }) {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const today = todayInTimezone(me.timezone);
  const [step, setStep] = useState(1);
  const [d, setD] = useState<Draft>(() => initialDraft(me.display_name ?? ""));
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<Draft>) => setD((prev) => ({ ...prev, ...patch }));
  const valid = stepIsValid(step, d, today);
  const msgs = validationMessages[i18n.language === "en" ? "en" : "vi"];

  async function finish() {
    setBusy(true);
    setError(undefined);
    const r = await submitSurvey((p, b) => api.post(p, b), d, today);
    if (r.ok)
      await qc.invalidateQueries({ queryKey: ["me"] }); // the gate then opens the app
    else setError(r.code ? msgs[r.code] : t("survey.obSaveFailed"));
    setBusy(false);
  }

  let title = "";
  let hint = "";
  let body: React.ReactNode = null;

  if (step === 1) {
    title = t("survey.obQ1");
    body = (
      <Field
        label={t("survey.obName")}
        value={d.display_name}
        maxLength={50}
        autoCapitalize="words"
        onChangeText={(v) => set({ display_name: v })}
      />
    );
  } else if (step === 2) {
    title = t("survey.obQ2");
    body = PURPOSES.map((p) => (
      <Option key={p} on={d.purpose === p} label={t(`survey.purpose.${p}`)} onPress={() => set({ purpose: p })} />
    ));
  } else if (step === 3) {
    title = t("survey.obQ3");
    body = (
      <>
        <Option on={d.ielts_module === "academic"} label={t("survey.moduleAcademic")} onPress={() => set({ ielts_module: "academic" })} />
        <Option on={d.ielts_module === "general"} label={t("survey.moduleGeneral")} onPress={() => set({ ielts_module: "general" })} />
        <Option
          on={d.ielts_module === "unsure"}
          label={t("survey.moduleUnsure")}
          hint={t("survey.moduleUnsureHint")}
          onPress={() => set({ ielts_module: "unsure" })}
        />
      </>
    );
  } else if (step === 4) {
    title = t("survey.obQ4");
    body = (
      <>
        {EXPERIENCES.map((x) => (
          <Option key={x} on={d.exam_experience === x} label={t(`survey.exp.${x}`)} onPress={() => set({ exam_experience: x })} />
        ))}
        {d.exam_experience && d.exam_experience !== "first" ? (
          <>
            <Text style={s.label}>{t("survey.obCurrentBand")}</Text>
            <View style={s.chips}>
              <Option on={d.current_band === null} label={t("survey.obBandUnknown")} onPress={() => set({ current_band: null })} />
              {BAND_CHOICES.map((b) => (
                <Option key={b} on={d.current_band === b} label={b.toFixed(1)} onPress={() => set({ current_band: b })} />
              ))}
            </View>
          </>
        ) : null}
      </>
    );
  } else if (step === 5) {
    title = t("survey.obQ5");
    body = (
      <>
        <View style={s.chips}>
          {TARGET_BANDS.map((b) => (
            <Option key={b} on={d.target_overall === b} label={b.toFixed(1)} onPress={() => set({ target_overall: b })} />
          ))}
        </View>
        <Text style={s.label}>{t("survey.obSkillTargets")}</Text>
        <View style={s.chips}>
          {SKILLS.map(([skill, delta]) => (
            <View key={skill} style={s.option}>
              <Text style={s.hint}>{t(`survey.skill.${skill}`)}</Text>
              <Text style={s.optionLabel}>{clampBand(d.target_overall + delta).toFixed(1)}</Text>
            </View>
          ))}
        </View>
      </>
    );
  } else if (step === 6) {
    title = t("survey.obQ6");
    hint = t("survey.obQ6Hint");
    const toggle = (x: (typeof DIFFICULTIES)[number]) =>
      set({ difficulties: d.difficulties.includes(x) ? d.difficulties.filter((y) => y !== x) : [...d.difficulties, x] });
    body = DIFFICULTIES.map((x) => (
      <Option key={x} multi on={d.difficulties.includes(x)} label={t(`survey.diff.${x}`)} onPress={() => toggle(x)} />
    ));
  } else if (step === 7) {
    title = t("survey.obQ7");
    const past = d.exam_date !== "" && d.exam_date < today && !d.no_exam_date;
    const weeks =
      /^\d{4}-\d{2}-\d{2}$/.test(d.exam_date) && !past ? Math.floor((Date.parse(d.exam_date) - Date.parse(today)) / 86_400_000 / 7) : null;
    body = (
      <>
        <Field
          label={`${t("survey.obExamDate")} (YYYY-MM-DD)`}
          value={d.exam_date}
          editable={!d.no_exam_date}
          maxLength={10}
          keyboardType="numbers-and-punctuation"
          onChangeText={(v) => set({ exam_date: v })}
        />
        {past ? <ErrorText>{msgs.errExamDatePast}</ErrorText> : null}
        <Check label={t("survey.obNoExamDate")} value={d.no_exam_date} onChange={(v) => set({ no_exam_date: v })} />
        {weeks !== null ? <Text style={s.note}>{t("survey.obWeeksLeft", { n: weeks })}</Text> : null}
      </>
    );
  } else if (step === 8) {
    title = t("survey.obQ8");
    body = MINUTES.map((m) => (
      <Option
        key={m}
        on={d.minutes_per_day === m}
        label={t(m === 120 ? "survey.obMinutesMore" : "survey.obMinutes", { n: m })}
        onPress={() => set({ minutes_per_day: m })}
      />
    ));
  } else if (step === 9) {
    title = t("survey.obQ9");
    const plan = planFor(d, me.days_per_week, today);
    body = (
      <>
        <Text style={s.big}>{t("survey.obHoursPerWeek", { n: plan.hoursPerWeek })}</Text>
        <Text style={s.note}>
          {plan.veryAmbitious
            ? t("survey.obAmbitious", {
                gain: plan.bandsToGain,
                min: plan.hoursNeeded.min,
                max: plan.hoursNeeded.max,
                have: plan.hoursAvailable ?? 0,
              })
            : t("survey.obEnough")}
        </Text>
      </>
    );
  } else {
    title = t("survey.obQ10");
    body = (
      <>
        <Field
          label={t("survey.obReminder")}
          value={d.reminder_time}
          maxLength={5}
          keyboardType="numbers-and-punctuation"
          onChangeText={(v) => set({ reminder_time: v })}
        />
        {!valid && d.reminder_time.length >= 4 ? <ErrorText>{msgs.errReminderRange}</ErrorText> : null}
      </>
    );
  }

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.header}>
        <Text style={s.hint}>
          {t("survey.obStep")} {step}/{STEP_COUNT}
        </Text>
        <View style={s.track} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: STEP_COUNT, now: step }}>
          <View style={[s.fill, { width: `${(step / STEP_COUNT) * 100}%` }]} />
        </View>
      </View>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>{title}</Text>
        {hint ? <Text style={s.hint}>{hint}</Text> : null}
        {body}
        <ErrorText>{error}</ErrorText>
      </ScrollView>
      <View style={s.nav}>
        {step > 1 ? <Button secondary label={t("survey.obBack")} onPress={() => setStep(step - 1)} /> : <View />}
        {step < STEP_COUNT ? (
          <Button
            label={t("survey.obNext")}
            disabled={!valid}
            onPress={() => {
              setError(undefined);
              setStep(step + 1);
            }}
          />
        ) : (
          <Button label={t("survey.obFinish")} disabled={!valid || busy} onPress={finish} />
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  header: { padding: 16, gap: 8 },
  track: { height: 8, borderRadius: 4, backgroundColor: "#e2e8f0", overflow: "hidden" },
  fill: { height: "100%", backgroundColor: "#2563eb" },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: "700" },
  hint: { fontSize: 13, color: "#64748b" },
  label: { fontSize: 14, fontWeight: "500", marginTop: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 12, padding: 14, minHeight: 48, justifyContent: "center" },
  optionOn: { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
  optionLabel: { fontSize: 16, fontWeight: "500" },
  note: { padding: 12, borderRadius: 10, backgroundColor: "#eff6ff", fontSize: 14, lineHeight: 20 },
  big: { fontSize: 28, fontWeight: "700" },
  nav: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
});
