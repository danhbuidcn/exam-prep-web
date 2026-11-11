// @vitest-environment node
import { describe, expect, it } from "vitest";
import * as route from "./[[...route]]/route";

// The mobile app calls the API over HTTP, so every verb the API uses must be exported by the Next.js route.
describe("api route handlers", () => {
  it.each(["GET", "POST", "PUT", "PATCH", "DELETE"] as const)("exports %s", (method) => {
    expect(typeof route[method]).toBe("function");
  });

  it.each(["PUT", "DELETE"] as const)("%s reaches the API (401 without token, not 405)", async (method) => {
    const res = await route[method](new Request("http://localhost/api/v1/ielts/attempts/x", { method }));
    expect(res.status).toBe(401);
  });
});
