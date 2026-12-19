"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Fades/slides children in as they enter the viewport (disabled under reduced motion via MotionConfig). */
export function Reveal({ children, delay = 0, className, y = 18, rotate = 0 }: { children: ReactNode; delay?: number; className?: string; y?: number; rotate?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, rotate: rotate * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
