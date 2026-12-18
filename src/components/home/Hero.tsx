"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Mail, Send, FileDown, MapPin, Languages } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { LinkedinIcon, GithubIcon } from "@/components/icons/SocialIcons";
import { getSocialLink, type SocialId } from "@/data/social";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { trackContactClick, trackCvDownload } from "@/lib/analytics";
import { SKILLS } from "@/data/skills";
import { useHeaderUnlock } from "@/store/headerUnlock";
import { AiSticker } from "@/components/home/AiSticker";

type IconProps = { className?: string };

const SOCIAL_LINKS: {
  id: SocialId;
  labelKey: string;
  href: string;
  Icon: (p: IconProps) => React.ReactElement;
  variant: "default" | "outline" | "ghost";
  external?: boolean;
}[] = [
  { id: "linkedin", labelKey: "LinkedIn",  href: getSocialLink("linkedin").href, Icon: LinkedinIcon, variant: "default", external: true },
  { id: "email",    labelKey: "Email",     href: getSocialLink("email").href, Icon: ({ className }) => <Mail className={className} />, variant: "outline" },
  { id: "github",   labelKey: "GitHub",    href: getSocialLink("github").href, Icon: GithubIcon, variant: "outline", external: true },
  { id: "telegram", labelKey: "Telegram",  href: getSocialLink("telegram").href, Icon: ({ className }) => <Send className={className} />, variant: "outline", external: true },
];

/** Core stack shown right under the role line, so "what's the stack?" is answered on
 * the first screen. Looked up by id so the names stay in sync with the Skills page. */
const HERO_STACK_IDS = [
  "go",
  "python",
  "typescript",
  "react",
  "nextjs",
  "postgresql",
  "kafka",
  "kubernetes",
  "llm-integration",
];
const HERO_STACK = HERO_STACK_IDS.map((id) => SKILLS.find((s) => s.id === id)!);

export function Hero() {
  const t = useTranslations("Hero");
  const tCommon = useTranslations("Common");
  const { unlock } = useHeaderUnlock();

  // Reveal the header once the visitor scrolls past most of this first slide.
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.6) unlock();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [unlock]);

  return (
    <section className="min-h-screen flex flex-col items-center justify-center text-center px-4 py-16 relative">
      {/* The header stays off-screen until the visitor scrolls past this slide (see the
          unlock effect above), so the language switcher needs its own reachable copy here. */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 rounded-lg border bg-background/80 p-1 backdrop-blur-sm">
        <LocaleSwitcher />
      </div>

      <AiSticker />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-3xl w-full"
      >
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
          {tCommon("siteName")}
        </h1>

        <p className="mt-4 text-xl md:text-2xl text-muted-foreground font-medium">
          {t("role")}
        </p>

        <ul className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
          {HERO_STACK.map((skill) => (
            <li key={skill.id}>
              <Badge variant="outline" className="px-2.5 py-0.5 font-mono text-xs">
                {skill.name}
              </Badge>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-sm">
            <MapPin className="h-3.5 w-3.5" />
            Chemnitz, Germany
          </Badge>
          <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-sm">
            <Languages className="h-3.5 w-3.5" />
            EN · DE · RU
          </Badge>
        </div>

        <p className="mt-8 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {t("tagline")}{" "}
          <span className="text-foreground font-medium">{t("taglineHighlight")}</span>
          {t("taglineEnd")}
          {" "}{t("experience")}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {SOCIAL_LINKS.map(({ id, labelKey, href, Icon, variant, external }) => (
            <a
              key={labelKey}
              href={href}
              className={cn(buttonVariants({ variant }))}
              onClick={() => trackContactClick(id, "hero")}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <Icon className="h-4 w-4 mr-2" />
              {labelKey}
            </a>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-3">
          <a
            href="/cv/vitalii-popov-cv.pdf"
            download="Vitalii_Popov_CV.pdf"
            onClick={() => trackCvDownload("hero")}
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            <FileDown className="h-4 w-4 mr-2" />
            {t("downloadCv")}
          </a>
          <Link href="/about" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            {t("aboutLink")}
          </Link>
        </div>
      </motion.div>

      <motion.button
        type="button"
        onClick={() => document.getElementById("impact")?.scrollIntoView({ behavior: "smooth" })}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.4 }}
        className="absolute bottom-8 text-muted-foreground text-sm hover:text-foreground transition-colors"
      >
        {t("scrollHint")}
      </motion.button>
    </section>
  );
}
