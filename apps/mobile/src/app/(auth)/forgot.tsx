import { Link } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { requestPasswordReset } from '@/features/auth/authActions';
import { Button, Field, InfoText, Screen } from '@/features/auth/ui';
import { supabase } from '@/lib/supabase';

export default function Forgot() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    await requestPasswordReset(supabase.auth, email);
    setSent(true);
    setBusy(false);
  }

  return (
    <Screen title={t('auth.forgotTitle')}>
      <Field label={t('auth.email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      <InfoText>{sent ? t('auth.resetSent') : undefined}</InfoText>
      <Button label={t('auth.sendReset')} onPress={submit} disabled={busy || !email} />
      <Link href="/login" asChild>
        <Button secondary label={t('auth.toLogin')} onPress={() => {}} />
      </Link>
    </Screen>
  );
}
