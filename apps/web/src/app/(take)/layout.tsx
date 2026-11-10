import { requireUser } from "@/lib/db/session";
import { getProfile } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Full-screen layout for taking a test: no menu, no distractions. */
export default async function TakeLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  const { theme } = await getProfile();
  const mode = theme === "dark" || theme === "light" ? theme : "system";
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{var m=${JSON.stringify(mode)};document.documentElement.classList.toggle("dark",m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))}catch(e){}`,
        }}
      />
      <div className="min-h-screen bg-background">{children}</div>
    </>
  );
}
