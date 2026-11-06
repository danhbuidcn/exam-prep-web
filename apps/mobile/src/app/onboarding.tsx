import { useProfile } from '@/features/auth/useGate';
import { Wizard } from '@/features/onboarding/Wizard';

export default function Onboarding() {
  const { data } = useProfile();
  return data ? <Wizard me={data} /> : null;
}
