"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  BookOpen,
  Bot,
  Database,
  GitBranch,
  Globe,
  KanbanSquare,
  MessageSquare,
  ScrollText,
  ShieldCheck,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTicker } from "./useTicker";

// Tool names are product names — they stay untranslated.
const SYSTEMS: { id: string; icon: LucideIcon; tools: string }[] = [
  { id: "tracker", icon: KanbanSquare, tools: "Jira · Linear · YouTrack" },
  { id: "code", icon: GitBranch, tools: "GitHub · GitLab" },
  { id: "ci", icon: Workflow, tools: "Actions · GitLab CI" },
  { id: "monitoring", icon: Activity, tools: "Grafana · Sentry" },
  { id: "logs", icon: ScrollText, tools: "Loki · Kibana" },
  { id: "db", icon: Database, tools: "Postgres · replica" },
  { id: "docs", icon: BookOpen, tools: "Wiki · Notion" },
  { id: "chat", icon: MessageSquare, tools: "Slack · Telegram" },
  { id: "browser", icon: Globe, tools: "Playwright · Chrome" },
];

const W = 1000;
const H = 620;
const CX = W / 2;
const CY = H / 2;

const POS = SYSTEMS.map((_, i) => {
  const a = -Math.PI / 2 + (i / SYSTEMS.length) * Math.PI * 2;
  return { x: CX + Math.cos(a) * 400, y: CY + Math.sin(a) * 240 };
});

export function ConnectedSystems() {
  const t = useTranslations("AiPage.connect");
  const [hover, setHover] = useState<number | null>(null);
  const { ref, tick } = useTicker({ length: SYSTEMS.length, ms: 2400, running: hover === null });
  const active = hover ?? tick;
  const sys = SYSTEMS[active];
  const guardrails = t.raw("guardrails") as string[];

  const hub = (
    <div className="ai-glass rounded-3xl px-5 py-4 w-full max-w-[17rem] text-center">
      <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground glow-sm">
        <Bot className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold">{t("hub")}</p>
      <p className="font-mono text-[10px] text-muted-foreground mb-3">Claude Code · MCP</p>
      <div className="h-14" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={sys.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-xs font-medium text-primary">{t(`nodes.${sys.id}.label`)}</p>
            <p className="text-xs text-muted-foreground leading-snug">{t(`nodes.${sys.id}.verb`)}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );

  function chip(i: number, compact = false) {
    const s = SYSTEMS[i];
    const Icon = s.icon;
    const on = i === active;
    return (
      <button
        type="button"
        onMouseEnter={() => setHover(i)}
        onMouseLeave={() => setHover(null)}
        onFocus={() => setHover(i)}
        onBlur={() => setHover(null)}
        onClick={() => setHover(i)}
        className={cn(
          "ai-glass flex items-center gap-2.5 rounded-2xl px-3 py-2 text-left transition-all duration-300",
          on ? "ring-1 ring-primary/60 scale-[1.04]" : "opacity-80 hover:opacity-100",
          compact && "w-full"
        )}
      >
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors",
            on ? "bg-primary/15 text-primary" : "bg-foreground/5 text-muted-foreground"
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-medium whitespace-nowrap">{t(`nodes.${s.id}.label`)}</span>
          <span className="block font-mono text-[10px] text-muted-foreground whitespace-nowrap">{s.tools}</span>
        </span>
      </button>
    );
  }

  return (
    <div ref={ref}>
      {/* Radial map (md+) */}
      <div className="relative mx-auto hidden md:block max-w-5xl aspect-[1000/620]">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
          {POS.map((p, i) => {
            const on = i === active;
            const d = `M ${p.x} ${p.y} L ${CX} ${CY}`;
            return (
              <g key={i}>
                <path
                  d={d}
                  className={cn("ai-dash transition-colors", on ? "stroke-primary" : "stroke-foreground/15")}
                  strokeWidth={on ? 2 : 1}
                  fill="none"
                />
                <circle r={on ? 4 : 2.5} className={on ? "fill-primary" : "fill-foreground/30"}>
                  <animateMotion dur={`${2.2 + (i % 3) * 0.6}s`} repeatCount="indefinite" path={d} keyPoints={i % 2 ? "0;1" : "1;0"} keyTimes="0;1" calcMode="linear" />
                </circle>
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto">{hub}</div>
        </div>
        {POS.map((p, i) => (
          <div
            key={SYSTEMS[i].id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
          >
            {chip(i)}
          </div>
        ))}
      </div>

      {/* Stacked (mobile) */}
      <div className="md:hidden flex flex-col items-center gap-4">
        {hub}
        <div className="grid w-full grid-cols-2 gap-2">
          {SYSTEMS.map((_, i) => (
            <div key={i}>{chip(i, true)}</div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <ShieldCheck className="h-4 w-4 text-primary" />
        {guardrails.map((g) => (
          <span key={g} className="rounded-full border border-foreground/15 px-3 py-1 text-xs text-muted-foreground">
            {g}
          </span>
        ))}
      </div>
    </div>
  );
}
