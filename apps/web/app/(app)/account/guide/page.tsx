import { redirect } from "next/navigation";

export default async function OldGuidePage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  redirect(s && /^[a-z]+$/.test(s) ? `/guide/${s}` : "/guide");
}
