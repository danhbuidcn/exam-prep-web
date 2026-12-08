import { redirect } from "next/navigation";
import { requireUser } from "@/lib/db/session";
import { getProfile } from "@/lib/api";
import { callApi, getNotifications, getProgressSummary } from "@/lib/api";
import type { TodayView } from "@exam-prep/core";
import { settle } from "@/components/plan/shared";
import { toLocale } from "@/lib/i18n";
import { toProgram } from "@/lib/nav";
import { Sidebar } from "@/components/shell/sidebar";
import { SidebarFooter } from "@/components/shell/sidebar-footer";
import { TabBar } from "@/components/shell/tab-bar";
import { SubHead } from "@/components/shell/sub-head";
import { GroupTabs } from "@/components/shell/group-tabs";
import { TopBar } from "@/components/shell/top-bar";
import { shellStatus } from "@/components/shell/shell-status";
import { TutorPanel, TutorPanelProvider } from "@/components/tutor/tutor-panel";
import { tutorDaysUntil } from "@exam-prep/core/src/s6/tutor/prompt";
import { todayInTimezone } from "@exam-prep/shared";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, profile, progress, notes, today] = await Promise.all([requireUser(), getProfile(), getProgressSummary(), settle(getNotifications()), settle(callApi<TodayView>("GET", "/ielts/road/today"))]);
  // A failed notifications read only hides the badge; the app shell still renders.
  const notifications = notes?.items ?? [];
  if (!profile.onboarded_at) redirect("/onboarding");
  const program = toProgram(profile.program);
  const theme = (["light", "dark"] as string[]).includes(profile.theme) ? (profile.theme as "light" | "dark") : "system";
  const locale = toLocale(profile.locale);
  // One source for every "today" number: the current step of the road (the Today screen shows the same items).
  const status = shellStatus(progress.streak, today);
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{localStorage.setItem("theme",${JSON.stringify(theme)});var d=${JSON.stringify(theme)}==="dark"||(${JSON.stringify(theme)}==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`,
        }}
      />
    <TutorPanelProvider>
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r bg-sidebar lg:flex">
        <p className="flex items-center gap-2 px-6 pt-5 text-lg font-semibold tracking-tight text-primary-text">
          Exam Prep <span className="rounded-full bg-primary/12 px-2 py-0.5 text-xs font-semibold uppercase">{program}</span>
        </p>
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
    </>
  );
}
