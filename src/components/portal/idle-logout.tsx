"use client";

import { useEffect } from "react";
import { signOutAction } from "@/app/portal/actions";
import { SESSION_IDLE_MS } from "@/lib/portal/session-token";

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "scroll"] as const;

/** Keluar otomatis bila tidak ada aktivitas selama 15 menit. */
export function IdleLogout() {
  useEffect(() => {
    let timer = setTimeout(() => void signOutAction(), SESSION_IDLE_MS);
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void signOutAction(), SESSION_IDLE_MS);
    };

    ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, reset, { passive: true }));
    return () => {
      clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, reset));
    };
  }, []);

  return null;
}
