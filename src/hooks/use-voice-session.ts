import { useCallback, useEffect, useRef, useState } from "react";
import { GoogleGenAI, type FunctionCall, type LiveServerMessage, type Session } from "@google/genai";
import type { ChatEntry } from "@/components/chat/chat-message";
import { isClipPlaying, playClip, stopClip } from "@/lib/audio/clip-player";
import { startMicrophoneStream } from "@/lib/audio/microphone-stream";
import { floatToPcm16Base64, pcm16Base64ToFloat } from "@/lib/audio/pcm";
import { PcmPlayer } from "@/lib/audio/pcm-player";
import { isEmergencyMessage } from "@/lib/chat/emergency-filter";
import { clipForReply, FIXED_REPLIES, SEARCHING_CLIPS } from "@/lib/chat/fixed-replies";
import type { ChatReply, ChatSource } from "@/lib/chat/types";
import { LIVE_CONFIG, LIVE_MODEL, SEARCH_TOOL_NAME, VOICE_SESSION_LIMIT_MS } from "@/lib/chat/voice-config";

export type VoiceStatus = "idle" | "connecting" | "greeting" | "active" | "error";

type MateriResponse =
  | { passed: true; materials: string; sources: ChatSource[] }
  | { passed: false; reply: ChatReply };

/** Keadaan satu giliran tanya-jawab. */
interface Turn {
  userText: string;
  userCommitted: boolean;
  answerId: string;
  answerText: string;
  searched: boolean;
  /** true setelah materi lolos saringan; hanya saat itu suara Gemini boleh diputar. */
  approved: boolean;
  spokeWithoutSearch: boolean;
  sources: ChatSource[];
}

const newTurn = (): Turn => ({
  userText: "",
  userCommitted: false,
  answerId: "",
  answerText: "",
  searched: false,
  approved: false,
  spokeWithoutSearch: false,
  sources: [],
});

const HISTORY_TURNS = 6;

