import { callApi, getProfile } from "@/shared/server";
import { t, toLocale } from "@exam-prep/i18n";
import type { TopicList as Data } from "../model/types";
import { TopicList } from "./topic-list";

export async function TopicsPage() {
  const [data, profile] = await Promise.all([callApi<Data>("GET", "/ielts/topics"), getProfile()]);
  const locale = toLocale(profile.locale);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "topics.title")}</h1>
        <p className="text-sm text-muted-foreground">{t(locale, "topics.lead")}</p>
      </div>
      <TopicList data={data} locale={locale} />
    </div>
  );
}
