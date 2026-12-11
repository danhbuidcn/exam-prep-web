import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { listOf, type ListSpec } from "@exam-prep/shared";
import { SOUND_FAMILIES, SOUNDS, type Sound } from "@exam-prep/core/src/modules/pronunciation/domain/sounds";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { frameStateOf, type SearchParams } from "@/shared/lib";
import { PRON_HREF } from "@/features/pronunciation";
import { getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale } from "@exam-prep/i18n";

const SOUND_LIST: ListSpec<Sound> = {
  mode: "page",
  size: 48,
  text: (sound) => `${sound.ipa} ${sound.us ?? ""} ${sound.example} ${sound.spellings}`,
  filters: { family: (sound) => sound.family },
  values: { family: SOUND_FAMILIES },
};

export async function PronunciationSoundsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [profile, query] = await Promise.all([getProfile(), searchParams]);
  const locale = toLocale(profile.locale);
  const result = listOf(SOUNDS, Object.fromEntries(Object.entries(query).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])), SOUND_LIST);
  const filters: ListFilterDef[] = [
    {
      key: "family",
      label: t(locale, "list.f.family"),
      options: SOUND_FAMILIES.map((f) => ({ value: f, label: t(locale, `pronunciation.sounds.family.${f}`) })),
    },
  ];
  const groups = SOUND_FAMILIES.map((f) => ({ family: f, sounds: result.items.filter((s) => s.family === f) })).filter(
    (g) => g.sounds.length,
  );

  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-5" data-testid="pron-sounds">
      <Link
        href={PRON_HREF}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-medium text-primary-text hover:underline"
      >
        <ChevronLeft className="size-4" aria-hidden />
        {t(locale, "pronunciation.sounds.back")}
      </Link>
      <h1 className="text-2xl font-bold">{t(locale, "pronunciation.sounds.title")}</h1>

      <ListFrame
        locale={locale}
        placeholder={t(locale, "list.search.sounds")}
        filters={filters}
        facets={result.facets}
        state={frameStateOf(result, 48)}
        total={result.total}
        defaultSize={48}
        paging={false}
      >
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <section
              key={group.family}
              className="rounded-[20px] border bg-card shadow-[0_4px_12px_rgba(47,45,51,.06)]"
              aria-labelledby={`fam-${group.family}`}
            >
              <h2 id={`fam-${group.family}`} className="px-4 pb-2 pt-4 text-lg font-semibold sm:px-6">
                {t(locale, `pronunciation.sounds.family.${group.family}`)} · {group.sounds.length}
              </h2>
              <table className="w-full border-collapse text-left">
                <thead className="sr-only sm:not-sr-only">
                  <tr className="border-b text-xs font-semibold text-muted-foreground">
                    <th scope="col" className="px-4 py-2 font-semibold sm:pl-6">
                      {t(locale, "pronunciation.sounds.sound")}
                    </th>
                    <th scope="col" className="hidden px-2 py-2 font-semibold sm:table-cell">
                      {t(locale, "pronunciation.sounds.example")}
                    </th>
                    <th scope="col" className="px-2 py-2 font-semibold">
                      {t(locale, "pronunciation.sounds.spellings")}
                    </th>
                    <th scope="col" className="px-4 py-2 text-right font-semibold sm:pr-6">
                      {t(locale, "pronunciation.sounds.best")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {group.sounds.map((sound) => (
                    <tr key={sound.no} className="border-b last:border-b-0" data-sound={sound.no}>
                      <th
                        scope="row"
                        className="w-[84px] px-4 py-3 align-top text-2xl font-bold text-[color-mix(in_srgb,var(--skill-l)_55%,var(--success))] sm:w-[100px] sm:pl-6"
                      >
                        /{sound.ipa}/
                      </th>
                      <td className="hidden w-[140px] px-2 py-3 align-top sm:table-cell">
                        <b className="block font-semibold">{sound.example}</b>
                        {sound.us && (
                          <small className="text-xs text-muted-foreground">
                            {fill(t(locale, "pronunciation.sounds.us"), { ipa: sound.us })}
                          </small>
                        )}
                      </td>
                      <td className="px-2 py-3 align-top text-sm">
                        <b className="block font-semibold sm:hidden">
                          {sound.example}
                          {sound.us && (
                            <small className="ml-2 text-xs font-normal text-muted-foreground">
                              {fill(t(locale, "pronunciation.sounds.us"), { ipa: sound.us })}
                            </small>
                          )}
                        </b>
                        {sound.spellings}
                      </td>
                      <td className="px-4 py-3 text-right align-top sm:pr-6">
                        <span className="inline-flex h-6 items-center whitespace-nowrap rounded-full bg-muted px-2.5 text-xs font-semibold text-muted-foreground">
                          {t(locale, "pronunciation.sounds.noScore")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </div>
      </ListFrame>
    </div>
  );
}
