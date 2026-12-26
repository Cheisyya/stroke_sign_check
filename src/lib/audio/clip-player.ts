import { VOICE_CLIPS, type VoiceClipId } from "@/lib/chat/fixed-replies";

/** Batas tunggu bila browser tidak memberi tahu kapan suaranya selesai. */
const MAX_CLIP_MS = 20_000;

let current: HTMLAudioElement | null = null;

function speakWithBrowser(text: string, onDone: () => void) {
  if (!("speechSynthesis" in window)) return onDone();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "id-ID";
  utterance.onend = onDone;
  utterance.onerror = onDone;
  window.speechSynthesis.speak(utterance);
}

/**
 * Memutar rekaman kalimat tetap dan selesai saat suaranya berhenti. Bila
 * rekaman belum dibuat, kalimat yang sama dibacakan oleh suara bawaan browser.
 */
export function playClip(id: VoiceClipId) {
  stopClip();
  const audio = new Audio(`/audio/${id}.wav`);
  current = audio;

  return new Promise<void>((resolve) => {
    setTimeout(resolve, MAX_CLIP_MS);
    // Peristiwa pause juga muncul saat rekaman habis atau dihentikan.
    audio.onpause = () => resolve();
    audio.play().catch(() => {
      if (current === audio) speakWithBrowser(VOICE_CLIPS[id], resolve);
      else resolve();
    });
  });
}

export function stopClip() {
  current?.pause();
  current = null;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
