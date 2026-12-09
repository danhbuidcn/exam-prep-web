import { getProfile } from "@/shared/server";
import { faqGroups } from "../model/guide-faq";
import { t, toLocale } from "@exam-prep/i18n";
import { PageTitle } from "@/shared/ui";
import { FaqItems } from "./faq-list";

export async function GuideFaqPage() {
  const locale = toLocale((await getProfile()).locale);
  return (
    <div className="flex flex-col gap-6">
      <PageTitle>{t(locale, "guideFaqTitle")}</PageTitle>
      {faqGroups(locale).map((group) => (
        <section key={group.id} aria-labelledby={`faq-${group.id}`} className="flex flex-col gap-3">
          <h2 id={`faq-${group.id}`} className="text-lg font-semibold">
            {group.title}
          </h2>
          <FaqItems items={group.items} />
        </section>
      ))}
    </div>
  );
}
