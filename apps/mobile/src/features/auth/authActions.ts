import type { SupabaseClient } from '@supabase/supabase-js';
import { POLICY_VERSION } from '@exam-prep/shared';

/** Error keys the screens translate with i18n (`errors.<key>`). */
export type AuthErrorKey = 'badCredentials' | 'passwordShort' | 'termsRequired' | 'signUpFailed';
export type AuthResult = { ok: true; needsEmailConfirm?: boolean } | { ok: false; error: AuthErrorKey };

type Auth = Pick<SupabaseClient['auth'], 'signInWithPassword' | 'signUp' | 'resetPasswordForEmail' | 'signOut'>;

export async function signIn(auth: Auth, email: string, password: string): Promise<AuthResult> {
  const { error } = await auth.signInWithPassword({ email: email.trim(), password });
  return error ? { ok: false, error: 'badCredentials' } : { ok: true };
}

/** Consents travel as user metadata; the database trigger turns them into `consents` rows. */
export async function signUp(
  auth: Auth,
  input: { email: string; password: string; terms: boolean; voice: boolean },
): Promise<AuthResult> {
  if (input.password.length < 8) return { ok: false, error: 'passwordShort' };
  if (!input.terms) return { ok: false, error: 'termsRequired' };
  const { data, error } = await auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: { data: { consent_terms: true, consent_voice: input.voice, policy_version: POLICY_VERSION } },
  });
  if (error) return { ok: false, error: 'signUpFailed' };
  return { ok: true, needsEmailConfirm: !data.session };
}

/** Same answer whether or not the address exists. */
export async function requestPasswordReset(auth: Auth, email: string, redirectTo?: string): Promise<AuthResult> {
  await auth.resetPasswordForEmail(email.trim(), redirectTo ? { redirectTo } : undefined);
  return { ok: true };
}
