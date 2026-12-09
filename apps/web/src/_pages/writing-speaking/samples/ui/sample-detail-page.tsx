import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Headphones, Mic, PenLine } from "lucide-react";
import { getSample, listSamples, sampleWordCount, type Analysis, type Sample } from "@exam-prep/core/src/s6/samples";
import { FaqList } from "@/components/samples/faq-list";
import { PhraseList } from "@/components/samples/phrase-list";
import { SampleCard, SampleTags } from "@/components/samples/sample-card";
import { SpeakButton } from "@/components/samples/speak-button";
import { ChartView } from "@/components/ws/chart";
import { getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

const card = "rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5";
const btnClass = "inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors max-md:min-h-11";

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className={card}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function WhyBand9({ analysis, locale }: { analysis: Analysis[]; locale: Locale }) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">{t(locale, "s6.samples.why")}</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {analysis.map((a) => (
          <div key={a.criterion} className={card}>
            <b className="text-sm text-primary-text">{t(locale, `s6.samples.crit.${a.criterion}`)}</b>
            <p className="mt-1.5 text-sm leading-relaxed">{a.vi}</p>
            <blockquote className="mt-2 border-l-2 border-primary/50 pl-3 text-sm italic text-muted-foreground">{a.quote}</blockquote>
          </div>
        ))}
      </div>
    </div>
  );
}

function Body({ sample, locale }: { sample: Sample; locale: Locale }) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  if (sample.kind === "writing") {
    return (
      <>
        <Section title={tr("s6.samples.prompt")}>
          <p className="leading-relaxed">{sample.prompt}</p>
          {sample.chart && (
            <div className="mt-4">
              <ChartView chart={sample.chart} />
            </div>
          )}
        </Section>
        <Section title={tr("s6.samples.sample")} hint={tr("s6.samples.words", { n: sampleWordCount(sample) })}>
          <div className="space-y-3 leading-relaxed">
            {sample.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </Section>
      </>
    );
  }
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">{tr("s6.samples.qa")}</h2>
      {sample.items.map((item) => (
        <div key={item.question} className={card}>
          <div className="flex items-start gap-2">
            <p className="flex-1 font-medium">{item.question}</p>
            <SpeakButton text={item.answer} label={tr("s6.samples.listen")} />
          </div>
          {item.cue && (
            <div className="mt-2 text-sm text-muted-foreground">
              {tr("s6.samples.cue")}
              <ul className="list-disc pl-5">
                {item.cue.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}
          <span className="mt-3 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">{item.strategy}</span>
          <p className="mt-2 leading-relaxed">{item.answer}</p>
        </div>
      ))}
    </div>
  );
}

export async function SampleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string) => t(locale, key);
  const sample = getSample(slug);
  if (!sample) notFound();
  const writing = sample.kind === "writing";
  const others = (writing ? listSamples("writing") : listSamples("speaking")).filter((s) => s.slug !== sample.slug).slice(0, 6);
  const cta = writing ? (
    <Link
      href="/ielts/mock-tests?skill=writing"
      className={cn(btnClass, "border-transparent bg-primary text-primary-foreground hover:bg-primary/80")}
    >
      <PenLine className="size-4" aria-hidden />
      {tr("s6.samples.gradeMine")}
    </Link>
  ) : (
    <>
      <Link href={`/ielts/shadowing?kind=speaking_mock&part=${sample.part}`} className={cn(btnClass, "bg-card hover:bg-muted")}>
        <Headphones className="size-4" aria-hidden />
        {tr("s6.samples.shadow")}
      </Link>
      <Link
        href="/ielts/mock-tests?skill=speaking"
        className={cn(btnClass, "border-transparent bg-primary text-primary-foreground hover:bg-primary/80")}
      >
        <Mic className="size-4" aria-hidden />
        {tr("s6.samples.practiceSpeaking")}
      </Link>
    </>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link
        href={`/ielts/samples?skill=${writing ? "w" : "s"}`}
        className="inline-flex min-h-9 items-center gap-1 text-sm font-medium text-primary-text max-md:min-h-11"
      >
        <ChevronLeft className="size-4" aria-hidden />
        {tr("s6.samples.back")}
      </Link>
      <SampleTags sample={sample} locale={locale} />
      <h1 className="break-words text-2xl font-semibold">{sample.title}</h1>
      {!writing && <div className="flex flex-wrap gap-2">{cta}</div>}
      <Body sample={sample} locale={locale} />
      <WhyBand9 analysis={sample.analysis} locale={locale} />
      <Section title={tr("s6.samples.phrases")}>
        <PhraseList phrases={sample.phrases} locale={locale} source={sample.kind} sampleTitle={sample.title} />
      </Section>
      <Section title={tr("s6.samples.faq")}>
        <FaqList faq={sample.faq} />
      </Section>
      {writing && <div className="flex flex-wrap gap-2">{cta}</div>}
      {others.length > 0 && (
        <Section title={tr("s6.samples.others")}>
          <div className="grid gap-3 sm:grid-cols-2">
            {others.map((s) => (
              <SampleCard key={s.slug} sample={s} locale={locale} />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
