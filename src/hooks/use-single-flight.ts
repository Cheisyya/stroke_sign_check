import { useCallback, useRef } from "react";

/**
 * Menjalankan satu deteksi pada satu waktu. Frame baru dilewati selama worker
 * masih memproses frame sebelumnya, jadi antrean tidak menumpuk.
 */
export function useSingleFlight() {
  const inFlightRef = useRef<Promise<unknown> | null>(null);

  const run = useCallback((task: () => Promise<unknown>) => {
    if (inFlightRef.current) return;
    const promise = task()
      .catch(() => undefined)
      .finally(() => {
        if (inFlightRef.current === promise) inFlightRef.current = null;
      });
    inFlightRef.current = promise;
  }, []);

  /** Menunggu deteksi terakhir selesai, misalnya sebelum rumus dihitung. */
  const flush = useCallback(async () => {
    await inFlightRef.current;
  }, []);

  return { run, flush };
}
