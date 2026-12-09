/** Error from /api/v1: `{ error: { code, message } }` with the HTTP status. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export type ApiClientOptions = {
  baseUrl: string;
  /** The current access token, or null when signed out. */
  getToken: () => Promise<string | null>;
  /** Called on a 401 so the app can drop the session and show the login screen. */
  onUnauthorized?: () => void;
  fetchImpl?: typeof fetch;
};

/** Mobile talks only to `/api/v1`, always with the user's token as a Bearer header. */
export function createApiClient({ baseUrl, getToken, onUnauthorized, fetchImpl = fetch }: ApiClientOptions) {
  async function request<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth) {
      const token = await getToken();
      if (!token) {
        onUnauthorized?.();
        throw new ApiError(401, "unauthorized", "Not signed in");
      }
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetchImpl(`${baseUrl.replace(/\/$/, "")}/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.status === 401) onUnauthorized?.();
    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
      throw new ApiError(res.status, payload?.error?.code ?? "internal", payload?.error?.message ?? `HTTP ${res.status}`);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  return {
    get: <T>(path: string) => request<T>("GET", path),
    post: <T>(path: string, body?: unknown) => request<T>("POST", path, body ?? {}),
    patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
    delete: (path: string) => request<void>("DELETE", path),
    /** Public endpoints (e.g. app-version) need no token. */
    getPublic: <T>(path: string) => request<T>("GET", path, undefined, false),
  };
}
export type ApiClient = ReturnType<typeof createApiClient>;
