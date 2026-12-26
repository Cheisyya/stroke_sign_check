"use client";

import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/easing";

type StepShellProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

/** Kerangka tiap langkah pemeriksaan; muncul dengan transisi saat langkah berganti. */
export function StepShell({ title, description, children, footer }: StepShellProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      className="surface p-5 shadow-xl shadow-brand-strong/10 sm:p-10"
    >
      <h1 className="text-title">{title}</h1>
      {description && <p className="mt-2.5 max-w-2xl text-lead">{description}</p>}
      <div className="py-6 sm:py-9">{children}</div>
      <footer className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {footer}
      </footer>
    </motion.section>
  );
}
