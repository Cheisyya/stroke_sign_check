"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LockKeyhole, Phone } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { SECTIONS } from "@/components/layout/sections";
import { EASE_OUT_EXPO } from "@/components/motion/easing";
import { Button } from "@/components/ui/button";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";

/**
 * Di HP, daftar bagian dipindah ke MobileNav di bawah layar. Menu umum tidak
 * tampil di portal karena petugas harus keluar dulu untuk membuka halaman lain.
 */
export function SiteHeader() {
  const activeSection = useActiveSection();
  const pathname = usePathname();
  const isPortal = pathname === "/portal";

  return (
    <header className="sticky top-0 z-[1000] h-(--header-height) bg-white/70 backdrop-blur-xl">
      <div className="container-page flex h-full items-center justify-between gap-3 sm:gap-6">
        <Logo href={isPortal ? "/portal" : "/"} />

        {!isPortal && (
          <nav aria-label="Navigasi utama" className="hidden lg:block">
            {/* layoutRoot menjaga latar aktif tidak ikut meloncat saat halaman digulir. */}
            <motion.ul layoutRoot className="flex gap-1">
              {SECTIONS.map(({ id, label }) => {
                const active = id === activeSection;
                return (
                  <li key={id}>
                    <Link
                      href={`/#${id}`}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "relative flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors",
                        active ? "text-brand-strong" : "text-body hover:text-ink",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="header-active"
                          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                          className="absolute inset-0 rounded-full bg-brand-strong/10"
                        />
                      )}
                      <span className="relative">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </motion.ul>
          </nav>
        )}

        <div className="flex items-center gap-2">
          {!isPortal && pathname !== "/masuk" && (
            <Button asChild variant="secondary" size="sm" className="max-sm:size-10 max-sm:px-0">
              <Link href="/portal" aria-label="Portal petugas">
                <LockKeyhole />
                <span className="hidden sm:inline">Portal petugas</span>
              </Link>
            </Button>
          )}
          <a
            href="tel:119"
            className="flex h-10 items-center gap-2 rounded-full bg-danger px-4 text-sm font-semibold text-white transition active:scale-[0.98]"
          >
            <Phone className="size-4" />
            119
            <span className="hidden font-medium sm:inline">Darurat</span>
          </a>
        </div>
      </div>
    </header>
  );
}
