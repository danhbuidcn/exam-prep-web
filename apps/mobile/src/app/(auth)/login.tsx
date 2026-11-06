import { Link } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { signIn } from '@/features/auth/authActions';
import { Button, ErrorText, Field, Screen } from '@/features/auth/ui';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(undefined);
    const r = await signIn(supabase.auth, email, password);
    if (!r.ok) setError(t(`errors.${r.error}`)); // on success the gate switches screens
    setBusy(false);
  }

  return (
    <Screen title={t('auth.loginTitle')}>
      <Field label={t('auth.email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      <Field label={t('auth.password')} value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
      <ErrorText>{error}</ErrorText>
      <Button label={t('auth.login')} onPress={submit} disabled={busy || !email || !password} />
      <Link href="/forgot" asChild>
        <Button secondary label={t('auth.forgot')} onPress={() => {}} />
      </Link>
      <Link href="/register" asChild>
        <Button secondary label={t('auth.toRegister')} onPress={() => {}} />
      </Link>
    </Screen>
  );
}
