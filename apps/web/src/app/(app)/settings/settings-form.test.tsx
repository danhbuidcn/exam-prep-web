import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Profile } from "@exam-prep/shared";

const saveSettings = vi.fn();
const pauseStudy = vi.fn();
vi.mock("./actions", () => ({
  saveSettings: (...a: unknown[]) => saveSettings(...a),
  pauseStudy: (...a: unknown[]) => pauseStudy(...a),
  setVoiceConsent: vi.fn(),
}));
vi.mock("@/components/shell/actions", () => ({ setThemeAction: vi.fn(), setLocaleAction: vi.fn(), setProgramAction: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { setProgramAction } from "@/components/shell/actions";
import { SettingsForm } from "./settings-form";

const profile = {
  target_overall: 7, target_l: 7.5, target_r: 7.5, target_w: 6.5, target_s: 6.5, ielts_module: "academic",
  exam_date: null, toeic_target: 800, toeic_exam_date: null, minutes_per_day: 90, days_per_week: 6,
  timezone: "Asia/Ho_Chi_Minh", reminder_time: "20:00:00", paused_until: null, send_audio_to_ai: false, theme: "system",
} as unknown as Profile;

const renderForm = () => render(<SettingsForm profile={profile} usage={{ used: 1, limit: 20 }} locale="vi" program="ielts" />);

beforeEach(() => vi.resetAllMocks());

describe("SettingsForm", () => {
  it("shows the error under the box and does not save when minutes are out of range", () => {
    renderForm();
    fireEvent.change(screen.getByDisplayValue("90"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    expect(screen.getByText("Thời gian học mỗi ngày phải từ 15 đến 240 phút")).toBeTruthy();
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it("saves the draft when every field is valid", async () => {
    saveSettings.mockResolvedValue({});
    renderForm();
    fireEvent.change(screen.getByDisplayValue("90"), { target: { value: "120" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(saveSettings).toHaveBeenCalledWith(expect.objectContaining({ minutes_per_day: "120" })));
  });

  it("pauses for 7 days", async () => {
    pauseStudy.mockResolvedValue("2099-01-01");
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "7 ngày" }));
    await waitFor(() => expect(pauseStudy).toHaveBeenCalledWith(7));
    await screen.findByText("Tạm dừng đến 2099-01-01");
  });

  it("switches the program from the Program row", async () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "toeic" }));
    await waitFor(() => expect(setProgramAction).toHaveBeenCalledWith("toeic"));
  });
});
