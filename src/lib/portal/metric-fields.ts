import type { RecordingMetrics } from "@/lib/portal/types";

/** Nama tiap angka hasil olahan video, dipakai di formulir dan tabel data. */
export const METRIC_FIELDS: { key: keyof RecordingMetrics; label: string }[] = [
  { key: "smm", label: "Kekompakan senyum" },
  { key: "dms", label: "Beda bentuk mulut" },
  { key: "ratio", label: "Rasio gerak mulut" },
  { key: "armDrift", label: "Turun lengan" },
  { key: "pataka", label: "Pa-ta-ka" },
  { key: "irregularity", label: "Jeda tidak rata (%)" },
];
