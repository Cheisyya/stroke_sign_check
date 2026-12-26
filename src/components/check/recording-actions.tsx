import { ArrowRight, RotateCcw, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

type RecordingActionsProps = {
  hasResult: boolean;
  isBusy: boolean;
  isReady: boolean;
  continueLabel: string;
  onSkip: () => void;
  onRecord: () => void;
  onContinue: () => void;
};

/** Tombol bawah untuk langkah yang direkam kamera: lewati, rekam, ulangi, lanjut. */
export function RecordingActions({
  hasResult,
  isBusy,
  isReady,
  continueLabel,
  onSkip,
  onRecord,
  onContinue,
}: RecordingActionsProps) {
  return (
    <>
      <Button variant="ghost" onClick={onSkip} disabled={isBusy}>
        Lewati
      </Button>
      {hasResult ? (
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button variant="secondary" onClick={onRecord}>
            <RotateCcw />
            Ulangi
          </Button>
          <Button onClick={onContinue}>
            {continueLabel}
            <ArrowRight />
          </Button>
        </div>
      ) : (
        <Button onClick={onRecord} disabled={!isReady || isBusy}>
          <Video />
          Mulai rekam
        </Button>
      )}
    </>
  );
}
