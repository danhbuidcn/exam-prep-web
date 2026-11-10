import { redirect } from "next/navigation";
import { requireUser } from "@/lib/db/session";
import { getProfile } from "@/lib/api";
import { getProgressSummary } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { toProgram } from "@/lib/nav";
import { Header } from "@/components/shell/header";
import { Sidebar } from "@/components/shell/sidebar";
import { GroupTabs } from "@/components/shell/group-tabs";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, profile, progress] = await Promise.all([requireUser(), getProfile(), getProgressSummary()]);
  if (!profile.onboarded_at) redirect("/onboarding");
  const program = toProgram(profile.program);
  const theme = (["light", "dark"] as string[]).includes(profile.theme) ? (profile.theme as "light" | "dark") : "system";
  const locale = toLocale(profile.locale);
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{localStorage.setItem("theme",${JSON.stringify(theme)});var d=${JSON.stringify(theme)}==="dark"||(${JSON.stringify(theme)}==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`,
        }}
      />
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r bg-sidebar lg:block">
        <p className="px-6 pt-5 text-lg font-semibold tracking-tight text-primary-text">Exam Prep</p>
        <Sidebar program={program} locale={locale} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          streak={progress.streak}
          xp={progress.xp}
          level={progress.level}
          email={user.email}
          program={program}
          locale={locale}
          theme={theme}
        />
        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-8">
          <GroupTabs program={program} locale={locale} />
          {children}
        </main>
      </div>
    </div>
    </>
  );
}
