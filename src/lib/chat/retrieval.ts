import "server-only";
import { embedQuery } from "@/lib/chat/gemini";
import { getChunkVectors, KNOWLEDGE, type KnowledgeChunk } from "@/lib/chat/knowledge";
import { tokenize } from "@/lib/chat/text";

export interface RetrievedChunk {
  chunk: KnowledgeChunk;
  score: number;
}

interface RetrievalResult {
  matches: RetrievedChunk[];
  /** True bila materi teratas cukup mirip untuk dijadikan dasar jawaban. */
  relevant: boolean;
}

const TOP_K = 4;

/**
 * Batas kemiripan. Di bawah batas ini AI tidak dipanggil dan server
 * menjawab "sumber belum ada". Nilainya ditetapkan dari pertanyaan uji.
 */
const MIN_SCORE = { embedding: 0.6, keyword: 0.12 } as const;

/** Kemiripan(q, d) = (q · d) / (‖q‖ ‖d‖) */
function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }
  return normA === 0 || normB === 0 ? 0 : dot / Math.sqrt(normA * normB);
}

// Pencarian kata (TF-IDF) sebagai cadangan saat embedding belum dibuat atau API tidak tersedia.
const documentTokens = KNOWLEDGE.map((chunk) => tokenize(`${chunk.title} ${chunk.title} ${chunk.text}`));
const documentFrequency = new Map<string, number>();
for (const tokens of documentTokens) {
  for (const token of new Set(tokens)) {
    documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1);
  }
}

function tfidfVector(tokens: string[]) {
  const vector = new Map<string, number>();
  for (const token of tokens) vector.set(token, (vector.get(token) ?? 0) + 1);
  for (const [token, count] of vector) {
    const idf = Math.log((KNOWLEDGE.length + 1) / ((documentFrequency.get(token) ?? 0) + 1)) + 1;
    vector.set(token, count * idf);
  }
  return vector;
}

const documentVectors = documentTokens.map(tfidfVector);

function sparseCosine(a: Map<string, number>, b: Map<string, number>) {
  let dot = 0;
  for (const [token, weight] of a) dot += weight * (b.get(token) ?? 0);
  const norm = (v: Map<string, number>) => Math.sqrt([...v.values()].reduce((s, w) => s + w * w, 0));
  const denominator = norm(a) * norm(b);
  return denominator === 0 ? 0 : dot / denominator;
}

function topMatches(scores: number[]) {
  return scores
    .map((score, index) => ({ chunk: KNOWLEDGE[index], score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K);
}

function keywordSearch(query: string): RetrievalResult {
  const queryVector = tfidfVector(tokenize(query));
  const matches = topMatches(documentVectors.map((doc) => sparseCosine(queryVector, doc)));
  return { matches, relevant: (matches[0]?.score ?? 0) >= MIN_SCORE.keyword };
}

export async function searchKnowledge(query: string): Promise<RetrievalResult> {
  const stored = getChunkVectors();
  if (!stored) return keywordSearch(query);

  try {
    const queryVector = await embedQuery(query, stored.model);
    const matches = topMatches(KNOWLEDGE.map((chunk) => cosineSimilarity(queryVector, stored.vectors[chunk.id])));
    return { matches, relevant: (matches[0]?.score ?? 0) >= MIN_SCORE.embedding };
  } catch {
    return keywordSearch(query);
  }
}
