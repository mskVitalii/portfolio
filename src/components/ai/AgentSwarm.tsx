"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Bug, Check, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BUG_AT,
  BUILD_TASK,
  BUILD_TICKS,
  CURSOR_COUNT,
  FIX_AT,
  SHIP_AT,
  SWARM_H,
  SWARM_LENGTH,
  SWARM_PROJECTS,
  SWARM_W,
  ZONES,
  type SwarmTask,
  type ZoneKind,
} from "@/data/aiSwarm";
import { useTicker } from "./useTicker";

interface PlacedNode {
  id: string;
  label: string;
  details: string[];
  x: number;
  y: number;
  zone: number;
  kind: ZoneKind;
  at: number;
}

const CURSOR_COLORS = ["oklch(0.72 0.19 155)", "oklch(0.7 0.19 295)", "oklch(0.75 0.16 60)", "oklch(0.7 0.16 230)"];
// Cursor tip relative to the node centre; the label hangs right of the tip,
// so cursors sit above/below the node instead of over its name.
const CURSOR_OFFSETS: [number, number][] = [
  [-100, -66],
  [30, -66],
  [-100, 40],
  [30, 40],
];
const IDLE: SwarmTask[] = ["tests", "review", "docs", "profile"];
const SHIP: SwarmTask[] = ["deploy", "monitor", "review", "docs"];

function place(projectIdx: number): PlacedNode[] {
  const p = SWARM_PROJECTS[projectIdx];
  const flat = p.zones.flatMap((nodes, z) =>
    nodes.map((n, k) => ({ ...n, x: ZONES[z].slots[k][0], y: ZONES[z].slots[k][1], zone: z, kind: p.kinds[z] }))
  );
  return flat.map((n, i) => ({ ...n, at: Math.floor((i * BUILD_TICKS) / flat.length) }));
}

/** Where each agent cursor is and what it's doing at tick `t` — a pure
 * function of the script, so every visitor sees the same story. */
function cursorPlan(nodes: PlacedNode[], bug: string, t: number) {
  const events: { node: string; task: SwarmTask }[] = [];
  if (t >= BUG_AT && t < FIX_AT) events.push({ node: bug, task: t === BUG_AT ? "debug" : "tests" });
  if (t === FIX_AT) events.push({ node: bug, task: "fix" });
  if (t < BUILD_TICKS) {
    for (const n of nodes) if (n.at === t) events.push({ node: n.id, task: BUILD_TASK[n.kind] });
  }
  const built = nodes.filter((n) => n.at <= t);
  return Array.from({ length: CURSOR_COUNT }, (_, c) => {
    if (events[c]) return events[c];
    const node = built[(c * 5 + t * 3) % built.length];
    return { node: node.id, task: t >= SHIP_AT ? SHIP[c] : IDLE[(c + t) % IDLE.length] };
  });
}

