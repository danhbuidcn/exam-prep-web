import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth/safe-next";
import { getConsents, recordSignUpConsents } from "@/lib/api";
import { userDb } from "@/lib/db/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  if (code) {
    const { error } = await (await userDb()).auth.exchangeCodeForSession(code);
    if (!error) {
      await recordPendingConsents();
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/login`);
}

/** A user who confirmed their email after signing up has no consent rows yet: write them now. */
async function recordPendingConsents() {
  const { data } = await (await userDb()).auth.getUser();
  const meta = data.user?.user_metadata;
  if (!meta || typeof meta.consent_voice !== "boolean") return;
  if ((await getConsents()).terms) return;
  await recordSignUpConsents(meta.consent_voice);
}
