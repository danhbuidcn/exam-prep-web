import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { getProfile } from "@/lib/profile/repo";
import { toLocale } from "@/lib/i18n";
import { isProgram, navFor } from "@/lib/nav";

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ program: string; slug?: string[] }>;
}) {
  const { program, slug } = await params;
  if (!isProgram(program)) notFound();
  const key = slug?.[0];
  const item = key ? navFor(program).find((i) => i.key === key) : undefined;
  if (key && !item) notFound();
  const locale = toLocale((await getProfile()).locale);
  return <ComingSoon title={item ? item.label[locale] : program.toUpperCase()} locale={locale} />;
}
