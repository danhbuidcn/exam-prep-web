import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const deleteAccountAction = vi.fn();
vi.mock("../api/account-actions", () => ({ deleteAccountAction: (...a: unknown[]) => deleteAccountAction(...a) }));

import { DeleteAccount } from "./delete-account";

beforeEach(() => vi.resetAllMocks());

describe("DeleteAccount", () => {
  it("asks first and deletes nothing until 'Xoá vĩnh viễn' is pressed", async () => {
    deleteAccountAction.mockResolvedValue(undefined);
    render(<DeleteAccount locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: "Xoá tài khoản" }));
    expect(await screen.findByText("Xoá tài khoản vĩnh viễn?")).toBeTruthy();
    expect(deleteAccountAction).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Xoá vĩnh viễn" }));
    await waitFor(() => expect(deleteAccountAction).toHaveBeenCalledTimes(1));
  });

  it("'Huỷ' closes the dialog without deleting", async () => {
    render(<DeleteAccount locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: "Xoá tài khoản" }));
    fireEvent.click(await screen.findByRole("button", { name: "Huỷ" }));
    await waitFor(() => expect(screen.queryByText("Xoá tài khoản vĩnh viễn?")).toBeNull());
    expect(deleteAccountAction).not.toHaveBeenCalled();
  });

  it("shows an error when the server fails", async () => {
    deleteAccountAction.mockResolvedValue({ failed: true });
    render(<DeleteAccount locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: "Xoá tài khoản" }));
    fireEvent.click(await screen.findByRole("button", { name: "Xoá vĩnh viễn" }));
    expect(await screen.findByText("Không xoá được tài khoản. Hãy thử lại.")).toBeTruthy();
  });
});
