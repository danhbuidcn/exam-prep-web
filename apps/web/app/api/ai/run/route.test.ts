import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const runPending = vi.fn();
vi.mock("@exam-prep/core", () => ({ runPending: (o: unknown) => runPending(o) }));
const getUser = vi.fn();
vi.mock("@/lib/db/session", () => ({ userDb: async () => ({ auth: { getUser } }) }));

import { GET } from "./route";

const req = (token?: string) =>
  new Request("http://x/api/ai/run", { headers: token ? { "x-cron-token": token } : {} });

beforeEach(() => {
  vi.resetAllMocks();
  runPending.mockResolvedValue({ ran: 0 });
});
afterEach(() => vi.unstubAllEnvs());

describe("GET /api/ai/run", () => {
  it("returns 401 without the cron token", async () => {
    vi.stubEnv("CRON_TOKEN", "secret");
    expect((await GET(req())).status).toBe(401);
    expect((await GET(req("wrong"))).status).toBe(401);
    expect(runPending).not.toHaveBeenCalled();
  });

  it("runs with the right token", async () => {
    vi.stubEnv("CRON_TOKEN", "secret");
    expect((await GET(req("secret"))).status).toBe(200);
    expect(runPending).toHaveBeenCalled();
  });

  it("without CRON_TOKEN only a signed-in user may call it", async () => {
    vi.stubEnv("CRON_TOKEN", "");
    getUser.mockResolvedValue({ data: { user: null } });
    expect((await GET(req("anything"))).status).toBe(401);
    getUser.mockResolvedValue({ data: { user: { id: "u" } } });
    expect((await GET(req())).status).toBe(200);
  });
});
