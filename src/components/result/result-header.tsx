import Link from "next/link";
import { AlertTriangle, PhoneCall } from "lucide-react";
import { ChoiceGroup } from "@/components/check/choice-group";
import { Button } from "@/components/ui/button";
import { setFacilityMode } from "@/lib/geo/facility-mode-store";
import { NEW_ONSET_OPTIONS } from "@/lib/stroke/result-rules";
import type { NewOnsetAnswer } from "@/lib/stroke/types";

/** Bidang merah paling atas supaya tindakan darurat terbaca lebih dulu daripada rinciannya. */
export function DangerHeader() {
  return (
    <section className="grid animate-rise gap-7 rounded-panel bg-danger p-6 text-white sm:p-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
      <div>
        <h1 className="flex items-center gap-3 text-display text-white">
          <AlertTriangle className="size-[0.9em] shrink-0" />
          Ada tanda bahaya
        </h1>
        <p className="mt-3 max-w-xl text-lead">
          Bawa pasien ke IGD sekarang. Jangan beri makan, minum, atau obat apa pun.
        </p>
      </div>
      <aside aria-label="Info darurat 119" className="lg:justify-self-end">
        <p className="flex items-center gap-3 text-5xl leading-none font-semibold sm:text-7xl">
          <PhoneCall className="size-[0.6em]" />
          119
        </p>
        <p className="mt-2.5">Telepon dari HP Anda. Gratis, 24 jam.</p>
      </aside>
    </section>
  );
}

export function SignList({ signs }: { signs: string[] }) {
  return (
    <section>
      <h2 className="text-title">Sampaikan ke petugas</h2>
      <ul className="mt-4 space-y-3">
        {signs.map((sign) => (
          <li key={sign} className="flex items-start gap-3 text-lead text-ink">
            <AlertTriangle className="mt-1 size-4 shrink-0 text-danger" />
            {sign}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ConfirmSpeechHeader({ onAnswer }: { onAnswer: (answer: NewOnsetAnswer) => void }) {
  return (
    <section>
      <h1 className="text-title">Cara bicara perlu dipastikan</h1>
      <p className="mt-3 max-w-2xl text-lead">
        Suara pasien terdengar kurang jelas, tetapi ini bisa juga karena usia, lelah, gigi palsu, atau mikrofon.
      </p>
      <div className="mt-6">
        <ChoiceGroup
          name="confirm-onset"
          legend="Apakah bicara pelo ini baru muncul?"
          options={NEW_ONSET_OPTIONS}
          value={null}
          onChange={onAnswer}
          columns={3}
        />
      </div>
    </section>
  );
}

export function NoSignHeader() {
  return (
    <section>
      <h1 className="text-title">Tidak ada tanda yang terdeteksi</h1>
      <p className="mt-3 max-w-2xl text-lead">
        Namun stroke <strong className="font-semibold text-ink">belum bisa disingkirkan</strong>. Tetap ke IGD bila ada
        keluhan yang muncul tiba-tiba atau kondisi berubah.
      </p>
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <Button asChild>
          <Link href="/#edukasi">Pelajari tanda stroke</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/#faskes" onClick={() => setFacilityMode("rutin")}>
            Cari puskesmas
          </Link>
        </Button>
      </div>
    </section>
  );
}
