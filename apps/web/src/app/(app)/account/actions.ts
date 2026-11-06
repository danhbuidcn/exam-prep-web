"use server";

import { redirect } from "next/navigation";
import { deleteAccount } from "@/lib/api";
import { userDb } from "@/lib/db/session";

export type DeleteResult = { failed: true };

/** Deletes the account for good, clears the session cookies, then goes to the login page. */
export async function deleteAccountAction(): Promise<DeleteResult> {
  try {
    await deleteAccount();
  } catch {
    return { failed: true };
  }
  // The auth user is gone, so the server may refuse to revoke the token; the cookies are cleared either way.
  await (await userDb()).auth.signOut().catch(() => undefined);
  redirect("/login");
}
