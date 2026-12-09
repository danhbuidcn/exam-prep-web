import { AppError } from "@exam-prep/shared";
import { describe, expect, it, vi } from "vitest";

let apiFailure: unknown;
const notFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
vi.mock("next/navigation", () => ({ notFound: () => notFound() }));
vi.mock("./api-client", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  callApi: async () => {
    throw apiFailure;
  },
}));

const { getOr404 } = await import("./page-data");

describe("getOr404", () => {
  it("shows the not found page when the API says the item does not exist", async () => {
    apiFailure = new AppError("content_not_found", { table: "tests", id: "x" });
    await expect(getOr404("/ielts/tests/x")).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("passes other failures on", async () => {
    apiFailure = new AppError("internal");
    await expect(getOr404("/ielts/tests/x")).rejects.toThrow("Internal error");
  });
});
