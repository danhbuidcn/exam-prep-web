import { redirect } from "next/navigation";
import { getProfile } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { program, onboarded_at } = await getProfile();
  // The road is the home of the IELTS program (F11); TOEIC keeps its overview until it has a road.
  redirect(onboarded_at ? (program === "ielts" ? "/ielts/plan" : `/${program}/dashboard`) : "/onboarding");
}
