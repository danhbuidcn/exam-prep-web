import { getProfile } from "@/shared/server";
import { requireUser } from "@/shared/server";
import { tutorDaysUntil } from "@exam-prep/core/src/modules/tutor/domain/prompt";
import { TutorChat } from "@/features/tutor";
import { t, toLocale } from "@exam-prep/i18n";
import { todayInTimezone } from "@exam-prep/shared";

export async function TutorPage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  const locale = toLocale(profile.locale);
  return (
    <div className="space-y-4">
      <h1 className="hidden text-2xl font-semibold lg:block">{t(locale, "s6.tutor.title")}</h1>
      <TutorChat
        locale={locale}
        program="ielts"
        userId={user.id}
        name={profile.display_name}
        targetBand={profile.target_overall === null ? null : Number(profile.target_overall).toFixed(1)}
        daysLeft={tutorDaysUntil(profile.exam_date, todayInTimezone(profile.timezone))}
      />
    </div>
  );
}
