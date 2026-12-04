import { redirect } from "next/navigation";
import { requireUser } from "@/lib/db/session";
import { getProfile } from "@/lib/api";
import { getNotifications, getProgressSummary } from "@/lib/api";
import { settle } from "@/components/plan/shared";
import { toLocale } from "@/lib/i18n";
import { toProgram } from "@/lib/nav";
import { Sidebar } from "@/components/shell/sidebar";
import { SidebarFooter } from "@/components/shell/sidebar-footer";
import { TabBar } from "@/components/shell/tab-bar";
import { SubHead } from "@/components/shell/sub-head";
import { GroupTabs } from "@/components/shell/group-tabs";
import { TopBar } from "@/components/shell/top-bar";
import { levelFromXp } from "@exam-prep/core";
import { TutorFab } from "@/components/tutor/tutor-fab";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, profile, progress, notes] = await Promise.all([requireUser(), getProfile(), getProgressSummary(), settle(getNotifications())]);
  // A failed notifications read only hides the badge; the app shell still renders.
  const notifications = notes?.items ?? [];
  if (!profile.onboarded_at) redirect("/onboarding");
  const program = toProgram(profile.program);
  const theme = (["light", "dark"] as string[]).includes(profile.theme) ? (profile.theme as "light" | "dark") : "system";
  const locale = toLocale(profile.locale);
  const inLevel = levelFromXp(progress.xp);
  const levelShare = inLevel.next > 0 ? inLevel.current / inLevel.next : 1;
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{localStorage.setItem("theme",${JSON.stringify(theme)});var d=${JSON.stringify(theme)}==="dark"||(${JSON.stringify(theme)}==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`,
        }}
      />
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r bg-sidebar lg:flex">
        <p className="px-6 pt-5 text-lg font-semibold tracking-tight text-primary-text">Exam Prep</p>
        <Sidebar program={program} locale={locale} className="flex-1" />
        <SidebarFooter
          streak={progress.streak}
          xp={progress.xp}
          level={progress.level}
          name={profile.display_name}
          email={user.email}
          locale={locale}
          notifications={notifications}
        />
      </aside>
      <TutorFab program={program} locale={locale} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          streak={progress.streak}
          xp={progress.xp}
          level={progress.level}
          levelShare={levelShare}
          goal={progress.goal}
          locale={locale}
        />
        <main className="w-full flex-1 p-4 pb-24 sm:p-8 sm:pb-24">
          <SubHead program={program} locale={locale} />
          <GroupTabs program={program} locale={locale} />
          {children}
        </main>
        <TabBar
          program={program}
          locale={locale}
          name={profile.display_name}
          email={user.email}
          streak={progress.streak}
          xp={progress.xp}
          level={progress.level}
          notifications={notifications}
        />
      </div>
    </div>
    </>
  );
}
