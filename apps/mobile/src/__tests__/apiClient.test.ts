import { describe, expect, it, jest } from "@jest/globals";

import { ApiError, createApiClient } from "@/lib/apiClient";

const reply = (status: number, body?: unknown) => ({ status, ok: status < 400, json: async () => body }) as unknown as Response;

function make(res: Response, token: string | null = "tok") {
  const fetchImpl = jest.fn(async (_url: unknown, _init?: unknown) => res);
  const onUnauthorized = jest.fn();
  const client = createApiClient({
    baseUrl: "https://x.test/",
    getToken: async () => token,
    onUnauthorized,
    fetchImpl: fetchImpl as unknown as typeof fetch,
  });
  return { client, fetchImpl, onUnauthorized };
}

describe("api client", () => {
  it("sends the Bearer token to /api/v1 and returns the JSON", async () => {
    const { client, fetchImpl } = make(reply(200, { id: 1 }));
    expect(await client.get("/me")).toEqual({ id: 1 });
    const [url, init] = fetchImpl.mock.calls[0] as [string, { headers: Record<string, string>; method: string }];
    expect(url).toBe("https://x.test/api/v1/me");
    expect(init.method).toBe("GET");
    expect(init.headers.Authorization).toBe("Bearer tok");
  });

  it("sends a JSON body on POST", async () => {
    const { client, fetchImpl } = make(reply(201, {}));
    await client.post("/me/consents", { kind: "voice", granted: true });
    const init = fetchImpl.mock.calls[0][1] as { body: string; headers: Record<string, string> };
    expect(JSON.parse(init.body)).toEqual({ kind: "voice", granted: true });
    expect(init.headers["Content-Type"]).toBe("application/json");
  });

  it("returns undefined for 204", async () => {
    const { client } = make(reply(204));
    expect(await client.delete("/me")).toBeUndefined();
  });

  it("turns an error body into ApiError with status and code", async () => {
    const { client } = make(reply(400, { error: { code: "validation_error", message: "bad" } }));
    await expect(client.patch("/me", {})).rejects.toMatchObject({ status: 400, code: "validation_error", message: "bad" });
  });

  it("calls onUnauthorized on a 401 response", async () => {
    const { client, onUnauthorized } = make(reply(401, { error: { code: "unauthorized", message: "no" } }));
    await expect(client.get("/me")).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("does not call the server without a token", async () => {
    const { client, fetchImpl, onUnauthorized } = make(reply(200, {}), null);
    await expect(client.get("/me")).rejects.toMatchObject({ status: 401 });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(onUnauthorized).toHaveBeenCalled();
  });

  it("public calls send no Authorization header", async () => {
    const { client, fetchImpl } = make(reply(200, { latestVersion: "1.0.0" }), null);
    await client.getPublic("/app-version");
    expect((fetchImpl.mock.calls[0][1] as { headers: Record<string, string> }).headers.Authorization).toBeUndefined();
  });
});
