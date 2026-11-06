import { useTranslation } from 'react-i18next';

import { AccountScreen } from '@/features/settings/AccountScreen';
import { AppScreen } from '@/features/shell/AppScreen';

export default function Account() {
  const { t } = useTranslation();
  return (
    <AppScreen title={t('shell.account')} back>
      <AccountScreen />
    </AppScreen>
  );
}
