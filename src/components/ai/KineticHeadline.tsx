"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** Two-line hero title. The padding sits on the inner span (not the mask) so
 * both the mask and the chrome fill (background-clip: text paints only the
 * padding box) reach below the descenders; the mask's negative margin keeps
 * the line spacing unchanged.
 * Words rise out of a mask on load; the first line then
 * carries a weight wave across its letters (Inter's variable `wght` axis),
 * the second line gets the liquid-chrome fill. Screen readers get one label. */
export function KineticHeadline({ line1, line2 }: { line1: string; line2: string }) {
  const reduce = useReducedMotion();

  function words(text: string, lineIdx: number, kinetic: boolean) {
    let charIdx = 0;
    return text.split(" ").map((word, w) => (
      <span key={w} className="inline-block overflow-hidden -mb-[0.22em] align-bottom">
        <motion.span
          className={cn("inline-block pb-[0.22em]", !kinetic && "ai-chrome")}
          initial={reduce ? false : { y: "105%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 + lineIdx * 0.25 + w * 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          {kinetic
            ? [...word].map((ch) => {
                const i = charIdx++;
                return (
                  <span key={i} className="ai-kinetic-char" style={{ animationDelay: `${i * 0.09}s` }}>
                    {ch}
                  </span>
                );
              })
            : word}
        </motion.span>
        {" "}
      </span>
    ));
  }

  return (
    <h1
      aria-label={`${line1} ${line2}`}
      className="text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.95] tracking-[-0.04em] font-light"
    >
      <span aria-hidden className="block">
        {words(line1, 0, true)}
      </span>
      <span aria-hidden className="block font-semibold">
        {words(line2, 1, false)}
      </span>
    </h1>
  );
}
