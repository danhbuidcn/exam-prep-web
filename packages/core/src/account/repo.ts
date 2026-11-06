import { POLICY_VERSION, todayInTimezone, CONSENT_KINDS, type ConsentKind } from "@exam-prep/shared";
import { getStore } from "../ai/store";
import { db as adminDb } from "../db/admin";
import type { UserContext } from "../user-context";

export type ConsentState = { granted: boolean; policy_version: string; created_at: string } | null;
export type Consents = Record<ConsentKind, ConsentState>;

/** Current state per kind = the newest row; null when the user never answered. */
export async function readConsents({ db, userId }: UserContext): Promise<Consents> {
  const { data, error } = await db
    .from("consents")
    .select("kind, granted, policy_version, created_at")
    .eq("user_id", userId)
    .order("id", { ascending: false });
  if (error) throw error;
  const out = Object.fromEntries(CONSENT_KINDS.map((k) => [k, null])) as Consents;
  for (const row of data) {
    const kind = row.kind as ConsentKind;
    if (out[kind] === null) out[kind] = { granted: row.granted, policy_version: row.policy_version, created_at: row.created_at };
  }
  return out;
}

/** Adds a consent row (never edits old ones). A voice answer is mirrored to user_settings for fast reads. */
export async function addConsent(
  { db, userId }: UserContext,
  kind: ConsentKind,
  granted: boolean,
  policyVersion: string = POLICY_VERSION,
): Promise<void> {
  const { error } = await db.from("consents").insert({ user_id: userId, kind, granted, policy_version: policyVersion });
  if (error) throw error;
  if (kind === "voice") {
    const { error: e } = await db.from("user_settings").update({ send_audio_to_ai: granted }).eq("user_id", userId);
    if (e) throw e;
  }
}

/** AI grading calls used today against the user's daily limit. */
export async function readAiUsage({ userId }: UserContext): Promise<{ used: number; limit: number }> {
  return getStore().getUserQuota(userId, todayInTimezone());
}

const AUDIO_BUCKET = "speaking-audio";

/** Removes the user's voice files, then the auth user; every user table cascades from it. */
export async function deleteAccount({ userId }: UserContext): Promise<void> {
  const admin = adminDb();
  const bucket = admin.storage.from(AUDIO_BUCKET);
  // Files live at <user_id>/<attempt_id>/<n>.webm. The bucket arrives in S4; a missing bucket means no files.
  const { data: attempts, error: listError } = await bucket.list(userId);
  if (!listError && attempts?.length) {
    const paths: string[] = [];
    for (const a of attempts) {
      const { data: files } = await bucket.list(`${userId}/${a.name}`);
      for (const f of files ?? []) paths.push(`${userId}/${a.name}/${f.name}`);
      if (!files?.length) paths.push(`${userId}/${a.name}`);
    }
    if (paths.length) {
      const { error } = await bucket.remove(paths);
      if (error) throw error;
    }
  }
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw error;
}
