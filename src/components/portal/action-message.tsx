import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Notice } from "@/components/ui/notice";
import type { ActionState } from "@/app/portal/actions";

export const INITIAL_ACTION_STATE: ActionState = { error: null, success: null };

export function ActionMessage({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <Notice tone="caution">
        <AlertCircle />
        <p>{state.error}</p>
      </Notice>
    );
  }
  if (state.success) {
    return (
      <Notice tone="info">
        <CheckCircle2 />
        <p>{state.success}</p>
      </Notice>
    );
  }
  return null;
}
