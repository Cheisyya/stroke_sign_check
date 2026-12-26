"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const VISITED_KEY = "ssc:portal-visited";
const isPortalPath = (path: string) => path.startsWith("/portal");

/**
 * Tombol Kembali bisa menampilkan halaman dari cache browser tanpa melewati
 * proxy. Setelah portal dibuka, halaman seperti itu dimuat ulang supaya proxy
 * memeriksa sesi petugas lagi.
 */
export function PortalLock() {
  const pathname = usePathname();

  useEffect(() => {
    if (isPortalPath(pathname)) sessionStorage.setItem(VISITED_KEY, "true");
  }, [pathname]);

  useEffect(() => {
    const recheckSession = () => {
      if (isPortalPath(window.location.pathname) || !sessionStorage.getItem(VISITED_KEY)) return;
      sessionStorage.removeItem(VISITED_KEY);
      window.location.reload();
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) recheckSession();
    };

    window.addEventListener("popstate", recheckSession);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("popstate", recheckSession);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  return null;
}
