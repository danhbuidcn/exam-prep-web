import { redirect } from "next/navigation";
import { getProfile } from "@/lib/api";
import { toProgram } from "@/lib/nav";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { program, onboarded_at } = await getProfile();
  // Today (the current step of the road) is the home of the IELTS program (F11, Q35b); another program, once built, keeps its overview.
  const home = toProgram(program);
  redirect(onboarded_at ? (home === "ielts" ? "/ielts/plan/today" : `/${home}/dashboard`) : "/onboarding");
}
