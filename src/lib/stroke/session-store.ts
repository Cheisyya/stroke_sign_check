import type { CheckSession } from "@/lib/stroke/types";

/**
 * Hasil pemeriksaan hanya disimpan di sessionStorage, jadi otomatis hilang
 * saat tab ditutup dan tidak pernah dikirim ke server.
 */
const STORAGE_KEY = "ssc:check-session";
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeCheckSession(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Mengembalikan teks mentah supaya aman dipakai sebagai snapshot useSyncExternalStore. */
export function readCheckSessionRaw() {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function parseCheckSession(raw: string | null): CheckSession | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CheckSession;
  } catch {
    return null;
  }
}

export function saveCheckSession(session: CheckSession) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    notify();
  } catch {
    // Mode privat bisa menolak penyimpanan; halaman hasil akan meminta cek ulang.
  }
}

export function clearCheckSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
    notify();
  } catch {
    // Tidak ada yang perlu dibersihkan.
  }
}
