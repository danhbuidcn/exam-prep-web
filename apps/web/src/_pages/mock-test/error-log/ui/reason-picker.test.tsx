import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ERROR_REASONS } from "@exam-prep/shared";

const setReasonAction = vi.fn();
vi.mock("@/shared/api", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...{ setReasonAction: (...a: unknown[]) => setReasonAction(...a) },
}));

import { ReasonPicker } from "./reason-picker";

beforeEach(() => vi.resetAllMocks());

describe("ReasonPicker", () => {
  it("'Đổi' shows the reason chips in place; picking one saves it and closes the row", async () => {
    setReasonAction.mockResolvedValue(undefined);
    render(<ReasonPicker attemptId="a1" questionId="q1" current={ERROR_REASONS[0]} auto locale="vi" />);
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Đổi" }));
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(ERROR_REASONS.length);
    fireEvent.click(options[1]);
    await waitFor(() => expect(setReasonAction).toHaveBeenCalledWith("a1", "q1", ERROR_REASONS[1]));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  });
});
