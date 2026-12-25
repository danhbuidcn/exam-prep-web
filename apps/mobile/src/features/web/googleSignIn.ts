import { GoogleSignin, isCancelledResponse, statusCodes } from "@react-native-google-signin/google-signin";

type Kind = "cancelled" | "network" | "failed";
const signInError = (kind: Kind) => Object.assign(new Error(kind), { kind });

/** Shows the phone's Google account picker and returns the ID token. Throws GoogleSignInError. */
export async function pickGoogleIdToken(webClientId: string): Promise<string> {
  if (!webClientId) throw signInError("failed");
  try {
    GoogleSignin.configure({ webClientId });
    await GoogleSignin.hasPlayServices();
    // Forget the remembered account so the picker lists all accounts after a sign-out.
    await GoogleSignin.signOut().catch(() => undefined);
    const response = await GoogleSignin.signIn();
    if (isCancelledResponse(response)) throw signInError("cancelled");
    if (!response.data.idToken) throw signInError("failed");
    return response.data.idToken;
  } catch (error) {
    if (typeof (error as { kind?: unknown } | null)?.kind === "string") throw error;
    const code = (error as { code?: string } | null)?.code;
    if (code === statusCodes.SIGN_IN_CANCELLED) throw signInError("cancelled");
    throw signInError(code === statusCodes.IN_PROGRESS ? "cancelled" : /network/i.test(String(error)) ? "network" : "failed");
  }
}

/** Locale key of the message to show, or null when the user cancelled (no message). */
export const googleSignInMessage = (error: unknown) => {
  const kind = (error as { kind?: Kind } | null)?.kind ?? "failed";
  return kind === "cancelled" ? null : kind === "network" ? "signIn.network" : "signIn.failed";
};
