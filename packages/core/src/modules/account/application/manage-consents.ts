import type { ConsentKind } from "@exam-prep/shared";
import type { ConsentRepository } from "../domain/account-repository";
import { latestConsents, type Consents } from "../domain/consent";

export async function readConsents(consents: ConsentRepository, userId: string): Promise<Consents> {
  return latestConsents(await consents.listNewestFirst(userId));
}

export async function addConsent(
  consents: ConsentRepository,
  userId: string,
  consent: { kind: ConsentKind; granted: boolean; policyVersion: string },
): Promise<void> {
  await consents.add(userId, consent);
  if (consent.kind === "voice") await consents.setSendAudioToAi(userId, consent.granted);
}
