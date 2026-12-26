"use client";

import { MotionConfig } from "motion/react";

/** Animasi otomatis dimatikan bila pengguna memilih "kurangi gerakan" di perangkatnya. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
