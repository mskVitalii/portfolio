import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { buildPageMetadata, buildNavBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { AiAtmosphere } from "@/components/ai/AiAtmosphere";
import { KineticHeadline } from "@/components/ai/KineticHeadline";
import { AiSection } from "@/components/ai/AiSection";
import { ReproduceFlow } from "@/components/ai/ReproduceFlow";
import { ConnectedSystems } from "@/components/ai/ConnectedSystems";
import { ParallelAgents } from "@/components/ai/ParallelAgents";
import { DeferredChecks } from "@/components/ai/DeferredChecks";
import { ChangelogDistill } from "@/components/ai/ChangelogDistill";
import { AgentSwarm } from "@/components/ai/AgentSwarm";
import { BuiltWithAi } from "@/components/ai/BuiltWithAi";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AiPage" });
  return buildPageMetadata({
    locale,
    path: "/ai",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

const SECTIONS = ["reproduce", "connect", "agents", "deferred", "changelog", "swarm", "built"] as const;

export default async function AiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("AiPage");
  const breadcrumbJsonLd = await buildNavBreadcrumbJsonLd(locale, "ai", "/ai");
  const webPageJsonLd = buildWebPageJsonLd({
    locale,
    path: "/ai",
    name: t("metaTitle"),
    description: t("metaDescription"),
  });

  const body = {
    reproduce: <ReproduceFlow />,
    connect: <ConnectedSystems />,
    agents: <ParallelAgents />,
    deferred: <DeferredChecks />,
    changelog: <ChangelogDistill />,
    swarm: <AgentSwarm />,
    built: <BuiltWithAi />,
  };

  return (
    <main className="ai-page relative isolate overflow-hidden">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={webPageJsonLd} />
      <AiAtmosphere />

      <div className="container mx-auto max-w-6xl px-4">
        {/* Hero */}
        <header className="flex min-h-[78svh] flex-col justify-center py-20">
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">{t("hero.eyebrow")}</p>
          <KineticHeadline line1={t("hero.line1")} line2={t("hero.line2")} />
          <p className="mt-8 max-w-xl text-base sm:text-lg text-muted-foreground">{t("hero.lede")}</p>
          <nav aria-label={t("hero.tocLabel")} className="mt-10 flex flex-wrap gap-2">
            {SECTIONS.map((id, i) => (
              <a
                key={id}
                href={`#${id}`}
                className="ai-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-transform hover:-translate-y-0.5"
              >
                <span className="font-mono text-[11px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                {t(`${id}.short`)}
              </a>
            ))}
          </nav>
        </header>

        {SECTIONS.map((id, i) => (
          <AiSection key={id} id={id} index={String(i + 1).padStart(2, "0")} title={t(`${id}.title`)} lede={t(`${id}.lede`)}>
            {body[id]}
          </AiSection>
        ))}

        {/* CTA */}
        <section className="pb-24 pt-8">
          <div className="ai-glass rounded-[2rem] px-6 py-12 sm:px-12 text-center">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.04em]">
              <span className="ai-chrome">{t("cta.title")}</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">{t("cta.body")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/hire-me"
                className="ai-cta inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
              >
                {t("cta.hire")}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/projects/anecole-online-school"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-6 py-3 text-sm font-medium hover:border-foreground/50"
              >
                {t("cta.example")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
