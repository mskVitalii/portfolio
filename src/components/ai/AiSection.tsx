"use client";

import { motion } from "motion/react";

/** One practice on the /ai page: a big ghost number, a short title and a
 * one-line lede, revealed from a mask as it scrolls in, then the diagram. */
export function AiSection({
  id,
  index,
  title,
  lede,
  children,
}: {
  id: string;
  index: string;
  title: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 py-16 sm:py-24">
      <div className="mb-8 sm:mb-10 flex items-end gap-4 sm:gap-6">
        <motion.span
          aria-hidden
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="font-mono text-5xl sm:text-7xl font-light leading-none text-foreground/15 tabular-nums"
        >
          {index}
        </motion.span>
        <div className="min-w-0">
          {/* The observer sits on the mask, not on the heading: the heading starts
              translated out of the mask, so it would never count as "in view". */}
          <motion.span
            className="block overflow-hidden pb-[0.1em]"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, margin: "-80px" }}
          >
            <motion.h2
              variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em]"
            >
              {title}
            </motion.h2>
          </motion.span>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-2 text-sm sm:text-base text-muted-foreground max-w-xl"
          >
            {lede}
          </motion.p>
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, delay: 0.1 }}
      >
        {children}
      </motion.div>
    </section>
  );
}
