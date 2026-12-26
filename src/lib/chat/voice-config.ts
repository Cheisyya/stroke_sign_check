import { Behavior, Modality, type FunctionDeclaration, type LiveConnectConfig } from "@google/genai";

export const LIVE_MODEL = "gemini-3.8-live";
/** Dipakai Gemini Live dan rekaman kalimat tetap supaya suaranya sama. */
export const VOICE_NAME = "Kore";
export const VOICE_LANGUAGE = "id-ID";
export const SEARCH_TOOL_NAME = "cari_materi_stroke";
/** Satu percakapan suara dibatasi 5 menit untuk menghemat kuota. */
export const VOICE_SESSION_LIMIT_MS = 5 * 60 * 1000;

const SEARCH_TOOL: FunctionDeclaration = {
  name: SEARCH_TOOL_NAME,
  description: "Mencari materi stroke bersumber untuk menjawab pertanyaan pengguna. Wajib dipanggil sebelum menjawab.",
  // BLOCKING: Gemini menunggu hasil pencarian sebelum berbicara.
  behavior: Behavior.BLOCKING,
  parametersJsonSchema: {
    type: "object",
    properties: {
      pertanyaan: { type: "string", description: "Pertanyaan pengguna, ditulis lengkap dalam bahasa Indonesia." },
    },
    required: ["pertanyaan"],
  },
};

const VOICE_INSTRUCTION = `Kamu adalah Tanya Stroke, asisten edukasi stroke berbahasa Indonesia.
Aturan:
1. Untuk SETIAP pertanyaan, panggil fungsi ${SEARCH_TOOL_NAME} lebih dulu. Jangan berbicara sebelum hasilnya diterima.
2. Jawab HANYA dari materi yang dikembalikan fungsi. Jangan menambah fakta lain.
3. Jika fungsi mengembalikan status "ditolak", jangan berkata apa pun.
4. Jangan menyebut nama obat, dosis, atau menilai kondisi pengguna.
5. Jawab singkat, maksimal 4 kalimat, dengan bahasa sederhana dan hangat.`;

/** Konfigurasi yang sama dipakai server untuk mengunci token dan browser untuk membuka sesi. */
export const LIVE_CONFIG: LiveConnectConfig = {
  responseModalities: [Modality.AUDIO],
  systemInstruction: VOICE_INSTRUCTION,
  tools: [{ functionDeclarations: [SEARCH_TOOL] }],
  speechConfig: {
    languageCode: VOICE_LANGUAGE,
    voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } },
  },
  inputAudioTranscription: { languageCodes: [VOICE_LANGUAGE] },
  outputAudioTranscription: {},
};
