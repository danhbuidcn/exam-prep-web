import { redirect } from "next/navigation";
import { getProfile } from "@/lib/profile/repo";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { program, onboarded_at } = await getProfile();
  redirect(onboarded_at ? `/${program}/dashboard` : "/onboarding");
}
