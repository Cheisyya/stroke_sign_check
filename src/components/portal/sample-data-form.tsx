"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, FlaskConical, Loader2 } from "lucide-react";
import { addSampleDataAction } from "@/app/portal/actions";
import { ActionMessage, INITIAL_ACTION_STATE } from "@/components/portal/action-message";
import { portalHref } from "@/components/portal/portal-tabs";
import { Button } from "@/components/ui/button";

/** Versi lomba: menambah 25 + 25 data contoh berlabel jelas untuk menguji alur kalibrasi. */
export function SampleDataForm() {
  const [state, formAction, pending] = useActionState(addSampleDataAction, INITIAL_ACTION_STATE);

  return (
    <form action={formAction} className="space-y-4 rounded-panel bg-brand-soft p-6">
      <div>
        <h2 className="text-subtitle">Belum punya video?</h2>
        <p className="mt-2 leading-relaxed">
          Coba alurnya dengan 25 + 25 data contoh. Ini versi lomba, bukan data pasien.
        </p>
      </div>
      <ActionMessage state={state} />
      {state.success ? (
        <Button asChild>
          <Link href={portalHref("ringkasan")}>
            Lihat hasilnya
            <ArrowRight />
          </Link>
        </Button>
      ) : (
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <FlaskConical />}
          Pakai data contoh
        </Button>
      )}
    </form>
  );
}
