import { Link } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { signUp } from "@/features/auth/authActions";
import { Button, Check, ErrorText, Field, InfoText, Screen } from "@/features/auth/ui";
import { supabase } from "@/lib/supabase";

export default function Register() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [voice, setVoice] = useState(false);
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(undefined);
    const r = await signUp(supabase.auth, { email, password, terms, voice });
    if (!r.ok) setError(t(`errors.${r.error}`));
    else if (r.needsEmailConfirm) setInfo(t("auth.confirmEmail"));
    setBusy(false);
  }

  return (
    <Screen title={t("auth.registerTitle")}>
      <Field label={t("auth.email")} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      <Field label={t("auth.password")} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
      <Check label={t("auth.consentTerms")} value={terms} onChange={setTerms} />
      <Check label={t("auth.consentVoice")} value={voice} onChange={setVoice} />
      <ErrorText>{error}</ErrorText>
      <InfoText>{info}</InfoText>
      <Button label={t("auth.register")} onPress={submit} disabled={busy || !email || !password || !terms} />
      <Link href="/login" asChild>
        <Button secondary label={t("auth.toLogin")} onPress={() => {}} />
      </Link>
    </Screen>
  );
}