export function AgentSwarm() {
  const t = useTranslations("AiPage.swarm");
  const [projectIdx, setProjectIdx] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const { ref, tick, setTick, reduce } = useTicker({ length: SWARM_LENGTH, ms: 1500 });
  const now = reduce ? SHIP_AT : tick;

  const project = SWARM_PROJECTS[projectIdx];
  const nodes = useMemo(() => place(projectIdx), [projectIdx]);
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const cursors = cursorPlan(nodes, project.bug, now);
  const phase = now >= SHIP_AT ? "ship" : now >= BUG_AT ? "debug" : "build";

  // Fit the 1000×600 logical canvas to the container width.
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (zoom === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  const fit = width / SWARM_W;
  const height = SWARM_H * fit;
  let view = { x: 0, y: 0, scale: fit };
  if (zoom !== null && width > 0) {
    const z = ZONES[zoom];
    const s = Math.min(SWARM_W / z.w, SWARM_H / z.h) * 0.82 * fit;
    view = { scale: s, x: (width - z.w * s) / 2 - z.x * s, y: (height - z.h * s) / 2 - z.y * s };
  }

  function nextProject() {
    setProjectIdx((i) => (i + 1) % SWARM_PROJECTS.length);
    setZoom(null);
    setTick(0);
  }

  function nodeState(n: PlacedNode) {
    if (now < n.at) return "ghost";
    if (n.id === project.bug && now >= BUG_AT && now < FIX_AT) return "bug";
    if (now >= SHIP_AT) return "shipped";
    if (now === n.at) return "building";
    return "built";
  }

  return (
    <div ref={ref} className="ai-glass mx-auto max-w-5xl rounded-3xl p-3 sm:p-5">
      {/* Header: project + phase */}
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <p className="text-base sm:text-lg font-semibold tracking-tight">{t(`projects.${project.id}.name`)}</p>
              <p className="text-xs text-muted-foreground">{t(`projects.${project.id}.tagline`)}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-foreground/10 p-0.5 text-[11px]">
          {(["build", "debug", "ship"] as const).map((ph) => (
            <span
              key={ph}
              className={cn(
                "rounded-full px-2.5 py-0.5 transition-colors",
                phase === ph
                  ? ph === "debug"
                    ? "bg-red-500/15 text-red-600 dark:text-red-400"
                    : "bg-primary/15 text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {t(`phase.${ph}`)}
            </span>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {zoom !== null && (
            <button
              type="button"
              onClick={() => setZoom(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ZoomOut className="h-3.5 w-3.5" />
              {t("zoomOut")}
            </button>
          )}
          <button
            type="button"
            onClick={nextProject}
            className="ai-cta inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground"
          >
            {t("next")}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={boxRef}
        className="relative w-full overflow-hidden rounded-2xl border border-foreground/10 bg-background/30"
        style={{ height: height || undefined, aspectRatio: height ? undefined : `${SWARM_W} / ${SWARM_H}` }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setZoom(null);
        }}
      >
        {width > 0 && (
          <motion.div
            className="absolute left-0 top-0"
            style={{ width: SWARM_W, height: SWARM_H, transformOrigin: "0 0" }}
            initial={false}
            animate={view}
            transition={{ type: "spring", stiffness: 120, damping: 22 }}
          >
            {/* Zones */}
            {ZONES.map((z, i) => {
              const dim = zoom !== null && zoom !== i;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={t(`zones.${project.kinds[i]}`)}
                  onClick={() => setZoom(zoom === i ? null : i)}
                  className={cn(
                    "group absolute rounded-[28px] border border-dashed text-left transition-all duration-500",
                    zoom === i ? "border-primary/50 bg-primary/[0.04]" : "border-foreground/15 bg-foreground/[0.015] hover:border-foreground/35",
                    dim && "opacity-30"
                  )}
                  style={{ left: z.x, top: z.y, width: z.w, height: z.h }}
                >
                  <span className="absolute left-4 top-3 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {t(`zones.${project.kinds[i]}`)}
                    <ZoomIn className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                </button>
              );
            })}

            {/* Edges */}
            <svg width={SWARM_W} height={SWARM_H} className="pointer-events-none absolute inset-0" aria-hidden>
              {project.edges.map(([a, b]) => {
                const na = byId.get(a)!;
                const nb = byId.get(b)!;
                const visible = now >= na.at && now >= nb.at;
                const shipped = now >= SHIP_AT;
                return (
                  <line
                    key={`${project.id}-${a}-${b}`}
                    x1={na.x}
                    y1={na.y}
                    x2={nb.x}
                    y2={nb.y}
                    strokeWidth={shipped ? 2.5 : 1.5}
                    className={cn(
                      "transition-opacity duration-700",
                      shipped ? "ai-dash stroke-primary" : "stroke-foreground/25",
                      visible ? "opacity-100" : "opacity-0"
                    )}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {nodes.map((n) => {
              const st = nodeState(n);
              const showDetails = zoom === n.zone;
              return (
                <motion.button
                  key={`${project.id}-${n.id}`}
                  type="button"
                  onClick={() => setZoom(zoom === n.zone ? null : n.zone)}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{
                    opacity: st === "ghost" ? 0.35 : zoom !== null && zoom !== n.zone ? 0.35 : 1,
                    scale: st === "building" ? 1.06 : 1,
                  }}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border px-4 py-2.5 text-left backdrop-blur-md transition-colors duration-500",
                    st === "ghost" && "border-dashed border-foreground/30 bg-transparent",
                    st === "building" && "border-dashed border-primary bg-primary/10",
                    st === "built" && "border-foreground/20 bg-background/70",
                    st === "bug" && "border-red-500 bg-red-500/10",
                    st === "shipped" && "border-primary/70 bg-background/80 shadow-[0_0_24px_-4px_var(--primary)]"
                  )}
                  style={{ left: n.x, top: n.y }}
                >
                  {st === "bug" && <span className="absolute -inset-1 rounded-2xl border-2 border-red-500/60 animate-ping" />}
                  <span className="flex items-center gap-2 whitespace-nowrap text-[17px] font-medium">
                    {st === "bug" ? (
                      <Bug className="h-4 w-4 text-red-500" />
                    ) : st === "shipped" ? (
                      <Check className="h-4 w-4 text-primary" />
                    ) : (
                      <span className={cn("h-2 w-2 rounded-full", st === "ghost" ? "bg-foreground/25" : "bg-primary")} />
                    )}
                    {n.label}
                  </span>
                  <AnimatePresence>
                    {showDetails && (
                      <motion.span
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="block overflow-hidden"
                      >
                        {n.details.map((d) => (
                          <span key={d} className="mt-1 block font-mono text-[12px] leading-tight text-muted-foreground">
                            {d}
                          </span>
                        ))}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}

            {/* Agent cursors */}
            {cursors.map((c, i) => {
              const n = byId.get(c.node)!;
              const [ox, oy] = CURSOR_OFFSETS[i];
              const color = c.task === "debug" ? "oklch(0.65 0.22 25)" : CURSOR_COLORS[i];
              return (
                <motion.div
                  key={i}
                  className="pointer-events-none absolute left-0 top-0 z-20"
                  initial={false}
                  animate={{ x: n.x + ox, y: n.y + oy }}
                  transition={{ type: "spring", stiffness: 60, damping: 14, mass: 0.9 }}
                >
                  <div className="ai-float flex items-start gap-1" style={{ animationDelay: `${i * -0.8}s` }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" className="drop-shadow-md">
                      <path d="M3 2 L20 11 L12 13 L9 21 Z" fill={color} stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={c.task}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="mt-3 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-medium text-white shadow-lg"
                        style={{ background: color }}
                      >
                        {t(`tasks.${c.task}`)}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Footer: project dots + hint */}
      <div className="mt-3 flex flex-wrap items-center gap-3 px-1">
        <div className="flex items-center gap-1.5">
          {SWARM_PROJECTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={t(`projects.${p.id}.name`)}
              aria-current={i === projectIdx ? "true" : undefined}
              onClick={() => {
                setProjectIdx(i);
                setZoom(null);
                setTick(0);
              }}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === projectIdx ? "w-6 bg-primary" : "w-1.5 bg-foreground/25 hover:bg-foreground/50"
              )}
            />
          ))}
          <span className="ml-2 font-mono text-[11px] text-muted-foreground">
            {projectIdx + 1}/{SWARM_PROJECTS.length}
          </span>
        </div>
        <p className="ml-auto text-xs text-muted-foreground">{t("hint")}</p>
      </div>
    </div>
  );
}
