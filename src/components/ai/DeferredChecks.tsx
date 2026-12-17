"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { AlarmClock, CheckCircle2, Clock, Rocket, Undo2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTicker } from "./useTicker";

// Offsets are notation, not copy.
const WHEN = ["T0", "+15m", "+1h", "+24h", "+7d"];
const TICKS_PER_POINT = 3;
const FAIL_AT = 2;

type Scenario = "healthy" | "regression";

export function DeferredChecks() {
  const t = useTranslations("AiPage.deferred");
  const checks = t.raw("checks") as string[];
  const [scenario, setScenario] = useState<Scenario>("healthy");
  const length = WHEN.length * TICKS_PER_POINT + 6;
  const { ref, tick, setTick, reduce } = useTicker({ length, ms: 450 });
  const reached = reduce ? WHEN.length - 1 : Math.min(WHEN.length - 1, Math.floor(tick / TICKS_PER_POINT));
  const failed = scenario === "regression" && reached >= FAIL_AT;

  function status(i: number): "pending" | "ok" | "fail" | "deploy" {
    if (i === 0) return "deploy";
    if (i > reached) return "pending";
    if (scenario === "regression" && i === FAIL_AT) return "fail";
    return "ok";
  }

  return (
    <div ref={ref} className="ai-glass rounded-3xl p-4 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {(["healthy", "regression"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setScenario(s);
              setTick(0);
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              scenario === s
                ? s === "regression"
                  ? "border-red-500/60 bg-red-500/10 text-red-600 dark:text-red-400"
                  : "border-primary/60 bg-primary/10 text-foreground"
                : "border-foreground/15 text-muted-foreground hover:text-foreground"
            )}
          >
            {t(s)}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">schedule(&quot;+1h&quot;, verify)</span>
      </div>

      <ol className="relative grid gap-4 sm:grid-cols-5 sm:gap-2">
        {/* track */}
        <span aria-hidden className="absolute hidden sm:block left-[10%] right-[10%] top-5 h-px bg-foreground/15">
          <motion.span
            className={cn("block h-full", failed ? "bg-red-500/70" : "bg-primary")}
            animate={{ width: `${(reached / (WHEN.length - 1)) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </span>
        {WHEN.map((w, i) => {
          const st = status(i);
          const Icon =
            st === "deploy" ? Rocket : st === "ok" ? CheckCircle2 : st === "fail" ? XCircle : i === reached + 1 ? AlarmClock : Clock;
          const afterRollback = scenario === "regression" && i > FAIL_AT;
          return (
            <li key={w} className="relative flex sm:flex-col items-center gap-3 sm:gap-2 sm:text-center">
              <span
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-background transition-colors duration-300",
                  st === "deploy" && "border-primary text-primary",
                  st === "ok" && "border-primary bg-primary text-primary-foreground glow-sm",
                  st === "fail" && "border-red-500 bg-red-500 text-white",
                  st === "pending" && "border-foreground/15 text-muted-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-xs">{w}</span>
                <span className={cn("block text-xs leading-snug", st === "pending" ? "text-muted-foreground/60" : "text-muted-foreground")}>
                  {i === 0 ? t("deploy") : checks[i - 1]}
                </span>
                {afterRollback && st === "ok" && (
                  <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-primary">{t("afterRollback")}</span>
                )}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 min-h-[3.25rem]">
        <AnimatePresence mode="wait">
          {failed ? (
            <motion.div
              key="fail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-red-500/40 bg-red-500/5 px-4 py-3 text-sm"
            >
              <Undo2 className="h-4 w-4 text-red-500" />
              <span className="font-medium">{t("rollback")}</span>
              <span className="text-muted-foreground">· {t("followUp")}</span>
            </motion.div>
          ) : reached === WHEN.length - 1 ? (
            <motion.div
              key="ok"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 rounded-2xl border border-primary/40 bg-primary/5 px-4 py-3 text-sm"
            >
              <CheckCircle2 className="h-4 w-4 text-primary" />
              {t("allGreen")}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
