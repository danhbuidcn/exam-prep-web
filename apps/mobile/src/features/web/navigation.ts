const SIGN_IN_HOSTS = ["accounts.google.com", "accounts.youtube.com"];

export const hostOf = (url: string) => /^https?:\/\/([^/:?#]+)/i.exec(url)?.[1]?.toLowerCase() ?? null;

export const isInternalUrl = (url: string, appUrl: string) => {
  const host = hostOf(url);
  if (host === null) return false;
  return host === hostOf(appUrl) || host.endsWith(".supabase.co") || SIGN_IN_HOSTS.includes(host);
};

export const staysInApp = (url: string, appUrl: string) => /^(about|data|blob):/i.test(url) || isInternalUrl(url, appUrl);

export const CHROME_USER_AGENT =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 ExamPrepApp";

export const MAX_LOAD_RETRIES = 3;
export const LOAD_RETRY_DELAY_MS = 800;

export const shouldRetryLoad = (retriesDone: number) => retriesDone < MAX_LOAD_RETRIES;

export const AUTH_DEEP_LINK = "examprep://auth/callback";

/**
 * Google sign-in must run in the phone's Chrome (it lists the device's Google accounts; a WebView does not).
 * Given the Supabase authorize URL the WebView is about to load, return the same URL with `redirect_to`
 * pointing at the app deep link, plus the web `next` path to resume afterwards. Null for any other URL.
 */
export const googleAuthRequest = (url: string) => {
  const host = hostOf(url);
  if (host === null || !host.endsWith(".supabase.co")) return null;
  let authorize: URL;
  try {
    authorize = new URL(url);
  } catch {
    return null;
  }
  if (authorize.pathname !== "/auth/v1/authorize" || authorize.searchParams.get("provider") !== "google") return null;
  let next = "/";
  try {
    const candidate = new URL(authorize.searchParams.get("redirect_to") ?? "").searchParams.get("next");
    if (candidate?.startsWith("/") && !candidate.startsWith("//") && !candidate.includes("\\")) next = candidate;
  } catch {
    // no usable redirect_to: resume at the home page
  }
  authorize.searchParams.set("redirect_to", AUTH_DEEP_LINK);
  return { url: authorize.toString(), next };
};

/** The WebView page that finishes sign-in (the PKCE verifier cookie lives in the WebView), or null if the link is not ours / has no code. */
export const authCallbackUrl = (returned: string, appUrl: string, next: string) => {
  if (!returned.startsWith(`${AUTH_DEEP_LINK}?`)) return null;
  let code: string | null;
  try {
    code = new URL(returned).searchParams.get("code");
  } catch {
    return null;
  }
  if (!code) return null;
  return `${appUrl}/auth/callback?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`;
};

/**
 * Script for the WebView after the phone's account picker returned a Google ID token: post it to the web app
 * (header `x-exam-app` is required by the route), then open `next` on success or `/login` on failure.
 */
export const nativeSignInScript = (idToken: string, next: string) =>
  `fetch("/auth/native-google",{method:"POST",headers:{"content-type":"application/json","x-exam-app":"1"},body:JSON.stringify({idToken:${JSON.stringify(idToken)}})})` +
  `.then(function(r){window.location.replace(r.ok?${JSON.stringify(next)}:"/login")})` +
  `.catch(function(){window.location.replace("/login")});true;`;
