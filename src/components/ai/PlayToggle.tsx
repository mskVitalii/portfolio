"use client";

import { useTranslations } from "next-intl";
import { Pause, Play } from "lucide-react";

/** Small glass pill that pauses / resumes an /ai diagram's autoplay. */
export function PlayToggle({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  const t = useTranslations("AiPage.ui");
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
    >
      {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
      {playing ? t("pause") : t("play")}
    </button>
  );
}
