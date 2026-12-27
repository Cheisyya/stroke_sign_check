import { normalize } from "@/lib/chat/text";

/**
 * Saringan darurat berjalan di kode server sebelum AI dipanggil, supaya
 * pengguna dalam keadaan darurat tidak perlu menunggu jawaban AI.
 * Dianggap darurat bila ada gejala dan tanda bahwa gejala itu sedang terjadi.
 */
const NOT = "(tidak|tdk|tak|gak|ga|gk|nggak|ngga|enggak|engga)";
const WEAK = "(lemas|lemah|lumpuh|kebas|kesemutan|mati rasa|baal)";
const SIDE = "(sebelah|separuh|satu sisi|kiri|kanan)(nya)?";

const SYMPTOM_PATTERNS = [
  /\bpelo\b/,
  /\bcadel\b/,
  /\bmencong\b/,
  /\bperot\b/,
  /\b(mulut|bibir|wajah|muka|senyum)(nya|ku)?\b.*\b(miring|turun|tidak simetris)\b/,
  new RegExp(`\\b${WEAK}\\b.*\\b${SIDE}\\b`),
  new RegExp(`\\b${SIDE}\\b.*\\b${WEAK}\\b`),
  /\b(sebelah|separuh)\b.*\b(badan|tubuh|wajah|muka|tangan|kaki)\b/,
  new RegExp(`\\b${NOT} ?(bisa|bs) (bicara|ngomong|bergerak|gerak|digerakkan|digerakin|diangkat|jalan|berdiri)\\b`),
  /\b(susah|sulit) (bicara|ngomong|digerakkan|digerakin|diangkat)\b/,
  new RegExp(`\\b(bicara|ngomong|omongan|ucapan)(nya)?\\b.*\\b(${NOT} jelas|ngaco|kacau)\\b`),
  /\b(pingsan|tidak sadar|tak sadarkan diri)\b/,
  /\bsakit kepala (hebat|parah|luar biasa)\b/,
  /\b(pandangan|penglihatan)(nya|ku)?\b.*\b(gelap|kabur|buram|ganda)\b/,
];

const ONGOING_PATTERNS = [
  /\b(mendadak|tiba tiba|tiba-tiba|barusan|sekarang|sedang|baru saja|tadi)\b/,
  /\b(ayah|ibu|bapak|mama|papa|suami|istri|kakek|nenek|mbah|anak|adik|kakak|tetangga|teman|om|tante)(ku|nya)?\b/,
  /\b(saya|aku)\b/,
];

export function isEmergencyMessage(message: string) {
  const text = normalize(message);
  const hasSymptom = SYMPTOM_PATTERNS.some((pattern) => pattern.test(text));
  const isOngoing = ONGOING_PATTERNS.some((pattern) => pattern.test(text));
  return hasSymptom && isOngoing;
}
