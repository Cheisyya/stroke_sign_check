"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import type { LastKnownWell } from "@/lib/stroke/types";

const TREATMENT_WINDOW_HOURS = 4.5;
const timeFormat = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" });

function formatDuration(ms: number) {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const seconds = Math.max(0, Math.floor(ms / 1000) % 60);
  return hours > 0 ? `${hours} jam ${minutes} menit` : `${minutes} menit ${seconds} detik`;
}

/** Waktu berjalan sejak pasien terakhir terlihat normal, untuk disampaikan ke petugas IGD. */
export function ElapsedTime({ lastKnownWell }: { lastKnownWell: LastKnownWell }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (lastKnownWell.kind === "unknown") {
    return (
      <div>
        <p className="flex items-center gap-2 font-semibold text-ink">
          <Clock className="size-5 text-brand-strong" />
          Waktu mulai gejala tidak diketahui
        </p>
        <p className="mt-2 leading-relaxed">
          Sampaikan ke petugas IGD kapan terakhir kali pasien terlihat baik, misalnya sebelum tidur.
        </p>
      </div>
    );
  }

  const since = new Date(lastKnownWell.iso);
  const elapsed = now - since.getTime();
  const pastWindow = elapsed > TREATMENT_WINDOW_HOURS * 3_600_000;

  return (
    <div>
      <p className="flex items-center gap-2 font-semibold text-ink">
        <Clock className="size-5 text-brand-strong" />
        Sejak terakhir terlihat sehat
      </p>
      <p className="mt-3 text-title font-semibold tabular-nums text-ink" aria-live="off">
        {formatDuration(elapsed)}
      </p>
      <p className="mt-1 text-sm text-muted">Terakhir sehat: {timeFormat.format(since)}</p>
      <p className="mt-3 leading-relaxed">
        {pastWindow
          ? "Sudah lebih dari 4,5 jam, tetapi tetap segera ke IGD. Dokter yang menentukan penanganannya."
          : "Pengobatan stroke dibatasi sekitar 4,5 jam sejak gejala muncul. Sampaikan waktu ini ke petugas IGD."}
      </p>
    </div>
  );
}
