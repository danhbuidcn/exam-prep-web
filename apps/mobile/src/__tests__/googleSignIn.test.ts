import { beforeEach, describe, expect, it, jest } from "@jest/globals";

import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { googleSignInMessage, pickGoogleIdToken } from "@/features/web/googleSignIn";

jest.mock("@react-native-google-signin/google-signin", () => ({
  GoogleSignin: { configure: jest.fn(), hasPlayServices: jest.fn(), signOut: jest.fn(), signIn: jest.fn() },
  isCancelledResponse: (r: { type?: string }) => r.type === "cancelled",
  statusCodes: { SIGN_IN_CANCELLED: "SIGN_IN_CANCELLED", IN_PROGRESS: "IN_PROGRESS" },
}));

const mockGoogle = GoogleSignin as unknown as {
  configure: jest.Mock;
  hasPlayServices: jest.Mock<() => Promise<boolean>>;
  signOut: jest.Mock<() => Promise<null>>;
  signIn: jest.Mock<() => Promise<unknown>>;
};

const kindOf = async (run: Promise<unknown>) =>
  run.then(
    () => "ok",
    (e: { kind: string }) => e.kind,
  );

beforeEach(() => {
  mockGoogle.hasPlayServices.mockResolvedValue(true);
  mockGoogle.signOut.mockResolvedValue(null);
});

describe("pickGoogleIdToken", () => {
  it("returns the ID token after clearing the remembered account", async () => {
    mockGoogle.signIn.mockResolvedValue({ type: "success", data: { idToken: "tok" } });
    await expect(pickGoogleIdToken("cid")).resolves.toBe("tok");
    expect(mockGoogle.configure).toHaveBeenCalledWith({ webClientId: "cid" });
    expect(mockGoogle.signOut).toHaveBeenCalled();
  });
  it("reports cancel without a message", async () => {
    mockGoogle.signIn.mockResolvedValue({ type: "cancelled", data: null });
    expect(await kindOf(pickGoogleIdToken("cid"))).toBe("cancelled");
    mockGoogle.signIn.mockRejectedValue({ code: "SIGN_IN_CANCELLED" });
    const error = await pickGoogleIdToken("cid").catch((e: unknown) => e);
    expect(googleSignInMessage(error)).toBeNull();
  });
  it("maps network and other errors to messages", async () => {
    mockGoogle.signIn.mockRejectedValue(new Error("Network error"));
    const net = await pickGoogleIdToken("cid").catch((e: unknown) => e);
    expect(googleSignInMessage(net)).toBe("signIn.network");
    mockGoogle.signIn.mockRejectedValue(new Error("boom"));
    const other = await pickGoogleIdToken("cid").catch((e: unknown) => e);
    expect(googleSignInMessage(other)).toBe("signIn.failed");
  });
  it("fails without opening the picker when the client ID is missing", async () => {
    mockGoogle.signIn.mockClear();
    expect(await kindOf(pickGoogleIdToken(""))).toBe("failed");
    expect(mockGoogle.signIn).not.toHaveBeenCalled();
  });
});
