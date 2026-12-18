"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

/** Loud, tilted sticker on the first screen that points to /ai. The header is
 * hidden on this slide, so without it nothing above the fold leads there.
 * Layers: a slowly spinning ring of text, a morphing iridescent blob, and a
 * gentle wobble. Motion pops it in; the idle loops are CSS (see globals.css). */
export function AiSticker() {
  const t = useTranslations("Hero");
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { scale: 0, rotate: -40, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 11, delay: 0.7 }}
      className="relative z-10 mb-6 xl:absolute xl:mb-0 xl:right-[3%] xl:top-[15%] 2xl:right-[8%]"
    >
      <Link
        href="/ai"
        aria-label={t("aiSticker")}
        className="ai-sticker group relative block size-36 sm:size-44 xl:size-56 2xl:size-72 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60"
      >
        <svg viewBox="0 0 200 200" aria-hidden className="ai-sticker__ring absolute inset-0 size-full">
          <defs>
            <path id="ai-sticker-circle" d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0" />
          </defs>
          <text className="fill-foreground font-mono text-[11.5px] font-semibold uppercase">
            <textPath href="#ai-sticker-circle" textLength="536" lengthAdjust="spacing">
              {t("aiStickerRing").repeat(2)}
            </textPath>
          </text>
        </svg>

        <span className="ai-sticker__blob absolute inset-[17%] flex flex-col items-center justify-center overflow-hidden text-center">
          <span className="relative z-10 px-2 text-[0.8rem] sm:text-[0.95rem] xl:text-[1.2rem] 2xl:text-[1.5rem] font-extrabold leading-[1.05] tracking-tight text-[oklch(0.16_0.02_280)]">
            {t("aiSticker")}
          </span>
          <ArrowUpRight
            aria-hidden
            className="relative z-10 mt-1 size-5 xl:size-6 2xl:size-8 text-[oklch(0.16_0.02_280)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </Link>
    </motion.div>
  );
}
