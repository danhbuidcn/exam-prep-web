import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import type { KeyView } from "../model/key-models";
import { AiKeysManager } from "./ai-keys-manager";

export async function AiKeysPage() {
  const [profile, keys] = await Promise.all([getProfile(), callApi<KeyView[]>("GET", "/me/ai-keys")]);
  return <AiKeysManager keys={keys} locale={toLocale(profile.locale)} />;
}
