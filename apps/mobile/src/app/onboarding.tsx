import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/AuthProvider';
import { Button, Screen } from '@/features/auth/ui';

// Placeholder: step 12 builds the 10-step survey here.
export default function Onboarding() {
  const { t } = useTranslation();
  const { signOut } = useAuth();
  return (
    <Screen title={t('onboarding.title')}>
      <Button secondary label={t('auth.logout')} onPress={() => void signOut()} />
    </Screen>
  );
}
