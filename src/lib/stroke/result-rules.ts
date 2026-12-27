import type { CheckSession, FamilyQuestionKey, SentenceAnswer } from "@/lib/stroke/types";

type Outcome = "danger" | "confirm_speech" | "no_sign";

interface Evaluation {
  outcome: Outcome;
  signs: string[];
  cameraNotes: string[];
}

export const FAMILY_QUESTIONS: Record<FamilyQuestionKey, { question: string; sign: string }> = {
  face: {
    question: "Apakah wajahnya tampak mencong atau senyumnya tidak simetris?",
    sign: "Keluarga melihat wajah mencong",
  },
  speech: {
    question: "Apakah bicaranya pelo, kata-katanya tertukar, atau tidak bisa bicara?",
    sign: "Keluarga mendengar bicara tidak jelas",
  },
  numbness: {
    question: "Apakah separuh tubuh (lengan atau kaki) terasa kebas atau lemah?",
    sign: "Separuh tubuh kebas atau lemah",
  },
  vision: {
    question: "Apakah pandangan tiba-tiba kabur, ganda, atau gelap sebelah?",
    sign: "Pandangan kabur mendadak",
  },
  headache: {
    question: "Apakah muncul sakit kepala hebat yang belum pernah dirasakan sebelumnya?",
    sign: "Sakit kepala hebat mendadak",
  },
};

export const NEW_ONSET_OPTIONS = [
  { value: "ya", label: "Ya, baru" },
  { value: "tidak", label: "Sudah sejak lama" },
  { value: "tidak_yakin", label: "Tidak yakin" },
] as const;

/** Tanpa huruf R supaya cadel sejak kecil tidak ikut terdengar sebagai pelo. */
export const TEST_SENTENCE = "Ibu minum teh hangat pagi ini";

export const SENTENCE_LABELS: Record<SentenceAnswer, string> = {
  jelas: "Jelas",
  pelo: "Pelo",
  tertukar: "Kata tertukar",
  tidak_bisa: "Tidak bisa bicara",
};

/**
 * Aturan hasil memakai aturan tetap, bukan AI. Tanda yang dilihat keluarga
 * tidak pernah dibatalkan oleh kamera, dan hitungan suara tidak menentukan
 * hasil sendirian.
 */
export function evaluateSession(session: CheckSession): Evaluation {
  const signs: string[] = [];
  const cameraNotes: string[] = [];
  const { smile, arm, speech, family } = session;
  const confirmedNew = speech.isNewOnset === "ya" || speech.isNewOnset === "tidak_yakin";

  if (smile.status === "flagged") signs.push("Kamera melihat gerak senyum tidak seimbang");
  if (smile.status === "inconclusive") cameraNotes.push(`Cek senyum: ${smile.note}`);

  if (arm.status === "flagged") signs.push(arm.note ?? "Kamera melihat satu lengan turun lebih cepat");
  if (arm.status === "inconclusive") cameraNotes.push(`Cek lengan: ${arm.note}`);

  if (speech.pataka.status === "inconclusive") cameraNotes.push(`Cek bicara: ${speech.pataka.note}`);

  for (const [key, answer] of Object.entries(family) as [FamilyQuestionKey, boolean | null][]) {
    if (answer) signs.push(FAMILY_QUESTIONS[key].sign);
  }

  // Pelo atau cadel sejak lama bukan tanda stroke, jadi hanya yang baru muncul yang dihitung.
  if (speech.sentence && speech.sentence !== "jelas" && confirmedNew) {
    signs.push(`Saat mengulang kalimat: ${SENTENCE_LABELS[speech.sentence].toLowerCase()}`);
  }

  const speechDoubtful = speech.pataka.status === "flagged";
  if (speechDoubtful && confirmedNew) {
    signs.push("Hitungan suara meragukan dan pelo baru muncul");
  }

  if (signs.length > 0) return { outcome: "danger", signs, cameraNotes };
  if (speechDoubtful && speech.isNewOnset === null) {
    return { outcome: "confirm_speech", signs, cameraNotes };
  }
  return { outcome: "no_sign", signs, cameraNotes };
}
