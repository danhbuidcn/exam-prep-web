import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const addKeyAction = vi.fn();
const changeModelAction = vi.fn();
const deleteKeyAction = vi.fn();
vi.mock("../api/ai-keys-actions", () => ({
  addKeyAction: (...a: unknown[]) => addKeyAction(...a),
  changeModelAction: (...a: unknown[]) => changeModelAction(...a),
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

  const open = () => fireEvent.click(screen.getByRole("button", { name: "Thêm key" }));
  const fill = (v: string) => fireEvent.change(document.querySelector('input[type="password"]')!, { target: { value: v } });

  it("shows only the last 4 characters, disables Add at 5 keys and has no show-key button", () => {
    render(<AiKeysManager keys={[1, 2, 3, 4, 5].map(key)} locale="vi" />);
    expect(screen.getAllByTestId("ai-key-row")).toHaveLength(5);
    expect(screen.getByText("••••0011")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Thêm key" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/Tối đa 5 key/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /hiện|show/i })).toBeNull();
  });

  it("opens the pop up with a masked key field and closes it on Cancel", async () => {
    render(<AiKeysManager keys={[]} locale="vi" />);
    expect(screen.queryByTestId("key-dialog")).toBeNull();
    open();
    expect(screen.getByTestId("key-dialog")).toBeTruthy();
    expect(document.querySelector('input[type="password"]')).toBeTruthy();
    fireEvent.click(screen.getByText("Huỷ"));
    await waitFor(() => expect(screen.queryByTestId("key-dialog")).toBeNull());
  });

  it("blocks 'other' without an https address and does not call the API", () => {
    render(<AiKeysManager keys={[]} locale="vi" />);
    open();
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "other" } });
    fireEvent.change(screen.getByLabelText("Tên model"), { target: { value: "my-model" } });
    fill("sk-12345678");
    fireEvent.change(screen.getByPlaceholderText("https://api.example.com/v1"), { target: { value: "http://x.com" } });
    fireEvent.click(screen.getByText("Lưu key"));
    expect(screen.getByRole("alert").textContent).toContain("https://");
    expect(addKeyAction).not.toHaveBeenCalled();
  });

  it("sends a valid Gemini key with the selected model", async () => {
    addKeyAction.mockResolvedValue({ ok: true });
    render(<AiKeysManager keys={[]} locale="vi" />);
    open();
    fill("AIza12345678");
    fireEvent.click(screen.getByText("Lưu key"));
    await waitFor(() => expect(addKeyAction).toHaveBeenCalledTimes(1));
    expect(addKeyAction.mock.calls[0][0]).toMatchObject({ provider: "gemini", model: "gemini-3.5-flash-lite", key: "AIza12345678" });
  });

  it("types a model by hand after choosing 'Nhập tay…'", async () => {
    addKeyAction.mockResolvedValue({ ok: true });
    render(<AiKeysManager keys={[]} locale="vi" />);
    open();
    expect(screen.queryByLabelText("Tên model")).toBeNull();
    fireEvent.change(screen.getByLabelText("Model"), { target: { value: "__manual__" } });
    fireEvent.change(screen.getByLabelText("Tên model"), { target: { value: "gemini-9" } });
    fill("AIza12345678");
    fireEvent.click(screen.getByText("Lưu key"));
    await waitFor(() => expect(addKeyAction).toHaveBeenCalledTimes(1));
    expect(addKeyAction.mock.calls[0][0]).toMatchObject({ model: "gemini-9" });
  });

  it("preselects 'Nhập tay…' for a saved model that is not in the list and saves the change", async () => {
    changeModelAction.mockResolvedValue({ ok: true });
    render(<AiKeysManager keys={[{ ...key(1), model: "old-model" }]} locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: /Đổi model/ }));
    expect((screen.getByLabelText("Tên model") as HTMLInputElement).value).toBe("old-model");
    expect(document.querySelector('input[type="password"]')).toBeNull();
    fireEvent.change(screen.getByLabelText("Tên model"), { target: { value: "new-model" } });
    fireEvent.click(screen.getByText("Lưu model"));
    await waitFor(() => expect(changeModelAction).toHaveBeenCalledWith("k1", "new-model"));
  });
});
