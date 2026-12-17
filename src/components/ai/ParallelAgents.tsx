"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Bot, CheckCircle2, GitMerge, Loader2, ShieldCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTicker } from "./useTicker";
import { PlayToggle } from "./PlayToggle";

// Timings in ticks (250 ms each). Branch names are code — untranslated.
const LANES = [
  { id: "api", branch: "wt/api-pagination", start: 2, dur: 16 },
  { id: "ui", branch: "wt/ui-filters", start: 3, dur: 20 },
  { id: "tests", branch: "wt/e2e-checkout", start: 5, dur: 14 },
  { id: "docs", branch: "wt/docs-changelog", start: 8, dur: 9 },
];
const SUB_BURSTS = [
  { from: 1, to: 5 },
  { from: 7, to: 11 },
  { from: 13, to: 17 },
];
const ALL_DONE = Math.max(...LANES.map((l) => l.start + l.dur));
const REVIEW_AT = ALL_DONE + 1;
const MERGE_AT = REVIEW_AT + 4;
const LENGTH = MERGE_AT + 8;

export function ParallelAgents() {
  const t = useTranslations("AiPage.agents");
  const subTasks = t.raw("subTasks") as string[];
  const [running, setRunning] = useState(true);
  const { ref, tick, setTick, reduce } = useTicker({ length: LENGTH, ms: 250, running });
  const now = reduce ? LENGTH - 1 : tick;
  const reviewing = now >= REVIEW_AT && now < MERGE_AT;
  const merged = now >= MERGE_AT;
  const burst = SUB_BURSTS.findIndex((b) => now >= b.from && now < b.to);

  return (
    <div ref={ref} className="ai-glass rounded-3xl p-4 sm:p-7">
      {/* You → orchestrator */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Node icon={User} label={t("you")} />
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
        <Node icon={Bot} label={t("orchestrator")} accent />
        <div className="flex w-full items-center gap-2 text-xs text-muted-foreground min-h-7 sm:ml-auto sm:w-auto">
          <span className="font-mono">{t("subagents")}</span>
          <AnimatePresence mode="wait">
            {burst >= 0 && (
              <motion.span
                key={burst}
                initial={{ opacity: 0, scale: 0.8, x: -8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 8 }}
                className="rounded-full border border-dashed border-primary/50 px-2.5 py-0.5 text-[11px] text-primary"
              >
                {subTasks[burst % subTasks.length]}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Parallel sessions */}
      <div className="relative space-y-2.5 border-l border-foreground/15 pl-4 sm:pl-6">
        {LANES.map((lane) => {
          const p = Math.min(1, Math.max(0, (now - lane.start) / lane.dur));
          const done = p >= 1;
          return (
            <div key={lane.id} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_1.25rem] sm:grid-cols-[11rem_minmax(0,1fr)_1.25rem] items-center gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{t(`lanes.${lane.id}`)}</p>
                <p className="font-mono text-[10px] text-muted-foreground truncate">{lane.branch}</p>
              </div>
              <div className="h-2 rounded-full bg-foreground/10 overflow-hidden">
                <motion.div
                  className={cn("h-full rounded-full", done ? "bg-primary" : "bg-primary/60")}
                  animate={{ width: `${p * 100}%` }}
                  transition={{ duration: 0.25, ease: "linear" }}
                />
              </div>
              {done ? (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              ) : p > 0 ? (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <span className="h-2 w-2 justify-self-center rounded-full bg-foreground/20" />
              )}
            </div>
          );
        })}
      </div>

      {/* Review gate → merge */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Node icon={ShieldCheck} label={t("review")} accent={reviewing || merged} pulse={reviewing} />
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
        <Node icon={GitMerge} label={t("merge")} accent={merged} />
        <div className="ml-auto">
          <PlayToggle
            playing={running}
            onToggle={() => {
              if (!running && merged) setTick(0);
              setRunning(!running);
            }}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-2 border-t border-foreground/10 pt-4 text-xs text-muted-foreground sm:grid-cols-2">
        <p>
          <span className="font-medium text-foreground">{t("legendSessionTitle")}</span> — {t("legendSession")}
        </p>
        <p>
          <span className="font-medium text-foreground">{t("legendSubagentTitle")}</span> — {t("legendSubagent")}
        </p>
      </div>
    </div>
  );
}

function Node({
  icon: Icon,
  label,
  accent,
  pulse,
}: {
  icon: typeof User;
  label: string;
  accent?: boolean;
  pulse?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors duration-500",
        accent ? "border-primary/60 bg-primary/10 text-foreground" : "border-foreground/15 text-muted-foreground"
      )}
    >
      {pulse && <span className="absolute inset-0 rounded-full border border-primary animate-ping opacity-40" />}
      <Icon className={cn("h-4 w-4", accent && "text-primary")} />
      {label}
    </span>
  );
}
