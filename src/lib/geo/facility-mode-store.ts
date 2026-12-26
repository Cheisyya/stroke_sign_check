import { useSyncExternalStore } from "react";
import type { FacilityMode } from "@/lib/geo/facilities";

/**
 * Jenis faskes yang dipilih di halaman utama. Disimpan di luar komponen supaya
 * tombol di bagian Edukasi dan halaman hasil bisa langsung membuka daftar puskesmas.
 */
let currentMode: FacilityMode = "darurat";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setFacilityMode(mode: FacilityMode) {
  currentMode = mode;
  listeners.forEach((listener) => listener());
}

export function useFacilityMode() {
  return useSyncExternalStore(
    subscribe,
    () => currentMode,
    () => "darurat" as const,
  );
}
