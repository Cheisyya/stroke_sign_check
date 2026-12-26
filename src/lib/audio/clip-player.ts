import type { VoiceClipId } from "@/lib/chat/fixed-replies";

/** Batas tunggu bila browser tidak memberi tahu kapan suaranya selesai. */
const MAX_CLIP_MS = 20_000;

let current: HTMLAudioElement | null = null;

/** Memutar rekaman kalimat tetap dan selesai saat suaranya berhenti atau gagal diputar. */
export function playClip(id: VoiceClipId) {
  stopClip();
  const audio = new Audio(`/audio/${id}.wav`);
  current = audio;

  return new Promise<void>((resolve) => {
    const finish = () => {
      if (current === audio) current = null;
      resolve();
    };
    setTimeout(finish, MAX_CLIP_MS);
    // Peristiwa pause juga muncul saat rekaman habis atau dihentikan.
    audio.onpause = finish;
    audio.play().catch(finish);
  });
}

export function stopClip() {
  current?.pause();
  current = null;
}

export function isClipPlaying() {
  return current !== null;
}
