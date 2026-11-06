import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/signup", "/forgot", "/auth/callback", "/terms", "/privacy"];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
        },
      },
    },
  );
  // getClaims() refreshes an expired session and verifies the JWT locally (no Auth round trip).
  const { data: claimsData } = await supabase.auth.getClaims();
  const data = { user: claimsData?.claims?.sub ? claimsData.claims : null };
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // The job runner checks x-cron-token itself; every other /api/* route needs a session.
  // /api/v1 checks its own bearer token (mobile has no cookie session).
  const isApiV1 = pathname.startsWith("/api/v1/");
  const isCronCall = pathname === "/api/ai/run" && request.headers.has("x-cron-token");

  if (!data.user && !isPublic && !isCronCall && !isApiV1) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (data.user && (pathname === "/login" || pathname === "/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  // Only static assets skip the session check; /api/* is authenticated by default.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
