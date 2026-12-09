"use server";

import { redirect } from "next/navigation";
import { deleteAccount } from "@/shared/server";
import { userDb } from "@/shared/server";

export type DeleteResult = { failed: true };

export async function deleteAccountAction(): Promise<DeleteResult> {
  try {
    await deleteAccount();
  } catch {
    return { failed: true };
  }
  await (await userDb()).auth.signOut().catch(() => undefined);
  redirect("/login");
}
