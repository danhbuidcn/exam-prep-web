import { NextResponse, type NextRequest } from "next/server";
import { userDb } from "@/shared/server";

export const dynamic = "force-dynamic";

/**
 * Sign-in for the Android app: the app gets a Google ID token from the phone's account picker and the WebView
 * posts it here. The custom header makes browsers send a CORS preflight, so other sites cannot trigger this
 * (no login CSRF). The token is never logged or put in a URL.
 */
export async function POST(request: NextRequest) {
  if (request.headers.get("x-exam-app") !== "1") return NextResponse.json({ ok: false }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const idToken = typeof body === "object" && body !== null ? (body as { idToken?: unknown }).idToken : null;
  if (typeof idToken !== "string" || idToken.length === 0) return NextResponse.json({ ok: false }, { status: 400 });
  const { error } = await (await userDb()).auth.signInWithIdToken({ provider: "google", token: idToken });
  if (error) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true });
}
