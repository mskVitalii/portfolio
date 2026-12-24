"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useTranslations, useLocale } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_VIEW_MODE, useViewMode } from "@/store/viewMode";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { localize, formatImpactValue, formatPeriod } from "@/lib/localized";
import { getProjectHref, type Project } from "@/data/projects";
import { cn } from "@/lib/utils";

/** `wide` spans both grid columns (for a project pinned to the top of a section) and
 * has room for more of the stack. */
export function ProjectCard({
  project,
  index = 0,
  wide = false,
}: {
  project: Project;
  index?: number;
  wide?: boolean;
}) {
  const t = useTranslations("Projects");
  const locale = useLocale();
  const [mounted, setMounted] = useState(false);
  const { mode } = useViewMode();

  useEffect(() => setMounted(true), []);

  const businessMode = mounted && mode === "business";
  const rawDescription =
    businessMode && project.cardSummary ? project.cardSummary : project.description[mounted ? mode : DEFAULT_VIEW_MODE];
  const description = localize(rawDescription, locale);
  const stackLimit = wide ? 8 : 4;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: "easeOut" }}
      className={cn(wide && "sm:col-span-2")}
    >
      <Link
        href={getProjectHref(project)}
        className="group flex flex-col h-full rounded-xl border bg-card p-6 hover:border-primary/50 hover:shadow-sm transition-all"
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <Badge variant="outline" className="text-xs">
              {t(`categories.${project.category}` as "categories.work")}
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">{formatPeriod(project.period, t("timelinePresent"))}</span>
        </div>

        <h3 className={cn("font-semibold mb-1 group-hover:text-primary transition-colors", wide ? "text-2xl" : "text-lg")}>
          {localize(project.title, locale)}
        </h3>

        {project.company && (
          <p className="text-sm text-muted-foreground mb-3">{project.company}</p>
        )}

        <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-4">
          {description}
        </p>

        {project.impact && project.impact.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-4">
            {project.impact.map((item) => (
              <div key={item.label.en} className="text-center">
                <div className="text-lg font-bold text-primary">{formatImpactValue(item.value, locale)}</div>
                <div className="text-xs text-muted-foreground">{localize(item.label, locale)}</div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-auto">
          {businessMode ? (
            <div />
          ) : (
            <div className="flex flex-wrap gap-1">
              {project.stack.slice(0, stackLimit).map((tech) => (
                <Badge key={tech} variant="secondary" className="text-xs">
                  {tech}
                </Badge>
              ))}
              {project.stack.length > stackLimit && (
                <Badge variant="secondary" className="text-xs text-muted-foreground">
                  +{project.stack.length - stackLimit}
                </Badge>
              )}
            </div>
          )}
          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
        </div>
      </Link>
    </motion.div>
  );
}
