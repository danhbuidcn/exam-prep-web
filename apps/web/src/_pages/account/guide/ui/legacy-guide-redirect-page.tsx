import { redirect } from "next/navigation";

export async function LegacyGuideRedirectPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  redirect(s && /^[a-z]+$/.test(s) ? `/guide/${s}` : "/guide");
}
