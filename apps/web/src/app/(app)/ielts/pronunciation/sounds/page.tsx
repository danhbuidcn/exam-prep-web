import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { SOUND_FAMILIES, SOUNDS, type SoundFamily } from "@exam-prep/core/src/pronunciation/sounds";
import { PRON_HREF, SOUNDS_HREF } from "@/components/pronunciation/helpers";
import { getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const isFamily = (v: unknown): v is SoundFamily => typeof v === "string" && (SOUND_FAMILIES as string[]).includes(v);

/**
 * F3 "Bảng 44 âm", now the reference page of the pronunciation path: 12 vowels · 8 diphthongs · 24 consonants with
 * common spellings. `?family=vowel|diph|cons` picks one group. Practising one sound (F3 practice) comes later.
 */
export default async function SoundsPage({ searchParams }: { searchParams: Promise<{ family?: string }> }) {
  const [profile, query] = await Promise.all([getProfile(), searchParams]);
  const locale = toLocale(profile.locale);
  const family = isFamily(query.family) ? query.family : null;
  const tabs: { key: SoundFamily | null; label: string; count: number }[] = [
    { key: null, label: t(locale, "pron.sounds.all"), count: SOUNDS.length },
    ...SOUND_FAMILIES.map((f) => ({ key: f, label: t(locale, `pron.sounds.family.${f}`), count: SOUNDS.filter((s) => s.family === f).length })),
  ];
  const groups = (family ? [family] : SOUND_FAMILIES).map((f) => ({ family: f, sounds: SOUNDS.filter((s) => s.family === f) }));

  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-5" data-testid="pron-sounds">
      <Link href={PRON_HREF} className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-medium text-primary-text hover:underline">
        <ChevronLeft className="size-4" aria-hidden />
        {t(locale, "pron.sounds.back")}
      </Link>
      <h1 className="text-2xl font-bold">{t(locale, "pron.sounds.title")}</h1>

      <nav aria-label={t(locale, "pron.sounds.tabs")} className="-mx-1 overflow-x-auto px-1">
        <ul className="inline-flex gap-1 rounded-xl bg-muted p-1">
          {tabs.map((tab) => {
            const on = tab.key === family;
            return (
              <li key={tab.key ?? "all"}>
                <Link
                  href={tab.key ? `${SOUNDS_HREF}?family=${tab.key}` : SOUNDS_HREF}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold",
                    on ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                  <small className="text-xs font-medium opacity-70">{tab.count}</small>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {groups.map((group) => (
        <section key={group.family} className="rounded-[20px] border bg-card shadow-[0_4px_12px_rgba(47,45,51,.06)]" aria-labelledby={`fam-${group.family}`}>
          <h2 id={`fam-${group.family}`} className="px-4 pb-2 pt-4 text-lg font-semibold sm:px-6">
            {t(locale, `pron.sounds.family.${group.family}`)} · {group.sounds.length}
          </h2>
          <table className="w-full border-collapse text-left">
            <thead className="sr-only sm:not-sr-only">
              <tr className="border-b text-xs font-semibold text-muted-foreground">
                <th scope="col" className="px-4 py-2 font-semibold sm:pl-6">{t(locale, "pron.sounds.sound")}</th>
                <th scope="col" className="hidden px-2 py-2 font-semibold sm:table-cell">{t(locale, "pron.sounds.example")}</th>
                <th scope="col" className="px-2 py-2 font-semibold">{t(locale, "pron.sounds.spellings")}</th>
                <th scope="col" className="px-4 py-2 text-right font-semibold sm:pr-6">{t(locale, "pron.sounds.best")}</th>
              </tr>
            </thead>
            <tbody>
              {group.sounds.map((sound) => (
                <tr key={sound.no} className="border-b last:border-b-0" data-sound={sound.no}>
                  <th scope="row" className="w-[84px] px-4 py-3 align-top text-2xl font-bold text-[color-mix(in_srgb,var(--skill-l)_55%,var(--success))] sm:w-[100px] sm:pl-6">
                    /{sound.ipa}/
                  </th>
                  <td className="hidden w-[140px] px-2 py-3 align-top sm:table-cell">
                    <b className="block font-semibold">{sound.example}</b>
                    {sound.us && <small className="text-xs text-muted-foreground">{fill(t(locale, "pron.sounds.us"), { ipa: sound.us })}</small>}
                  </td>
                  <td className="px-2 py-3 align-top text-sm">
                    <b className="block font-semibold sm:hidden">
                      {sound.example}
                      {sound.us && <small className="ml-2 text-xs font-normal text-muted-foreground">{fill(t(locale, "pron.sounds.us"), { ipa: sound.us })}</small>}
                    </b>
                    {sound.spellings}
                  </td>
                  <td className="px-4 py-3 text-right align-top sm:pr-6">
                    <span className="inline-flex h-6 items-center whitespace-nowrap rounded-full bg-muted px-2.5 text-xs font-semibold text-muted-foreground">{t(locale, "pron.sounds.noScore")}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
