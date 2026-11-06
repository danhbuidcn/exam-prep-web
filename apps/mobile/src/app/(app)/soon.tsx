import { useLocalSearchParams } from 'expo-router';

import { Soon } from '@/features/shell/Soon';

export default function SoonPage() {
  const { key } = useLocalSearchParams<{ key: string }>();
  return <Soon navKey={key ?? 'dashboard'} back />;
}
