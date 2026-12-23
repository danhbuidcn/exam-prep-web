import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AppVersion } from "./app-version";

afterEach(() => delete (window as unknown as Record<string, unknown>).__EXAM_APP__);

describe("AppVersion", () => {
  it("shows the web version in a browser", () => {
    render(<AppVersion locale="vi" webVersion="0.7.1" />);
    expect(screen.getByTestId("app-version").textContent).toBe("Phiên bản 0.7.1");
  });
  it("shows the installed app version and build inside the app", () => {
    Object.assign(window, { __EXAM_APP__: { speech: true, version: "0.7.1", build: 11 } });
    render(<AppVersion locale="vi" webVersion="0.7.0" />);
    expect(screen.getByTestId("app-version").textContent).toBe("Phiên bản 0.7.1 (11)");
  });
});
