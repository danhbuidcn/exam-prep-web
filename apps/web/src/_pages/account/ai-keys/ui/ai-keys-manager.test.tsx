import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const addKeyAction = vi.fn();
const deleteKeyAction = vi.fn();
vi.mock("../api/ai-keys-actions", () => ({
  addKeyAction: (...a: unknown[]) => addKeyAction(...a),
  deleteKeyAction: (...a: unknown[]) => deleteKeyAction(...a),
  activateKeyAction: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

import { AiKeysManager } from "./ai-keys-manager";
import type { KeyView } from "../model/key-models";

const key = (n: number): KeyView => ({
  id: `k${n}`,
  provider: "gemini",
  model: "gemini-3.5-flash-lite",
  baseUrl: null,
  last4: `00${n}${n}`,
  active: n === 1,
});

beforeEach(() => vi.resetAllMocks());

describe("AiKeysManager", () => {
  it("shows the 'add a key' notice when there is no key", () => {
    render(<AiKeysManager keys={[]} locale="vi" />);
    expect(screen.getByTestId("ai-keys-empty").textContent).toContain("Thêm API key để dùng");
  });

  it("shows only the last 4 characters and hides the form at 5 keys", () => {
    render(<AiKeysManager keys={[1, 2, 3, 4, 5].map(key)} locale="vi" />);
    expect(screen.getAllByTestId("ai-key-row")).toHaveLength(5);
    expect(screen.getByText("••••0011")).toBeTruthy();
    expect(screen.queryByText("Lưu key")).toBeNull();
  });

  it("blocks 'other' without an https address and does not call the API", () => {
    render(<AiKeysManager keys={[]} locale="vi" />);
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "other" } });
    fireEvent.change(document.querySelector("input[list]")!, { target: { value: "my-model" } });
    fireEvent.change(document.querySelector('input[type="password"]')!, { target: { value: "sk-12345678" } });
    fireEvent.change(screen.getByPlaceholderText("https://api.example.com/v1"), { target: { value: "http://x.com" } });
    fireEvent.click(screen.getByText("Lưu key"));
    expect(screen.getByRole("alert").textContent).toContain("https://");
    expect(addKeyAction).not.toHaveBeenCalled();
  });

  it("sends a valid Gemini key", async () => {
    addKeyAction.mockResolvedValue({ ok: true });
    render(<AiKeysManager keys={[]} locale="vi" />);
    fireEvent.change(document.querySelector('input[type="password"]')!, { target: { value: "AIza12345678" } });
    fireEvent.click(screen.getByText("Lưu key"));
    await waitFor(() => expect(addKeyAction).toHaveBeenCalledTimes(1));
    expect(addKeyAction.mock.calls[0][0]).toMatchObject({ provider: "gemini", model: "gemini-3.5-flash-lite", key: "AIza12345678" });
  });
});
