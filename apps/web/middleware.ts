import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/signup", "/forgot", "/auth/callback", "/auth/native-google", "/terms", "/privacy"];

// The APK shell adds this token to its WebView user agent (apps/mobile/src/features/web/navigation.ts).
const APP_UA_TOKEN = "ExamPrepApp";
const APP_COOKIE = "app_ok";
const APK_URL = process.env.APP_APK_URL || "https://github.com/danhbuidcn/exam-prep-web/releases/latest";

// Paths a plain browser may still call when APP_ONLY=1: app API, legal pages, Google callbacks, static files (have an extension).
const isOpenToBrowser = (pathname: string, request: NextRequest) =>
  pathname.startsWith("/api/v1/") ||
  (pathname === "/api/ai/run" && request.headers.has("x-cron-token")) ||
  pathname === "/auth/callback" ||
  pathname === "/auth/native-google" ||
  pathname === "/terms" ||
  pathname === "/privacy" ||
  /\.[a-z0-9]+$/i.test(pathname);

// Runs on the blocked page. In the app: drop the stale service worker and its caches, then reload (at most once).
// Everywhere: point the button at the newest APK; on any error the link stays as it is.
const PAGE_SCRIPT = `(function(){var a=document.querySelector("a");fetch("/api/v1/app-version").then(function(r){return r.json()}).then(function(d){if(d&&typeof d.updateUrl==="string"&&d.updateUrl.indexOf("https://github.com/")===0&&a)a.href=d.updateUrl}).catch(function(){});if(navigator.userAgent.indexOf("${APP_UA_TOKEN}")<0||sessionStorage.getItem("sw-reset"))return;sessionStorage.setItem("sw-reset","1");var w=navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(function(l){return Promise.all(l.map(function(x){return x.unregister()}))}):Promise.resolve();w.then(function(){return window.caches?caches.keys().then(function(k){return Promise.all(k.map(function(n){return caches.delete(n)}))}):0}).then(function(){location.reload()},function(){})})();`;

const appOnlyPage = () =>
  new NextResponse(
    `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chỉ dùng trong app</title></head><body style="font-family:system-ui,sans-serif;max-width:420px;margin:15vh auto;padding:0 20px;text-align:center"><h1>Chỉ dùng trong app</h1><p>Exam Prep chỉ mở được trong app Android. Hãy tải app bản mới nhất.</p><p><a href="${APK_URL}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none">Tải app (APK)</a></p><script>${PAGE_SCRIPT}</script></body></html>`,
    { status: 403, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );

export async function middleware(request: NextRequest) {
  const response = await handle(request);
  if ((request.headers.get("user-agent") ?? "").includes(APP_UA_TOKEN))
    response.cookies.set(APP_COOKIE, "1", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return response;
}

async function handle(request: NextRequest) {
  if (
    process.env.APP_ONLY === "1" &&
    !(request.headers.get("user-agent") ?? "").includes(APP_UA_TOKEN) &&
    request.cookies.get(APP_COOKIE)?.value !== "1" &&
    !isOpenToBrowser(request.nextUrl.pathname, request)
  )
    return appOnlyPage();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  const { data: claimsData } = await supabase.auth.getClaims();
  const data = { user: claimsData?.claims?.sub ? claimsData.claims : null };
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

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
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest).*)"],
};
