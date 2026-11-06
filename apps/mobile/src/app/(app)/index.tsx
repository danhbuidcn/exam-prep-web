import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/AuthProvider';
import { Button, Screen } from '@/features/auth/ui';

// Placeholder home; real screens come in later sprints.
export default function Home() {
  const { t } = useTranslation();
  const { session, signOut } = useAuth();
  return (
    <Screen title={t('appName')}>
      {session?.user.email ? <Text>{t('signedInAs', { email: session.user.email })}</Text> : null}
      <Button secondary label={t('auth.logout')} onPress={() => void signOut()} />
    </Screen>
  );
}
