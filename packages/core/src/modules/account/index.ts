import { POLICY_VERSION, todayInTimezone, type ConsentKind, type Profile, type ProfileUpdate } from "@exam-prep/shared";
import { getStore } from "../../platform/ai/ai-job-store";
import { db as adminDb } from "../../platform/database/supabase-admin";
import type { UserContext } from "../../platform/user-context";
import { startUnitFromSurvey } from "../learning-road";
import * as closing from "./application/close-account";
import * as consents from "./application/manage-consents";
import * as profiles from "./application/manage-profile";
import type { Consents } from "./domain/consent";
import { supabaseAccountRemoval } from "./infrastructure/supabase-account-removal";
import { supabaseConsentRepository } from "./infrastructure/supabase-consent-repository";
import { supabaseProfileRepository } from "./infrastructure/supabase-profile-repository";

export type { ConsentState, Consents } from "./domain/consent";

export const readConsents = ({ db, userId }: UserContext): Promise<Consents> =>
  consents.readConsents(supabaseConsentRepository(db), userId);

export const addConsent = ({ db, userId }: UserContext, kind: ConsentKind, granted: boolean, policyVersion: string = POLICY_VERSION) =>
  consents.addConsent(supabaseConsentRepository(db), userId, { kind, granted, policyVersion });

export const readProfile = ({ db, userId }: UserContext): Promise<Profile> => profiles.readProfile(supabaseProfileRepository(db), userId);

export const updateProfile = ({ db, userId }: UserContext, patch: ProfileUpdate): Promise<Profile> =>
  profiles.updateProfile(supabaseProfileRepository(db), userId, patch, startUnitFromSurvey);

export const deleteAccount = ({ userId }: UserContext) => closing.deleteAccount(supabaseAccountRemoval(adminDb()), userId);

export const readAiUsage = ({ userId }: UserContext) =>
  closing.readAiUsage({ quotaOf: (id, day) => getStore().getUserQuota(id, day) }, userId, todayInTimezone());
