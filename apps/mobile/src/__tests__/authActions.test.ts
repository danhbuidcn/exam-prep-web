import { describe, expect, it, jest } from '@jest/globals';

import { requestPasswordReset, signIn, signUp } from '@/features/auth/authActions';

const auth = () => ({
  signInWithPassword: jest.fn(async (_a: unknown) => ({ data: {}, error: null as unknown })),
  signUp: jest.fn(async (_a: unknown) => ({ data: { session: {} } as { session: unknown }, error: null as unknown })),
  resetPasswordForEmail: jest.fn(async (_a: unknown, _b?: unknown) => ({ data: {}, error: null })),
  signOut: jest.fn(),
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const asAuth = (a: ReturnType<typeof auth>) => a as any;

describe('signIn', () => {
  it('maps any Supabase error to badCredentials', async () => {
    const a = auth();
    a.signInWithPassword.mockResolvedValue({ data: {}, error: { message: 'Invalid login credentials' } });
    expect(await signIn(asAuth(a), 'a@b.co', 'x')).toEqual({ ok: false, error: 'badCredentials' });
  });
  it('trims the email', async () => {
    const a = auth();
    expect(await signIn(asAuth(a), ' a@b.co ', 'password1')).toEqual({ ok: true });
    expect(a.signInWithPassword).toHaveBeenCalledWith({ email: 'a@b.co', password: 'password1' });
  });
});

describe('signUp', () => {
  it('rejects a short password and a missing terms tick without calling Supabase', async () => {
    const a = auth();
    expect(await signUp(asAuth(a), { email: 'a@b.co', password: 'short', terms: true, voice: false })).toEqual({ ok: false, error: 'passwordShort' });
    expect(await signUp(asAuth(a), { email: 'a@b.co', password: 'longenough', terms: false, voice: false })).toEqual({ ok: false, error: 'termsRequired' });
    expect(a.signUp).not.toHaveBeenCalled();
  });
  it('sends the consents as user metadata', async () => {
    const a = auth();
    await signUp(asAuth(a), { email: 'a@b.co', password: 'longenough', terms: true, voice: true });
    expect(a.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ options: { data: { consent_terms: true, consent_voice: true, policy_version: '2026-11' } } }),
    );
  });
  it('says confirm-email when no session comes back', async () => {
    const a = auth();
    a.signUp.mockResolvedValue({ data: { session: null }, error: null });
    expect(await signUp(asAuth(a), { email: 'a@b.co', password: 'longenough', terms: true, voice: false })).toEqual({ ok: true, needsEmailConfirm: true });
  });
  it('hides the raw error', async () => {
    const a = auth();
    a.signUp.mockResolvedValue({ data: { session: null }, error: { message: 'User already registered' } });
    expect(await signUp(asAuth(a), { email: 'a@b.co', password: 'longenough', terms: true, voice: false })).toEqual({ ok: false, error: 'signUpFailed' });
  });
});

describe('requestPasswordReset', () => {
  it('always answers ok', async () => {
    expect(await requestPasswordReset(asAuth(auth()), 'nobody@b.co')).toEqual({ ok: true });
  });
});
