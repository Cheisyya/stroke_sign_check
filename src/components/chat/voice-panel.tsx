"use client";

import { useEffect, useState } from "react";
import { AudioLines, Loader2, Mic, MicOff, Square } from "lucide-react";
import { ChatMessage } from "@/components/chat/chat-message";
import { EmergencyCard } from "@/components/layout/emergency-card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useVoiceSession, type VoiceStatus } from "@/hooks/use-voice-session";
import { cn } from "@/lib/utils";

function Countdown({ endsAt }: { endsAt: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const seconds = Math.max(0, Math.round((endsAt - now) / 1000));
  return (
    <span className="tabular-nums">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </span>
  );
}

const STATUS_TITLE: Record<VoiceStatus, string> = {
  idle: "Mulai bicara",
  connecting: "Menghubungkan…",
  greeting: "Asisten sedang menyapa",
  active: "Silakan bicara",
  error: "Mulai bicara",
};

type VoicePanelProps = { onUseText: () => void };

/** Mode suara Gemini Live. Transkrip dan sumber selalu ditampilkan di layar. */
export function VoicePanel({ onUseText }: VoicePanelProps) {
  const voice = useVoiceSession();
  const isActive = voice.status === "active";
  const isGreeting = voice.status === "greeting";
  const isRunning = isActive || isGreeting;

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-6 sm:px-6">
      {voice.emergency && <EmergencyCard />}

      <div className="flex flex-col items-center gap-5 py-10 text-center">
        <button
          type="button"
          onClick={isRunning ? voice.stop : voice.start}
          disabled={voice.status === "connecting"}
          aria-label={isRunning ? "Selesai bicara" : "Mulai bicara"}
          className={cn(
            "grid size-24 place-items-center rounded-full text-white transition-colors disabled:opacity-60",
            isRunning ? "animate-pulse bg-brand-strong ring-8 ring-lime" : "bg-brand-strong ring-8 ring-brand-soft",
          )}
        >
          {voice.status === "connecting" ? (
            <Loader2 className="size-9 animate-spin" />
          ) : isGreeting ? (
            <AudioLines className="size-9" />
          ) : isActive ? (
            <Square className="size-8" />
          ) : (
            <Mic className="size-9" />
          )}
        </button>
        <div>
          <p className="text-subtitle font-semibold text-ink">
            {voice.isSearching ? "Mencari materi…" : STATUS_TITLE[voice.status]}
          </p>
          <p className="mt-2 text-muted">
            {isActive && voice.endsAt ? (
              <>
                Sisa waktu percakapan <Countdown endsAt={voice.endsAt} />
              </>
            ) : (
              isGreeting ? "Setelah ini giliran Anda bertanya." : "Asisten akan menyapa lebih dulu. Paling lama 5 menit."
            )}
          </p>
        </div>
        {voice.liveText && (
          <p className="max-w-md text-lg leading-relaxed text-ink">
            “{voice.liveText}”
          </p>
        )}
      </div>

      {voice.error && (
        <Notice tone="caution">
          <MicOff />
          <div className="space-y-2">
            <p>{voice.error}</p>
            <Button size="sm" variant="secondary" onClick={onUseText}>
              Pindah ke mode teks
            </Button>
          </div>
        </Notice>
      )}

      {voice.entries.length > 0 && (
        <ul className="space-y-6 border-t border-line pt-6" aria-live="polite" aria-relevant="additions">
          {voice.entries.map((entry) => (
            <ChatMessage key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </div>
  );
}
