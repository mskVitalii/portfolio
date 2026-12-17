"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { Bug, CheckCircle2, FlaskConical, GitPullRequest, Search, Ticket, Wrench, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTicker } from "./useTicker";
import { PlayToggle } from "./PlayToggle";

const ICONS: LucideIcon[] = [Ticket, FlaskConical, Search, Wrench, CheckCircle2, GitPullRequest];

type Tone = "cmd" | "out" | "fail" | "ok";

// Terminal transcript per step — code, not copy, so it stays untranslated.
const TERMINAL: [Tone, string][][] = [
  [["cmd", "$ tracker show PAY-412"], ["out", '  "Checkout fails for 3,50" · req 7f3c9a2e']],
  [["cmd", "$ pytest -k decimal_comma"], ["fail", "  ✗ 1 failed — bug reproduced"]],
  [["cmd", "$ logs --req 7f3c9a2e"], ["out", '  ValueError: "3,50" at parse_amount():88']],
  [["cmd", "$ edit pricing/parse.py"], ["out", '  +1 −1  raw.replace(",", ".")']],
  [["cmd", "$ pytest"], ["ok", "  ✓ 214 passed · 0 failed"]],
  [["cmd", "$ gh pr create"], ["ok", "  #418 · failing test → fix → proof"]],
];

const TONE: Record<Tone, string> = {
  cmd: "text-foreground",
  out: "text-muted-foreground",
  fail: "text-red-500 dark:text-red-400",
  ok: "text-emerald-600 dark:text-emerald-400",
};

export function ReproduceFlow() {
  const t = useTranslations("AiPage.reproduce");
  const steps = t.raw("steps") as { label: string; hint: string }[];
  const [running, setRunning] = useState(true);
  // One extra hold tick at the end so the finished state stays on screen.
  const { ref, tick, setTick } = useTicker({ length: steps.length + 2, ms: 1700, running });
  const step = Math.min(tick, steps.length - 1);

  return (
    <div ref={ref} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Stepper */}
      <div className="ai-glass rounded-3xl p-4 sm:p-6">
        <ol className="relative space-y-1">
          <span aria-hidden className="absolute left-[1.35rem] top-5 bottom-5 w-px bg-foreground/10">
            <motion.span
              className="block w-full bg-primary"
              animate={{ height: `${(step / (steps.length - 1)) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </span>
          {steps.map((s, i) => {
            const Icon = i === 1 && step >= 1 && step < 4 ? Bug : ICONS[i];
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.label}>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setTick(i);
                  }}
                  className={cn(
                    "relative flex w-full items-center gap-3 rounded-2xl px-1.5 py-2 text-left transition-colors",
                    active && "bg-primary/10"
                  )}
                >
                  <span
                    className={cn(
                      "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground glow-sm"
                        : done
                          ? "border-primary/50 bg-background text-primary"
                          : "border-foreground/15 bg-background text-muted-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className={cn("block text-sm font-medium", !active && !done && "text-muted-foreground")}>
                      {s.label}
                    </span>
                    <span className="block text-xs text-muted-foreground truncate">{s.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 pl-1.5">
          <PlayToggle
            playing={running}
            onToggle={() => {
              if (!running && step === steps.length - 1) setTick(0);
              setRunning(!running);
            }}
          />
        </div>
      </div>

      {/* Terminal */}
      <div className="ai-glass rounded-3xl overflow-hidden flex flex-col">
        <div className="flex items-center gap-1.5 border-b border-foreground/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-3 font-mono text-[11px] text-muted-foreground">agent · PAY-412</span>
        </div>
        <div className="flex-1 p-4 sm:p-5 font-mono text-[12px] sm:text-[13px] leading-relaxed min-h-[18rem] overflow-x-auto">
          <AnimatePresence initial={false}>
            {TERMINAL.slice(0, step + 1).map((block, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: i === step ? 1 : 0.55, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.35 }}
                className="mb-2 whitespace-pre"
              >
                {block.map(([tone, line], j) => (
                  <div key={j} className={TONE[tone]}>
                    {line}
                    {i === step && j === block.length - 1 && (
                      <span className="ml-1 inline-block h-[1.05em] w-[0.5em] translate-y-[0.15em] animate-pulse bg-primary/80" />
                    )}
                  </div>
                ))}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
