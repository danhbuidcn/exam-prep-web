import { redirect } from "next/navigation";

/** The guide moved to its own page (/guide); old links and `?s=<topic>` keep working. */
export default async function OldGuidePage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  redirect(s && /^[a-z]+$/.test(s) ? `/guide/${s}` : "/guide");
}
