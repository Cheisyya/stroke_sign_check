import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { portalHref } from "@/components/portal/portal-tabs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BATCH_SIZE } from "@/lib/portal/calibration";

type BatchProgressProps = { pending: { stroke: number; nonStroke: number } };

/** Sisa data yang dibutuhkan sebelum batas baru dihitung otomatis. */
export function BatchProgress({ pending }: BatchProgressProps) {
  const groups = [
    { label: "Pasien stroke", count: Math.min(pending.stroke, BATCH_SIZE) },
    { label: "Orang tanpa stroke", count: Math.min(pending.nonStroke, BATCH_SIZE) },
  ];

  return (
    <section className="grid gap-8 rounded-panel deep-gradient p-6 text-white sm:p-9 lg:grid-cols-2 lg:gap-16">
      <div className="flex flex-col items-start gap-6">
        <div>
          <h2 className="text-title text-white">Kumpulkan data untuk batas baru</h2>
          <p className="mt-3 max-w-md leading-relaxed">
            Batas dihitung otomatis setelah tiap kelompok mencapai {BATCH_SIZE} data baru.
          </p>
        </div>
        <Button asChild className="bg-white text-ink hover:bg-brand-soft">
          <Link href={portalHref("tambah")}>
            Tambah data
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <dl className="space-y-7 self-center">
        {groups.map(({ label, count }) => (
          <div key={label}>
            <div className="flex items-baseline justify-between">
              <dt>{label}</dt>
              <dd className="text-subtitle font-semibold tabular-nums">
                {count}/{BATCH_SIZE}
              </dd>
            </div>
            <Progress value={(count / BATCH_SIZE) * 100} className="mt-3 bg-white/20" />
          </div>
        ))}
      </dl>
    </section>
  );
}
