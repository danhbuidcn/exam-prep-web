import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/AuthProvider';

// Placeholder: step 11 replaces it with the redirect by auth state.
export default function Index() {
  const { t } = useTranslation();
  const { session } = useAuth();
  return (
    <View style={styles.center}>
      <Text style={styles.title}>{t('appName')}</Text>
      {session?.user.email ? <Text>{t('signedInAs', { email: session.user.email })}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 24, fontWeight: '600' },
});
