import { getProfile } from "@/lib/api";
import { requireUser } from "@/lib/db/session";
import { tutorDaysUntil } from "@exam-prep/core/src/s6/tutor/prompt";
import { TutorChat } from "@/components/tutor/tutor-chat";
import { t, toLocale } from "@/lib/i18n";
import { todayInTimezone } from "@exam-prep/shared";

/** F4 tutor page. The TOEIC route re-exports it; the tutor teaches IELTS either way (scope of this sprint). */
export default async function TutorPage() {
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
