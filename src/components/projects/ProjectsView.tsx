"use client";

import { useState } from "react";
import { LayoutGrid, AlignLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { ProjectsFilter } from "./ProjectsFilter";
import { ProjectsTimeline } from "./ProjectsTimeline";
import { useAchievementsStore } from "@/store/achievements";
import type { Project } from "@/data/projects";

type View = "grid" | "timeline";

interface Props {
  projects: Project[];
  allProjects: Project[];
}

export function ProjectsView({ projects, allProjects }: Props) {
  const t = useTranslations("Projects");
  const [view, setView] = useState<View>("grid");
  const unlockAchievement = useAchievementsStore((s) => s.unlock);

  const showTimeline = () => {
    setView("timeline");
    unlockAchievement("viewTimeline");
  };

  return (
    <div>
      {/* View toggle */}
      <div className="flex justify-end mb-6">
        <div className="flex items-center gap-0.5 rounded-lg border border-border p-1 bg-muted/30">
          <button
            onClick={() => setView("grid")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
              view === "grid"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <AlignLeft className="w-3.5 h-3.5" />
            {t("viewList")}
          </button>
          <button
            onClick={showTimeline}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
              view === "timeline"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            {t("viewTimeline")}
          </button>
        </div>
      </div>

      {view === "grid" ? (
        // No <Suspense> here: nothing below suspends, and a boundary this large makes
        // React stream the list outside <main>, leaving "Loading…" in its place until JS runs.
        <ProjectsFilter projects={projects} />
      ) : (
        <ProjectsTimeline projects={allProjects} />
      )}
    </div>
  );
}
