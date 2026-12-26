import { normalize } from "@/lib/chat/text";

/**
 * Saringan darurat berjalan di kode server sebelum AI dipanggil, supaya
 * pengguna dalam keadaan darurat tidak perlu menunggu jawaban AI.
 * Dianggap darurat bila ada gejala dan tanda bahwa gejala itu sedang terjadi.
 */
const SYMPTOM_PATTERNS = [
  /\bpelo\b/,
  /\bcadel\b/,
  /\bmencong\b/,
  /\bperot\b/,
  /\b(lemas|lemah|lumpuh|kebas|kesemutan|mati rasa|baal)\b.*\b(sebelah|separuh|satu sisi)\b/,
  /\b(sebelah|separuh)\b.*\b(badan|tubuh|wajah|muka|tangan|kaki)\b/,
  /\btidak bisa (bicara|ngomong|bergerak|jalan)\b/,
  /\bsusah (bicara|ngomong)\b/,
  /\b(pingsan|tidak sadar|tak sadarkan diri)\b/,
  /\bsakit kepala (hebat|parah|luar biasa)\b/,
  /\bpandangan\b.*\b(gelap|kabur|ganda)\b/,
];

const ONGOING_PATTERNS = [
  /\b(mendadak|tiba tiba|tiba-tiba|barusan|sekarang|sedang|baru saja|tadi)\b/,
  /\b(ayah|ibu|bapak|mama|papa|suami|istri|kakek|nenek|anak|adik|kakak|tetangga|teman|om|tante|saya|aku)\b/,
];

export function isEmergencyMessage(message: string) {
  const text = normalize(message);
  const hasSymptom = SYMPTOM_PATTERNS.some((pattern) => pattern.test(text));
  const isOngoing = ONGOING_PATTERNS.some((pattern) => pattern.test(text));
  return hasSymptom && isOngoing;
}
