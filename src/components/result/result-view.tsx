"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { FacilityFinder } from "@/components/facilities/facility-finder";
import { Disclaimer } from "@/components/layout/disclaimer";
import { EmergencyCard } from "@/components/layout/emergency-card";
import { CheckDetails } from "@/components/result/check-details";
import { ElapsedTime } from "@/components/result/elapsed-time";
import { ConfirmSpeechHeader, DangerHeader, NoSignHeader, SignList } from "@/components/result/result-header";
import { Button } from "@/components/ui/button";
import { evaluateSession } from "@/lib/stroke/result-rules";
import {
  clearCheckSession,
  parseCheckSession,
  readCheckSessionRaw,
  saveCheckSession,
  subscribeCheckSession,
} from "@/lib/stroke/session-store";
import type { CheckSession, NewOnsetAnswer } from "@/lib/stroke/types";
import { cn } from "@/lib/utils";

const PANEL_CLASS = "surface p-5 sm:p-10";

function EmptyState() {
  return (
    <div className="flex flex-1 soft-gradient">
      <div className="container-page my-auto py-20">
        <h1 className="text-title">Belum ada hasil</h1>
        <p className="mt-3 max-w-md text-lead">Hasil cek hanya disimpan sementara dan hilang saat tab ditutup.</p>
        <Button asChild className="mt-6">
          <Link href="/cek">Mulai cek</Link>
        </Button>
      </div>
    </div>
  );
}

export function ResultView() {
  const router = useRouter();
  const raw = useSyncExternalStore(subscribeCheckSession, readCheckSessionRaw, () => null);
  const session = useMemo(() => parseCheckSession(raw), [raw]);
  const evaluation = useMemo(() => (session ? evaluateSession(session) : null), [session]);

  if (!session || !evaluation) return <EmptyState />;

  const handleConfirm = (answer: NewOnsetAnswer) => {
    const updated: CheckSession = { ...session, speech: { ...session.speech, isNewOnset: answer } };
    saveCheckSession(updated);
  };

  const handleRestart = () => {
    clearCheckSession();
    router.push("/cek");
  };

  const isDanger = evaluation.outcome === "danger";

  // Satu elemen pembungkus, bukan fragment: setelah pindah halaman Next.js menggulir ke elemen pertama halaman.
  return (
    <div className="flex-1 soft-gradient">
      <div className="container-page space-y-5 py-5 sm:space-y-6 sm:py-10">
        {isDanger ? (
          <>
            <DangerHeader />
            <div className={cn(PANEL_CLASS, "grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14")}>
              <SignList signs={evaluation.signs} />
              <ElapsedTime lastKnownWell={session.lastKnownWell} />
            </div>
            <h2 className="pt-4 text-title sm:pt-8">IGD terdekat</h2>
            <FacilityFinder emergencyOnly />
          </>
        ) : (
          <>
            <EmergencyCard />
            <div className={PANEL_CLASS}>
              {evaluation.outcome === "confirm_speech" ? (
                <ConfirmSpeechHeader onAnswer={handleConfirm} />
              ) : (
                <NoSignHeader />
              )}
            </div>
          </>
        )}

        <div className={PANEL_CLASS}>
          <CheckDetails session={session} cameraNotes={evaluation.cameraNotes} />
        </div>

        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <Disclaimer />
          <Button variant="secondary" onClick={handleRestart}>
            <RotateCcw />
            Cek ulang
          </Button>
        </div>
      </div>
    </div>
  );
}
