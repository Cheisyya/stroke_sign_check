"use client";

import { useState } from "react";
import { Keyboard, Mic } from "lucide-react";
import { ChatConsent } from "@/components/chat/chat-consent";
import { TextChat } from "@/components/chat/text-chat";
import { VoicePanel } from "@/components/chat/voice-panel";
import { SegmentedControl } from "@/components/ui/segmented-control";

type ChatMode = "teks" | "suara";

const MODES = [
  { value: "teks", label: "Ketik", icon: Keyboard },
  { value: "suara", label: "Bicara", icon: Mic },
] as const;

/** Kedua mode memakai saringan dan materi yang sama di server. */
export function ChatPanel() {
  const [accepted, setAccepted] = useState(false);
  const [mode, setMode] = useState<ChatMode>("teks");

  if (!accepted) return <ChatConsent onAccept={() => setAccepted(true)} />;

  return (
    <>
      <SegmentedControl
        label="Mode bertanya"
        segments={MODES}
        value={mode}
        onChange={setMode}
        className="m-3 sm:m-4"
      />
      {mode === "teks" ? <TextChat /> : <VoicePanel onUseText={() => setMode("teks")} />}
    </>
  );
}
