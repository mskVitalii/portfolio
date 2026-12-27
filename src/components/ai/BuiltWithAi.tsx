import { getLocale, getTranslations } from "next-intl/server";
import { ArrowDown, ArrowUpRight, Send, UserRound } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getProject } from "@/data/projects";
import { localize } from "@/lib/localized";

const RAG_SLUG = "master-thesis-semantic-search";
const AGENT_SLUG = "wedo-shopify-ai-support";

/** Other projects with AI in the product; blurbs live in AiPage.built.projects. */
const MORE = [
  { key: "dubbing", slug: "wedo-ai-video-dubbing" },
  { key: "music", slug: "audioland-musicgen" },
  { key: "parking", slug: "infineon-parking-guidance" },
  { key: "maintenance", slug: "infineon-thingkathon" },
  { key: "school", slug: "anecole-online-school" },
] as const;

type Step = { label: string; hint: string };

function Pipeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="space-y-1">
      {steps.map((step, i) => (
        <li key={step.label}>
          {i > 0 && <ArrowDown aria-hidden className="mb-1 ml-2 h-3.5 w-3.5 text-primary/60" />}
          <div className="flex items-baseline gap-3">
            <span aria-hidden className="w-7 shrink-0 text-center font-mono text-[11px] text-muted-foreground">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{step.label}</p>
              <p className="text-xs text-muted-foreground">{step.hint}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function SystemCard({
  tag,
  title,
  body,
  steps,
  stack,
  slug,
  linkLabel,
  children,
}: {
  tag: string;
  title: string;
  body: string;
  steps: Step[];
  stack: string[];
  slug: string;
  linkLabel: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="ai-glass flex flex-col rounded-3xl p-5 sm:p-7">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{tag}</p>
      <h3 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">{body}</p>
      <Pipeline steps={steps} />
      {children}
      <div className="mt-auto pt-6">
        <p className="font-mono text-[11px] text-muted-foreground">{stack.join(" · ")}</p>
        <Link
          href={`/projects/${slug}`}
          className="relative mt-4 inline-flex items-center gap-1.5 rounded-full border border-foreground/20 px-4 py-2 text-sm font-medium transition-colors hover:border-foreground/50"
        >
          {linkLabel}
          <ArrowUpRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

/** AI inside the products themselves: a RAG system, a support agent, and links
 * to the rest of the AI projects. Pipelines follow the real implementations. */
export async function BuiltWithAi() {
  const locale = await getLocale();
  const t = await getTranslations("AiPage.built");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <SystemCard
          tag={t("rag.tag")}
          title={t("rag.title")}
          body={t("rag.body")}
          steps={t.raw("rag.steps") as Step[]}
          stack={["Python", "FastAPI", "Qdrant", "bge-m3", "jina-reranker-v3", "MongoDB"]}
          slug={RAG_SLUG}
          linkLabel={t("rag.link")}
        />
        <SystemCard
          tag={t("agent.tag")}
          title={t("agent.title")}
          body={t("agent.body")}
          steps={t.raw("agent.steps") as Step[]}
          stack={["Python", "Shopify", "Gorgias", "Telegram Bot API"]}
          slug={AGENT_SLUG}
          linkLabel={t("agent.link")}
        >
          <div className="mt-4 grid grid-cols-2 gap-2">
            <p className="flex items-start gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
              <Send aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              {t("agent.confident")}
            </p>
            <p className="flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
              <UserRound aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              {t("agent.unsure")}
            </p>
          </div>
        </SystemCard>
      </div>

      <h3 className="pt-6 text-lg sm:text-xl font-semibold tracking-[-0.02em]">{t("moreTitle")}</h3>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MORE.map(({ key, slug }) => {
          const project = getProject(slug);
          if (!project) return null;
          return (
            <li key={slug}>
              <Link
                href={`/projects/${slug}`}
                className="ai-glass group flex h-full flex-col rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
              >
                <span className="flex items-start justify-between gap-3 text-sm font-medium">
                  {localize(project.title, locale)}
                  <ArrowUpRight
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                  />
                </span>
                <span className="mt-2 text-xs text-muted-foreground">{t(`projects.${key}`)}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <Link
            href="/projects"
            className="group flex h-full min-h-20 items-center justify-between gap-3 rounded-2xl border border-dashed border-foreground/20 p-5 text-sm font-medium transition-colors hover:border-foreground/50"
          >
            {t("allProjects")}
            <ArrowUpRight aria-hidden className="h-4 w-4 shrink-0" />
          </Link>
        </li>
      </ul>
    </div>
  );
}
