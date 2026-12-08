import { redirect } from "next/navigation";
import { getProfile } from "@/lib/api";
import { toProgram } from "@/lib/nav";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { program, onboarded_at } = await getProfile();
  const home = toProgram(program);
  redirect(onboarded_at ? (home === "ielts" ? "/ielts/plan/today" : `/${home}/dashboard`) : "/onboarding");
}
