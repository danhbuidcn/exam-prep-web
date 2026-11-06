export type Gate = 'loading' | 'signedOut' | 'needsSurvey' | 'ready';

/** Which part of the app the user may see. `onboardedAt` is undefined until the profile has loaded. */
export function gateFor(input: { authLoading: boolean; signedIn: boolean; onboardedAt: string | null | undefined }): Gate {
  if (input.authLoading) return 'loading';
  if (!input.signedIn) return 'signedOut';
  if (input.onboardedAt === undefined) return 'loading';
  return input.onboardedAt ? 'ready' : 'needsSurvey';
}
