import { useEffect, useState } from "react";
import { DEFAULT_THRESHOLDS, type Thresholds } from "@/lib/stroke/thresholds";

/**
 * Web umum hanya menerima batas yang sudah disetujui RSPON lewat /api/batas.
 * Bila gagal dimuat, batas awal dari PRD tetap dipakai.
 */
export function useActiveThresholds() {
  const [thresholds, setThresholds] = useState<Thresholds>(DEFAULT_THRESHOLDS);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/batas", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { thresholds?: Thresholds } | null) => {
        if (data?.thresholds) setThresholds(data.thresholds);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  return thresholds;
}
