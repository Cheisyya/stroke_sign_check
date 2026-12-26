/**
 * Mengubah setiap potongan materi menjadi embedding dengan gemini-embedding-2
 * lalu menyimpannya di src/content/knowledge/embeddings.json. Dijalankan sekali
 * setiap kali materi berubah:
 *
 *   npm run data:embeddings
 *
 * Membutuhkan GEMINI_API_KEY di .env.local.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-embedding-2";
/** Harus sama dengan EMBEDDING_DIMENSIONS di src/lib/chat/gemini.ts. */
const DIMENSIONS = 768;
const KNOWLEDGE_DIR = path.join(process.cwd(), "src", "content", "knowledge");

interface Chunk {
  id: string;
  title: string;
  text: string;
}

async function main() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // Tidak ada .env.local; pakai variabel dari shell.
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diatur di .env.local");

  const ai = new GoogleGenAI({ apiKey });
  const chunks = JSON.parse(readFileSync(path.join(KNOWLEDGE_DIR, "chunks.json"), "utf-8")) as Chunk[];
  const vectors: Record<string, number[]> = {};

  for (const chunk of chunks) {
    const response = await ai.models.embedContent({
      model: MODEL,
      contents: `${chunk.title}\n${chunk.text}`,
      config: { taskType: "RETRIEVAL_DOCUMENT", title: chunk.title, outputDimensionality: DIMENSIONS },
    });
    const values = response.embeddings?.[0]?.values;
    if (!values) throw new Error(`Embedding kosong untuk ${chunk.id}`);
    vectors[chunk.id] = values;
    console.log(`✓ ${chunk.id}`);
  }

  writeFileSync(path.join(KNOWLEDGE_DIR, "embeddings.json"), JSON.stringify({ model: MODEL, vectors }));
  console.log(`${chunks.length} embedding disimpan.`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
