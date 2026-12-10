"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { todayInTimezone, type Profile } from "@exam-prep/shared";
import { t, validationMessages, type Locale } from "@exam-prep/i18n";
import type { Program } from "@/shared/config";
import { setLocaleAction, setProgramAction, setThemeAction } from "../api/preference-actions";
import { saveSettings, setVoiceConsent } from "../api/settings-actions";
import { applyTheme, type Theme } from "./apply-theme";
import { draftFromProfile, validateSettings, type SettingsDraft, type SettingsErrors, type SettingsField } from "./settings-validation";

export type { Theme } from "./apply-theme";

export function useSettings(profile: Profile, locale: Locale) {
  const router = useRouter();
  const [saved, setSaved] = useState<SettingsDraft>(() => draftFromProfile(profile));
  const [draft, setDraft] = useState<SettingsDraft>(saved);
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [voice, setVoice] = useState(profile.send_audio_to_ai);
  const [theme, setTheme] = useState<Theme>(profile.theme === "light" || profile.theme === "dark" ? profile.theme : "system");
  const [pending, start] = useTransition();
  const tr = (key: string) => t(locale, key);
  const today = todayInTimezone(profile.timezone);
  const err = (f: SettingsField) => (errors[f] ? validationMessages[locale][errors[f]!] : undefined);
  const set = (patch: Partial<SettingsDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const save = () => {
    const found = validateSettings(draft, today);
    setErrors(found);
    if (Object.keys(found).length) return;
    start(async () => {
      const res = await saveSettings(draft);
      if (res.errors) setErrors(res.errors);
      else if (res.failed) toast.error(tr("saveFailed"));
      else {
        setSaved(draft);
        toast.success(tr("saved"));
      }
    });
  };
  const saveField = async (patch: Partial<SettingsDraft>): Promise<string | null> => {
    const next = { ...saved, ...patch };
    const found = validateSettings(next, today);
    const first = Object.values(found)[0];
    if (first) return validationMessages[locale][first];
    const res = await saveSettings(next);
    if (res.errors) return validationMessages[locale][Object.values(res.errors)[0]!];
    if (res.failed) return tr("saveFailed");
    setSaved(next);
    setDraft(next);
    toast.success(tr("saved"));
    return null;
  };
  const changeVoice = (granted: boolean) => {
    setVoice(granted);
    start(async () => {
      try {
        await setVoiceConsent(granted);
        toast.success(tr("saved"));
      } catch {
        setVoice(!granted);
        toast.error(tr("saveFailed"));
      }
    });
  };
  const changeTheme = (v: Theme) => {
    setTheme(v);
    applyTheme(v);
    start(() => setThemeAction(v));
  };
  const changeLocale = (v: Locale) => start(() => setLocaleAction(v));
  const changeProgram = (p: Program) =>
    start(async () => {
      await setProgramAction(p);
      router.push(`/${p}/dashboard`);
    });

  return {
    saved,
    draft,
    set,
    errors,
    err,
    voice,
    theme,
    pending,
    today,
    save,
    saveField,
    changeVoice,
    changeTheme,
    changeLocale,
    changeProgram,
  };
}

export type SettingsState = ReturnType<typeof useSettings>;
