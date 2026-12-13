const SIGN_IN_HOSTS = ["accounts.google.com", "accounts.youtube.com"];

export const hostOf = (url: string) => /^https?:\/\/([^/:?#]+)/i.exec(url)?.[1]?.toLowerCase() ?? null;

export const isInternalUrl = (url: string, appUrl: string) => {
  const host = hostOf(url);
  if (host === null) return false;
  return host === hostOf(appUrl) || host.endsWith(".supabase.co") || SIGN_IN_HOSTS.includes(host);
};

export const staysInApp = (url: string, appUrl: string) => /^(about|data|blob):/i.test(url) || isInternalUrl(url, appUrl);

export const CHROME_USER_AGENT =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";

export const MAX_LOAD_RETRIES = 3;
export const LOAD_RETRY_DELAY_MS = 800;

export const shouldRetryLoad = (retriesDone: number) => retriesDone < MAX_LOAD_RETRIES;
