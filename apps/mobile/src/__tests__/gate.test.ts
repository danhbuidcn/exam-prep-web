import { describe, expect, it } from '@jest/globals';

import { gateFor } from '@/features/auth/gate';

const base = { authLoading: false, signedIn: true, onboardedAt: '2026-11-06T00:00:00Z' as string | null | undefined };

describe('gateFor', () => {
  it('waits while the session loads', () => expect(gateFor({ ...base, authLoading: true })).toBe('loading'));
  it('sends signed-out users to login', () => expect(gateFor({ ...base, signedIn: false })).toBe('signedOut'));
  it('waits while the profile loads', () => expect(gateFor({ ...base, onboardedAt: undefined })).toBe('loading'));
  it('sends users without a survey to onboarding', () => expect(gateFor({ ...base, onboardedAt: null })).toBe('needsSurvey'));
  it('lets surveyed users in', () => expect(gateFor(base)).toBe('ready'));
});
