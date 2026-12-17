"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { GitCommitHorizontal, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

// Raw history — code, untranslated. `entry` links a commit to the changelog
// line it ends up in; commits without one are internal noise and get folded.
const COMMITS: { sha: string; msg: string; entry?: number }[] = [
  { sha: "a1f3c2e", msg: "wip" },
  { sha: "9be1d04", msg: "fix", entry: 1 },
  { sha: "c3d7a91", msg: "fix tests again" },
  { sha: "71e0b5f", msg: "feat(pricing): accept decimal comma", entry: 1 },
  { sha: "4d2a8c3", msg: "refactor parser" },
  { sha: "e8f6b27", msg: "chore: bump deps" },
  { sha: "0c9d3e1", msg: "perf(search): cache facet counts", entry: 2 },
  { sha: "b5a7f19", msg: "Merge branch 'main' into feat/pricing" },
  { sha: "2f8e4d6", msg: "feat(export): CSV for orders", entry: 0 },
];

const TAGS = ["added", "fixed", "improved"] as const;
const TAG_STYLE: Record<(typeof TAGS)[number], string> = {
  added: "text-sky-600 dark:text-sky-400 border-sky-500/40",
  fixed: "text-emerald-600 dark:text-emerald-400 border-emerald-500/40",
  improved: "text-violet-600 dark:text-violet-400 border-violet-500/40",
};

export function ChangelogDistill() {
  const t = useTranslations("AiPage.changelog");
  const entries = t.raw("entries") as { text: string; ref: string }[];
  const [distilled, setDistilled] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const folded = COMMITS.filter((c) => c.entry === undefined).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-stretch">
      {/* Raw commits */}
      <div className="ai-glass rounded-3xl p-4 sm:p-5">
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <GitCommitHorizontal className="h-4 w-4" />
          {t("raw")}
        </p>
        <ol className="space-y-0.5 font-mono text-[12px]">
          {COMMITS.map((c) => {
            const noise = c.entry === undefined;
            const lit = focus !== null && c.entry === focus;
            return (
              <motion.li
                key={c.sha}
                animate={{ opacity: distilled && noise ? 0.28 : 1 }}
                transition={{ duration: 0.4 }}
                className={cn(
                  "flex gap-3 rounded-md px-2 py-1 transition-colors",
                  lit && "bg-primary/15",
                  distilled && noise && "line-through decoration-foreground/30"
                )}
              >
                <span className="text-muted-foreground/70">{c.sha}</span>
                <span className="truncate">{c.msg}</span>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* Action */}
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={() => {
            setDistilled((d) => !d);
            setFocus(null);
          }}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors",
            distilled ? "border border-foreground/15 text-muted-foreground hover:text-foreground" : "ai-cta bg-primary text-primary-foreground"
          )}
        >
          {distilled ? <RotateCcw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          {distilled ? t("reset") : t("distill")}
        </button>
      </div>

      {/* Changelog */}
      <div className="ai-glass rounded-3xl p-4 sm:p-5 min-h-[17rem]">
        <p className="mb-3 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <span>{t("distilled")}</span>
          <span className="font-mono normal-case tracking-normal">v2.42.0</span>
        </p>
        <AnimatePresence mode="wait">
          {distilled ? (
            <motion.ul key="list" className="space-y-2" initial="h" animate="s" exit="h" variants={{ s: { transition: { staggerChildren: 0.12 } } }}>
              {entries.map((e, i) => (
                <motion.li
                  key={i}
                  variants={{ h: { opacity: 0, x: -16, filter: "blur(6px)" }, s: { opacity: 1, x: 0, filter: "blur(0px)" } }}
                  onMouseEnter={() => setFocus(i)}
                  onMouseLeave={() => setFocus(null)}
                  className={cn(
                    "rounded-2xl border px-3 py-2.5 transition-colors",
                    focus === i ? "border-primary/50 bg-primary/5" : "border-foreground/10"
                  )}
                >
                  <div className="mb-1 flex items-center gap-2">
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", TAG_STYLE[TAGS[i]])}>
                      {t(`tags.${TAGS[i]}`)}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">{e.ref}</span>
                  </div>
                  <p className="text-sm leading-snug">{e.text}</p>
                </motion.li>
              ))}
              <motion.li
                variants={{ h: { opacity: 0 }, s: { opacity: 1 } }}
                className="pt-1 text-xs text-muted-foreground"
              >
                {t("folded", { count: folded })}
              </motion.li>
            </motion.ul>
          ) : (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-48 items-center justify-center text-center text-sm text-muted-foreground"
            >
              {t("empty")}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
