"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { SECTIONS } from "@/components/layout/sections";
import { EASE_OUT_EXPO } from "@/components/motion/easing";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";

/** Navigasi bawah seperti aplikasi, hanya untuk layar HP dan tablet. */
export function MobileNav() {
  const activeSection = useActiveSection();

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-[1000] border-t border-line bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <motion.ul layoutRoot className="mx-auto grid max-w-lg grid-cols-4">
        {SECTIONS.map(({ id, label, icon: Icon }) => {
          const active = id === activeSection;
          return (
            <li key={id}>
              <Link
                href={`/#${id}`}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-brand-strong" : "text-muted",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-active"
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    className="absolute top-2 h-7 w-14 rounded-full bg-brand-strong/10"
                  />
                )}
                <Icon className="relative size-5" />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </motion.ul>
    </nav>
  );
}
