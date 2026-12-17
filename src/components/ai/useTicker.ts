"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

/** Shared clock for the /ai diagrams: advances `tick` every `ms` while the
 * element is on screen and `running` is true, wrapping at `length` (or stopping
 * there when `loop` is false). Under reduced motion it never auto-advances. */
export function useTicker({
  length,
  ms,
  loop = true,
  running = true,
}: {
  length: number;
  ms: number;
  loop?: boolean;
  running?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-60px" });
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);

  const active = running && inView && !reduce && (loop || tick < length - 1);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setTick((t) => (t + 1 >= length ? (loop ? 0 : t) : t + 1)), ms);
    return () => clearTimeout(timer);
  }, [active, tick, length, ms, loop]);

  return { ref, tick, setTick, active, reduce: !!reduce };
}
