import { CONSENT_KINDS, type ConsentKind } from "@exam-prep/shared";

export type ConsentState = { granted: boolean; policy_version: string; created_at: string } | null;
export type Consents = Record<ConsentKind, ConsentState>;
export type ConsentRow = { kind: string; granted: boolean; policy_version: string; created_at: string };

export function latestConsents(rowsNewestFirst: ConsentRow[]): Consents {
  const consents = Object.fromEntries(CONSENT_KINDS.map((kind) => [kind, null])) as Consents;
  for (const row of rowsNewestFirst) {
    const kind = row.kind as ConsentKind;
    if (consents[kind] === null) consents[kind] = { granted: row.granted, policy_version: row.policy_version, created_at: row.created_at };
  }
  return consents;
}
