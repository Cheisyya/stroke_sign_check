"use client";

import { useActionState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { withdrawRecordingAction } from "@/app/portal/actions";
import { ActionMessage, INITIAL_ACTION_STATE } from "@/components/portal/action-message";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

/** Menghapus data pasien yang menarik izinnya. Kode diketik sendiri supaya tidak salah hapus. */
export function WithdrawForm() {
  const [state, formAction, pending] = useActionState(withdrawRecordingAction, INITIAL_ACTION_STATE);

  return (
    <section className="max-w-2xl">
      <h2 className="text-subtitle">Pasien menarik izin?</h2>
      <p className="mt-2 leading-relaxed">
        Ketik kode datanya untuk menghapus. Data tidak bisa dikembalikan. Batas yang sudah disetujui tidak ikut berubah.
      </p>
      <form action={formAction} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="withdraw-code">Kode data</Label>
            <Input id="withdraw-code" name="code" placeholder="RS-1A2B3C4D" autoComplete="off" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="withdraw-officer">Nama petugas</Label>
            <Input id="withdraw-officer" name="officer" required minLength={3} />
          </div>
        </div>
        <ActionMessage state={state} />
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
          Hapus data
        </Button>
      </form>
    </section>
  );
}
