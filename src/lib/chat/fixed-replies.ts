/**
 * Kalimat jawaban tetap. Ditulis tim dan dikirim langsung oleh server,
 * bukan dibuat AI.
 */
export const FIXED_REPLIES = {
  greeting:
    "Halo, saya asisten AI Tanya Stroke. Apa yang ingin Anda ketahui tentang stroke? Jika ada gejala yang muncul mendadak, langsung hubungi 119 ya.",
  offTopic:
    "Maaf, saya hanya dapat membantu pertanyaan seputar stroke, seperti tanda, faktor risiko, pencegahan, dan pertolongan pertamanya. Ada hal tentang stroke yang ingin Anda ketahui?",
  noSource:
    "Maaf, saya belum memiliki sumber tepercaya untuk menjawab pertanyaan ini. Silakan tanyakan kepada dokter atau tenaga kesehatan.",
  diagnosis:
    "Maaf, saya tidak dapat menilai kondisi atau menentukan obat Anda. Silakan berkonsultasi dengan dokter. Jika keluhannya muncul mendadak, segera ke IGD atau hubungi 119.",
  emergency:
    "Keluhan ini bisa menjadi tanda stroke. Segera hubungi 119 atau pergi ke IGD terdekat, dan catat kapan terakhir kali kondisinya normal.",
  fallbackIntro:
    "Layanan AI sedang tidak tersedia. Berikut materi yang paling sesuai dengan pertanyaan Anda:",
  notHeard: "Maaf, saya belum menangkap pertanyaannya. Boleh diulangi?",
} as const;

/**
 * Rekaman kalimat tetap untuk mode suara, dibuat sekali sebelum rilis lewat
 * `npm run data:voice` dan disimpan di public/audio/<id>.wav.
 */
export const VOICE_CLIPS = {
  greeting: FIXED_REPLIES.greeting,
  offTopic: FIXED_REPLIES.offTopic,
  noSource: FIXED_REPLIES.noSource,
  diagnosis: FIXED_REPLIES.diagnosis,
  emergency: FIXED_REPLIES.emergency,
  notHeard: FIXED_REPLIES.notHeard,
  filler1: "Oke, saya cek dulu sebentar ya.",
  filler2: "Baik, saya carikan sumbernya dulu.",
  filler3: "Sebentar, saya lihat materinya dulu ya.",
} as const;

export type VoiceClipId = keyof typeof VOICE_CLIPS;

export const FILLER_CLIPS: VoiceClipId[] = ["filler1", "filler2", "filler3"];

/** Mencocokkan jawaban tetap dari server dengan rekamannya. */
export function clipForReply(text: string): VoiceClipId {
  const match = (Object.keys(VOICE_CLIPS) as VoiceClipId[]).find((id) => VOICE_CLIPS[id] === text);
  return match ?? "noSource";
}
