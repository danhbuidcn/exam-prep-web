import { useQuery } from "@tanstack/react-query";
import type { Profile } from "@exam-prep/shared";

import { useAuth } from "@/features/auth/AuthProvider";
import { gateFor, type Gate } from "@/features/auth/gate";
import { api } from "@/lib/api";

export type Me = Profile;

export function useProfile() {
  const { session } = useAuth();
  return useQuery({
    queryKey: ["me", session?.user.id],
    queryFn: () => api.get<Me>("/me"),
    enabled: !!session,
  });
}

export function useGate(): { gate: Gate; profileError: boolean; retry: () => void } {
  const { session, loading } = useAuth();
  const profile = useProfile();
  const gate = gateFor({ authLoading: loading, signedIn: !!session, onboardedAt: profile.data?.onboarded_at });
  return { gate, profileError: !!session && profile.isError, retry: () => void profile.refetch() };
}
