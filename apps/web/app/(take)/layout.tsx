import { requireUser } from "@/shared/server";
import { getProfile } from "@/shared/server";
import { LocaleGate } from "@/shared/ui";
import { toLocale } from "@exam-prep/i18n";

export const dynamic = "force-dynamic";

export default async function TakeLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  const { theme, locale } = await getProfile();
  const mode = theme === "dark" || theme === "light" ? theme : "system";
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{var m=${JSON.stringify(mode)};document.documentElement.classList.toggle("dark",m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))}catch(e){}`,
        }}
      />
      <LocaleGate locale={toLocale(locale)}>
        <div className="min-h-screen bg-background">{children}</div>
      </LocaleGate>
    </>
  );
}
