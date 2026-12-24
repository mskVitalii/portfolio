"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { DEFAULT_VIEW_MODE, useViewMode, type ViewMode } from "@/store/viewMode";
import { localize } from "@/lib/localized";
import { ViewModeSwitcher } from "@/components/tri-mode/ViewModeSwitcher";
import { StarFormat } from "./StarFormat";
import type { Project } from "@/data/projects";

const LENSES: ViewMode[] = ["hr", "business", "tech"];

/** Mode-aware project description for the detail page — renders the explicit
 * Situation/Task/Action/Result cards in the Brief lens when a project has a `star`
 * breakdown, instead of a paragraph of prose. The lens tabs sit right above it, so
 * switching visibly changes the text under the visitor's cursor.
 *
 * All three lenses are in the HTML, the inactive ones `hidden` (ordinary tab panels):
 * with only the active one rendered, small projects reached crawlers as a single
 * sentence and Google left them out of the index. */
export function ProjectDescription({ project }: { project: Project }) {
  const [mounted, setMounted] = useState(false);
  const { mode } = useViewMode();
  const locale = useLocale();

  useEffect(() => setMounted(true), []);

  // Server HTML gets the default lens, so it matches what a new visitor (or a
  // crawler) sees after hydration instead of swapping text on load.
  const activeMode = mounted ? mode : DEFAULT_VIEW_MODE;

  return (
    <>
      <ViewModeSwitcher inline />
      {LENSES.map((lens) => (
        <div key={lens} hidden={lens !== activeMode}>
          {lens === "hr" && project.star ? (
            <StarFormat star={project.star} />
          ) : (
            <div className="text-lg text-muted-foreground leading-relaxed mb-10 space-y-4">
              {localize(project.description[lens], locale)
                .split("\n\n")
                .map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
