"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, SendHorizontal } from "lucide-react";
import { ChatMessage, type ChatEntry } from "@/components/chat/chat-message";
import { EmergencyCard } from "@/components/layout/emergency-card";
import { Button } from "@/components/ui/button";

const SUGGESTIONS = [
  "Apa saja tanda stroke?",
  "Apa pertolongan pertama untuk stroke?",
  "Bolehkah memberi minum saat serangan?",
  "Bagaimana cara mencegah stroke?",
];

const WELCOME: ChatEntry = {
  id: "welcome",
  role: "assistant",
  kind: "fixed",
  text: "Halo, apa yang ingin Anda ketahui tentang stroke?",
};

const HISTORY_LIMIT = 10;
const MAX_LENGTH = 1000;

export function TextChat() {
  const [entries, setEntries] = useState<ChatEntry[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const showEmergency = entries.some((entry) => entry.kind === "emergency");

  useEffect(() => {
    // Hanya area percakapan yang digulir, halaman di belakangnya tetap diam.
    const area = scrollRef.current;
    area?.scrollTo({ top: area.scrollHeight, behavior: "smooth" });
  }, [entries, pending]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || pending) return;

    const userEntry: ChatEntry = { id: crypto.randomUUID(), role: "user", text: question };
    const conversation = [...entries.filter((e) => e.id !== WELCOME.id), userEntry];
    setEntries((prev) => [...prev, userEntry]);
    setInput("");
    setPending(true);

    try {
      const response = await fetch("/api/tanya", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversation.slice(-HISTORY_LIMIT).map(({ role, text }) => ({ role, text })),
        }),
      });
      const data = await response.json();
      const reply: ChatEntry = response.ok
        ? { id: crypto.randomUUID(), role: "assistant", ...data }
        : { id: crypto.randomUUID(), role: "assistant", kind: "fixed", text: data.error ?? "Terjadi kesalahan." };
      setEntries((prev) => [...prev, reply]);
    } catch {
      setEntries((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", kind: "fixed", text: "Koneksi terputus. Silakan coba lagi." },
      ]);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-6">
        {showEmergency && <EmergencyCard className="mb-6" />}
        <ul className="space-y-5" aria-live="polite">
          {entries.map((entry) => (
            <ChatMessage key={entry.id} entry={entry} />
          ))}
          {pending && (
            <li className="flex items-center gap-2 text-muted">
              <Loader2 className="size-4 animate-spin" />
              Mencari jawaban…
            </li>
          )}
        </ul>

        {entries.length === 1 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  onClick={() => send(suggestion)}
                  className="min-h-11 rounded-full bg-brand-soft px-4 py-2 text-left text-sm font-medium text-brand-strong transition hover:bg-brand-strong hover:text-white"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-line p-3 sm:px-6 sm:py-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void send(input);
          }}
          className="flex items-end gap-2"
        >
          <label htmlFor="chat-input" className="sr-only">
            Tulis pertanyaan
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={input}
            maxLength={MAX_LENGTH}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send(input);
              }
            }}
            placeholder="Tulis pertanyaan…"
            className="max-h-32 min-h-12 min-w-0 flex-1 resize-none rounded-2xl border border-muted/50 bg-white px-4 py-3 text-base text-ink placeholder:text-muted focus:border-brand-strong focus:ring-1 focus:ring-brand-strong focus:outline-none"
          />
          <Button type="submit" size="icon" className="size-12" disabled={!input.trim() || pending} aria-label="Kirim">
            <SendHorizontal />
          </Button>
        </form>
        <p className="mt-2.5 text-[13px] leading-snug text-muted">
          Dijawab oleh AI dan bisa keliru. Bukan pengganti dokter.
        </p>
      </div>
    </>
  );
}