export function useVoiceSession() {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [liveText, setLiveText] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [endsAt, setEndsAt] = useState<number | null>(null);

  const sessionRef = useRef<Session | null>(null);
  const playerRef = useRef<PcmPlayer | null>(null);
  const stopMicRef = useRef<(() => void) | null>(null);
  /** Suara pengguna baru dikirim setelah sapaan selesai. */
  const listeningRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const turnRef = useRef<Turn>(newTurn());
  const entriesRef = useRef<ChatEntry[]>([]);
  const searchRef = useRef<AbortController | null>(null);
  const searchCountRef = useRef(0);

  /** Menambah pesan, atau memperbarui pesan ber-id sama saat jawabannya masih berjalan. */
  const saveEntry = useCallback((entry: ChatEntry) => {
    entriesRef.current = [...entriesRef.current.filter(({ id }) => id !== entry.id), entry];
    setEntries(entriesRef.current);
  }, []);

  const addEntry = useCallback(
    (entry: Omit<ChatEntry, "id">) => saveEntry({ ...entry, id: crypto.randomUUID() }),
    [saveEntry],
  );

  const cancelSearch = useCallback(() => {
    searchRef.current?.abort();
    searchRef.current = null;
    stopClip();
    setIsSearching(false);
  }, []);

  /** Ucapan pengguna dicatat lebih dulu supaya urutan transkrip tetap benar. */
  const commitUserText = useCallback(() => {
    const turn = turnRef.current;
    if (turn.userCommitted || !turn.userText.trim()) return;
    turn.userCommitted = true;
    addEntry({ role: "user", text: turn.userText.trim() });
    setLiveText("");
  }, [addEntry]);

  const stop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    listeningRef.current = false;
    cancelSearch();
    stopMicRef.current?.();
    stopMicRef.current = null;
    sessionRef.current?.close();
    sessionRef.current = null;
    playerRef.current?.close();
    playerRef.current = null;
    stopClip();
    setEndsAt(null);
    setLiveText("");
    setStatus((current) => (current === "error" ? current : "idle"));
  }, [cancelSearch]);

  useEffect(() => stop, [stop]);

  const handleSearch = useCallback(
    async (call: FunctionCall) => {
      const turn = turnRef.current;
      const search = new AbortController();
      searchRef.current = search;
      turn.searched = true;
      setIsSearching(true);
      commitUserText();
      const searchingClip = playClip(SEARCHING_CLIPS[searchCountRef.current++ % SEARCHING_CLIPS.length]);

      const question = String(call.args?.pertanyaan ?? "") || turn.userText;
      const history = entriesRef.current
        .slice(-HISTORY_TURNS)
        .map(({ role, text }) => ({ role, text }));

      let result: MateriResponse;
      try {
        const response = await fetch("/api/materi", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: question || "stroke", history }),
          signal: search.signal,
        });
        result = await response.json();
        if (!response.ok) throw new Error();
      } catch {
        if (search.signal.aborted) return;
        result = { passed: false, reply: { kind: "fixed", text: FIXED_REPLIES.noSource, sources: [] } };
      }
      // Jawaban menunggu kalimat "saya cek dulu" selesai supaya suaranya tidak bertumpuk, kecuali darurat.
      if (result.passed || result.reply.kind !== "emergency") await searchingClip;
      if (search.signal.aborted) return;
      setIsSearching(false);

      if (result.passed) {
        turn.approved = true;
        turn.answerId = crypto.randomUUID();
        turn.sources = result.sources;
        sessionRef.current?.sendToolResponse({
          functionResponses: [{ id: call.id, name: call.name, response: { status: "ok", materi: result.materials } }],
        });
        return;
      }

      // Tidak lolos saringan: putar kalimat tetap dan abaikan suara Gemini di giliran ini.
      turn.approved = false;
      if (result.reply.kind === "emergency") setEmergency(true);
      void playClip(clipForReply(result.reply.text));
      addEntry({ role: "assistant", kind: result.reply.kind, text: result.reply.text });
      sessionRef.current?.sendToolResponse({
        functionResponses: [{ id: call.id, name: call.name, response: { status: "ditolak" } }],
      });
    },
    [addEntry, commitUserText],
  );

  const handleMessage = useCallback(
    (message: LiveServerMessage) => {
      const turn = turnRef.current;
      const content = message.serverContent;

      for (const call of message.toolCall?.functionCalls ?? []) {
        if (call.name === SEARCH_TOOL_NAME) void handleSearch(call);
      }

      // Pengguna bicara lagi sebelum pencarian selesai, jadi hasilnya tidak dibutuhkan.
      if (message.toolCallCancellation) cancelSearch();

      if (content?.inputTranscription?.text) {
        turn.userText += content.inputTranscription.text;
        setLiveText(turn.userText);
        // Kata darurat dicari di transkrip langsung supaya kartu 119 segera muncul.
        if (isEmergencyMessage(turn.userText)) setEmergency(true);
      }

      if (content?.outputTranscription?.text && turn.approved) {
        turn.answerText += content.outputTranscription.text;
        const text = turn.answerText.trim();
        if (text) saveEntry({ id: turn.answerId, role: "assistant", kind: "answer", text, sources: turn.sources });
      }

      for (const part of content?.modelTurn?.parts ?? []) {
        const audio = part.inlineData?.data;
        if (!audio) continue;
        if (turn.approved) {
          playerRef.current?.enqueue(pcm16Base64ToFloat(audio));
        } else if (!turn.searched) {
          // Penjaga: Gemini menjawab tanpa mencari materi, suaranya dibuang.
          turn.spokeWithoutSearch = true;
        }
      }

      if (content?.interrupted) playerRef.current?.stop();

      if (content?.turnComplete) {
        commitUserText();
        if (turn.spokeWithoutSearch && !turn.searched) {
          void playClip("notHeard");
          addEntry({ role: "assistant", kind: "fixed", text: FIXED_REPLIES.notHeard });
        }
        turnRef.current = newTurn();
        setLiveText("");
      }
    },
    [addEntry, cancelSearch, commitUserText, handleSearch, saveEntry],
  );

  const start = useCallback(async () => {
    setError(null);
    setStatus("connecting");

    try {
      const response = await fetch("/api/token", { method: "POST" });
      const data = (await response.json()) as { token?: string; error?: string };
      if (!response.ok || !data.token) throw new Error(data.error ?? "Mode suara sedang tidak tersedia.");

      const ai = new GoogleGenAI({ apiKey: data.token, httpOptions: { apiVersion: "v1alpha" } });
      playerRef.current = new PcmPlayer();
      turnRef.current = newTurn();

      const session = await ai.live.connect({
        model: LIVE_MODEL,
        config: LIVE_CONFIG,
        callbacks: {
          onmessage: handleMessage,
          onerror: () => {
            setError("Koneksi suara terputus. Gunakan mode teks atau coba lagi.");
            setStatus("error");
            stop();
          },
          onclose: () => stop(),
        },
      });
      sessionRef.current = session;

      stopMicRef.current = await startMicrophoneStream((samples) => {
        // Rekaman kalimat tetap tidak boleh ikut terdengar sebagai ucapan pengguna.
        if (!listeningRef.current || isClipPlaying()) return;
        sessionRef.current?.sendRealtimeInput({
          audio: { data: floatToPcm16Base64(samples), mimeType: "audio/pcm;rate=16000" },
        });
      });

      setStatus("greeting");
      addEntry({ role: "assistant", kind: "fixed", text: FIXED_REPLIES.greeting });
      await playClip("greeting");
      // Percakapan bisa saja dihentikan saat sapaan masih diputar.
      if (sessionRef.current !== session) return;

      listeningRef.current = true;
      setEndsAt(Date.now() + VOICE_SESSION_LIMIT_MS);
      timerRef.current = setTimeout(stop, VOICE_SESSION_LIMIT_MS);
      setStatus("active");
    } catch (cause) {
      stop();
      setError(cause instanceof Error ? cause.message : "Mode suara sedang tidak tersedia.");
      setStatus("error");
    }
  }, [addEntry, handleMessage, stop]);

  return { status, error, entries, liveText, isSearching, emergency, endsAt, start, stop };
}
