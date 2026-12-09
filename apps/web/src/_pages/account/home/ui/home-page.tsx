import { redirect } from "next/navigation";
import { getProfile } from "@/shared/server";
import { toProgram } from "@/shared/config";

export async function HomePage() {
  const { program, onboarded_at } = await getProfile();
  const home = toProgram(program);
  redirect(onboarded_at ? (home === "ielts" ? "/ielts/plan/today" : `/${home}/dashboard`) : "/onboarding");
}
