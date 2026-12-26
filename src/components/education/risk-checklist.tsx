"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RISK_FACTORS } from "@/content/education";
import { setFacilityMode } from "@/lib/geo/facility-mode-store";
import { cn } from "@/lib/utils";

/** Daftar pilihan tanpa skor atau persentase; hasilnya berupa saran cek kesehatan. */
export function RiskChecklist() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const toggle = (factor: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(factor)) next.add(factor);
      return next;
    });

  return (
    <>
      <ul className="flex flex-wrap gap-2 sm:gap-2.5">
        {RISK_FACTORS.map((factor) => {
          const active = selected.has(factor);
          return (
            <li key={factor}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => toggle(factor)}
                className={cn(
                  "min-h-11 rounded-full border px-4 py-2 text-left text-sm font-medium transition active:scale-[0.97] sm:text-[15px]",
                  active
                    ? "border-brand-strong bg-brand-strong text-white"
                    : "border-line bg-white text-body hover:border-brand",
                )}
              >
                {factor}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-7 max-w-lg leading-relaxed" aria-live="polite">
        {selected.size === 0
          ? "Ini bukan hitungan risiko, hanya saran untuk langkah berikutnya."
          : `Anda memilih ${selected.size} faktor risiko. Cek tekanan darah, gula darah, dan kolesterol di puskesmas.`}
      </p>
      <Button asChild variant="secondary" className="mt-4">
        <Link href="/#faskes" onClick={() => setFacilityMode("rutin")}>
          Cari puskesmas terdekat
        </Link>
      </Button>
    </>
  );
}
