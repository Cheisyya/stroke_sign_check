/**
 * Membuat rekaman kalimat tetap mode suara dengan model TTS Gemini, sekali
 * sebelum rilis:
 *
 *   npm run data:voice
 *
 * Hasilnya public/audio/<id>.wav. Membutuhkan GEMINI_API_KEY di .env.local.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { VOICE_CLIPS } from "../src/lib/chat/fixed-replies";
import { VOICE_LANGUAGE, VOICE_NAME } from "../src/lib/chat/voice-config";

const MODEL = "gemini-3.8-flash-lite-tts";
const SAMPLE_RATE = 24000;
const OUTPUT_DIR = path.join(process.cwd(), "public", "audio");

/** Model TTS mengembalikan PCM 16-bit mono; header WAV ditambahkan agar bisa diputar browser. */
function toWav(pcm: Buffer) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function main() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // Tidak ada .env.local; pakai variabel dari shell.
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diatur di .env.local");

  const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
  mkdirSync(OUTPUT_DIR, { recursive: true });

  // Kuota TTS paket gratis kecil, jadi rekaman yang sudah ada dilewati kecuali diberi --force.
  const force = process.argv.includes("--force");

  for (const [id, text] of Object.entries(VOICE_CLIPS)) {
    const output = path.join(OUTPUT_DIR, `${id}.wav`);
    if (!force && existsSync(output)) {
      console.log(`- ${id} sudah ada`);
      continue;
    }

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: text,
      response_format: { type: "audio" },
      generation_config: { speech_config: [{ language: VOICE_LANGUAGE, voice: VOICE_NAME }] },
    });
    const audio = interaction.output_audio;
    if (!audio?.data) throw new Error(`Audio kosong untuk ${id}`);

    // Sebagian model mengembalikan WAV utuh, sebagian PCM mentah yang perlu diberi header.
    const bytes = Buffer.from(audio.data, "base64");
    const isWav = bytes.subarray(0, 4).toString() === "RIFF";
    writeFileSync(output, isWav ? bytes : toWav(bytes));
    console.log(`✓ ${id} (${audio.mime_type ?? "audio"})`);
  }
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
