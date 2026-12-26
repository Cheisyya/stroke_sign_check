"use client";

import { useActionState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { decideProposalAction } from "@/app/portal/actions";
import { ActionMessage, INITIAL_ACTION_STATE } from "@/components/portal/action-message";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

/** Persetujuan wajib mengisi nama petugas dan kode verifikasi ulang. */
export function ProposalDecision({ proposalId }: { proposalId: string }) {
  const [state, formAction, pending] = useActionState(decideProposalAction, INITIAL_ACTION_STATE);

  return (
    <form action={formAction} className="space-y-4 rounded-panel bg-brand-soft p-6">
      <input type="hidden" name="proposalId" value={proposalId} />
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={`officer-${proposalId}`}>Nama petugas</Label>
          <Input id={`officer-${proposalId}`} name="officer" required minLength={3} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`code-${proposalId}`}>Kode verifikasi</Label>
          <Input id={`code-${proposalId}`} name="code" type="password" autoComplete="off" />
        </div>
      </div>
      <ActionMessage state={state} />
      <div className="flex gap-2">
        <Button type="submit" name="decision" value="approve" className="flex-1" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <Check />}
          Setujui
        </Button>
        <Button type="submit" name="decision" value="reject" variant="secondary" disabled={pending}>
          <X />
          Tolak
        </Button>
      </div>
    </form>
  );
}
