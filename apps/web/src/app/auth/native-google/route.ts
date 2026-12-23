import { NextResponse, type NextRequest } from "next/server";
import { userDb } from "@/shared/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (request.headers.get("x-exam-app") !== "1") return NextResponse.json({ ok: false }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const idToken = typeof body === "object" && body !== null ? (body as { idToken?: unknown }).idToken : null;
  if (typeof idToken !== "string" || idToken.length === 0) return NextResponse.json({ ok: false }, { status: 400 });
  const { error } = await (await userDb()).auth.signInWithIdToken({ provider: "google", token: idToken });
  if (error) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true });
}
