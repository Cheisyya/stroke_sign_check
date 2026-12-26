import "server-only";
import { getPortalStore } from "@/lib/portal/store";
import { DEFAULT_THRESHOLDS, type Thresholds } from "@/lib/stroke/thresholds";

/** Batas yang sedang berlaku: hasil persetujuan RSPON terakhir, atau batas awal PRD. */
export async function getActiveThresholds(): Promise<Thresholds> {
  try {
    const active = await getPortalStore().getActiveThresholds();
    return active?.thresholds ?? DEFAULT_THRESHOLDS;
  } catch {
    return DEFAULT_THRESHOLDS;
  }
}
