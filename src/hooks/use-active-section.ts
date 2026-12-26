"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SECTIONS, type SectionId } from "@/components/layout/sections";

/** Bagian dianggap aktif saat melewati garis tengah layar. */
const MIDDLE_LINE = "-50% 0px -50% 0px";

/** Bagian halaman utama yang sedang dibaca, atau null di luar bagian mana pun. */
export function useActiveSection(): SectionId | null {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [visible, setVisible] = useState<SectionId | null>(null);

  useEffect(() => {
    if (!isHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          setVisible((current) => (entry.isIntersecting ? id : current === id ? null : current));
        }
      },
      { rootMargin: MIDDLE_LINE },
    );
    for (const { id } of SECTIONS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [isHome]);

  if (isHome) return visible;
  return pathname === "/cek" || pathname === "/hasil" ? "cek" : null;
}
