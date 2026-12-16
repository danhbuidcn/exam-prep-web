import { redirect } from "next/navigation";
import { requireUser } from "@/shared/server";
import { getProfile } from "@/shared/server";
import { callApi, getNotifications, getProgressSummary } from "@/shared/server";
import type { TodayView } from "@exam-prep/core";
import { settle } from "@/entities/study-plan";
import { toLocale } from "@exam-prep/i18n";
import { toProgram } from "@/shared/config";
import { Sidebar } from "@/_app/shell";
import { SidebarFooter } from "@/_app/shell";
import { TabBar } from "@/_app/shell";
import { SubHead } from "@/_app/shell";
import { GroupTabs } from "@/_app/shell";
import { TopBar } from "@/_app/shell";
import { SidebarHideButton, SidebarShowButton, SIDEBAR_STORAGE_SCRIPT } from "@/_app/shell";
import { shellStatus } from "@/_app/shell";
import { TutorPanel, TutorPanelProvider } from "@/features/tutor";
import { tutorDaysUntil } from "@exam-prep/core/src/modules/tutor/domain/prompt";
import { todayInTimezone } from "@exam-prep/shared";
import { LocaleGate } from "@/shared/ui";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, profile, progress, notes, today] = await Promise.all([
    requireUser(),
    getProfile(),
    getProgressSummary(),
    settle(getNotifications()),
    settle(callApi<TodayView>("GET", "/ielts/road/today")),
  ]);
  const notifications = notes?.items ?? [];
  if (!profile.onboarded_at) redirect("/onboarding");
  const program = toProgram(profile.program);
  const theme = (["light", "dark"] as string[]).includes(profile.theme) ? (profile.theme as "light" | "dark") : "system";
  const locale = toLocale(profile.locale);
  const status = shellStatus(progress.streak, today);
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{localStorage.setItem("theme",${JSON.stringify(theme)});var d=${JSON.stringify(theme)}==="dark"||(${JSON.stringify(theme)}==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`,
        }}
      />
      <script dangerouslySetInnerHTML={{ __html: SIDEBAR_STORAGE_SCRIPT }} />
      <LocaleGate locale={locale}>
        <TutorPanelProvider>
          <SidebarShowButton locale={locale} />
          <div className="flex min-h-screen">
            <aside className="app-sidebar sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r bg-sidebar lg:flex">
              <div className="flex items-center gap-2 px-6 pt-5 pr-3">
                <p className="flex min-w-0 flex-1 items-center gap-2 text-lg font-semibold tracking-tight text-primary-text">
                  Exam Prep <span className="rounded-full bg-primary/12 px-2 py-0.5 text-xs font-semibold uppercase">{program}</span>
                </p>
                <SidebarHideButton locale={locale} />
              </div>
              <Sidebar program={program} locale={locale} className="flex-1" />
              <SidebarFooter
                status={status}
                name={profile.display_name}
                email={user.email}
                locale={locale}
                program={program}
                notifications={notifications}
              />
            </aside>
            <div className="flex min-w-0 flex-1 flex-col">
              <TopBar status={status} program={program} locale={locale} />
              <main className="w-full flex-1 p-4 pb-24 sm:p-8 sm:pb-24 lg:pb-8">
                <SubHead program={program} locale={locale} />
                <GroupTabs program={program} locale={locale} />
                {children}
              </main>
              <TabBar program={program} locale={locale} notifications={notifications} />
            </div>
            <TutorPanel
              locale={locale}
              program={program}
              userId={user.id}
              name={profile.display_name}
              targetBand={profile.target_overall === null ? null : Number(profile.target_overall).toFixed(1)}
              daysLeft={tutorDaysUntil(profile.exam_date, todayInTimezone(profile.timezone))}
            />
          </div>
        </TutorPanelProvider>
      </LocaleGate>
    </>
  );
}
