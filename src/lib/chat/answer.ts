import "server-only";
import { isEmergencyMessage } from "@/lib/chat/emergency-filter";
import { FIXED_REPLIES } from "@/lib/chat/fixed-replies";
import { classifyTopic, generateAnswer, getGemini, type ChatTurn, type TopicLabel } from "@/lib/chat/gemini";
import { searchKnowledge, type RetrievedChunk } from "@/lib/chat/retrieval";
import { normalize } from "@/lib/chat/text";
import type { ChatReply, ChatSource } from "@/lib/chat/types";

/** Pertanyaan lanjutan dibaca bersama beberapa pesan sebelumnya supaya tidak salah ditolak. */
const CONTEXT_TURNS = 4;
const CITATION_PATTERN = /\[S(\d+)\]/g;
/** Gemini kadang menggabungkan sumber, misalnya [S1, S2]. */
const GROUPED_CITATION_PATTERN = /\[S\d+(?:\s*,\s*S\d+)+\]/g;

const DIAGNOSIS_HINTS = /\b(obat|dosis|resep dokter|minum apa|diagnosa|diagnosis|(apakah|berarti|artinya) (saya|aku) (kena|terkena|mengalami|mau|akan))\b/;
const STROKE_HINTS =
  /\b(stroke|strok|pelo|mencong|lumpuh|kebas|tia|otak|gejala|tanda|serangan|igd|119|hipertensi|tekanan darah|darah tinggi|gula darah|diabetes|kolesterol|rokok|merokok|olahraga|aktivitas fisik|garam|cerdik|mencegah|pencegahan|faktor risiko|pemulihan|rehabilitasi|jantung)\b/;

function toSource(match: RetrievedChunk, index: number): ChatSource {
  return {
    label: `S${index + 1}`,
    title: match.chunk.title,
    sourceTitle: match.chunk.sourceTitle,
    url: match.chunk.sourceUrl,
  };
}

function formatMaterials(matches: RetrievedChunk[]) {
  return matches.map((match, i) => `[S${i + 1}] ${match.chunk.title}\n${match.chunk.text}`).join("\n\n");
}

/** Label topik tanpa AI berdasarkan kata kunci, dipakai saat Gemini tidak tersedia. */
function guessTopic(text: string): TopicLabel {
  const normalized = normalize(text);
  if (DIAGNOSIS_HINTS.test(normalized)) return "diagnosis_obat";
  if (STROKE_HINTS.test(normalized)) return "stroke";
  return "di_luar_topik";
}

async function detectTopic(recent: ChatTurn[], searchQuery: string): Promise<TopicLabel> {
  if (!getGemini()) return guessTopic(searchQuery);
  return classifyTopic(recent).catch(() => guessTopic(searchQuery));
}

/**
 * Server memeriksa tanda sumber dan hanya memasang tautan dari data tim.
 * Jawaban tanpa sumber yang sah ditolak.
 */
function attachSources(answer: string, matches: RetrievedChunk[]): ChatReply | null {
  if (!answer || answer.includes("TIDAK_ADA_SUMBER")) return null;

  const cited = new Set<number>();
  const cleaned = answer
    .replace(GROUPED_CITATION_PATTERN, (group) => group.replace(/\s*,\s*/g, "]["))
    .replace(CITATION_PATTERN, (marker, number: string) => {
      const index = Number(number) - 1;
      if (index < 0 || index >= matches.length) return "";
      cited.add(index);
      return marker;
    })
    .replace(/https?:\/\/\S+/g, "")
    .trim();

  if (cited.size === 0) return null;

  const sources = [...cited].sort((a, b) => a - b).map((index) => toSource(matches[index], index));
  return { kind: "answer", text: cleaned, sources };
}

function fallbackReply(matches: RetrievedChunk[]): ChatReply {
  const best = matches[0];
  return {
    kind: "fallback",
    text: `${FIXED_REPLIES.fallbackIntro}\n\n${best.chunk.title}. ${best.chunk.text} [S1]`,
    sources: [toSource(best, 0)],
  };
}

const fixed = (text: string, kind: ChatReply["kind"] = "fixed"): ChatReply => ({ kind, text, sources: [] });

type ScreenResult =
  | { passed: false; reply: ChatReply }
  | { passed: true; recent: ChatTurn[]; matches: RetrievedChunk[] };

/**
 * Saringan darurat, saringan topik, dan batas kemiripan. Dipakai bersama
 * oleh mode teks dan mode suara supaya keduanya memakai aturan yang sama.
 */
export async function screenQuestion(history: ChatTurn[]): Promise<ScreenResult> {
  const latest = history[history.length - 1].text;
  if (isEmergencyMessage(latest)) {
    return { passed: false, reply: fixed(FIXED_REPLIES.emergency, "emergency") };
  }

  const recent = history.slice(-CONTEXT_TURNS);
  const searchQuery = recent
    .filter((turn) => turn.role === "user")
    .map((turn) => turn.text)
    .join(" ");
  const [retrieval, topic] = await Promise.all([searchKnowledge(searchQuery), detectTopic(recent, searchQuery)]);

  if (topic === "di_luar_topik") return { passed: false, reply: fixed(FIXED_REPLIES.offTopic) };
  if (topic === "diagnosis_obat") return { passed: false, reply: fixed(FIXED_REPLIES.diagnosis) };
  if (!retrieval.relevant) return { passed: false, reply: fixed(FIXED_REPLIES.noSource) };

  return { passed: true, recent, matches: retrieval.matches };
}

/** Materi untuk mode suara: teks bertanda [S1]..[S4] beserta sumber dari data tim. */
export function materialsForVoice(matches: RetrievedChunk[]) {
  return { materials: formatMaterials(matches), sources: matches.map(toSource) };
}

export async function answerQuestion(history: ChatTurn[]): Promise<ChatReply> {
  const screened = await screenQuestion(history);
  if (!screened.passed) return screened.reply;

  const { recent, matches } = screened;
  if (!getGemini()) return fallbackReply(matches);

  try {
    const answer = await generateAnswer(recent, formatMaterials(matches));
    return attachSources(answer, matches) ?? fixed(FIXED_REPLIES.noSource);
  } catch {
    // Kuota habis atau layanan bermasalah: tampilkan materi paling cocok tanpa AI.
    return fallbackReply(matches);
  }
}
