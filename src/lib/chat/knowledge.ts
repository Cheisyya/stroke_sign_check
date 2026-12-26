import "server-only";
import chunks from "@/content/knowledge/chunks.json";
import embeddings from "@/content/knowledge/embeddings.json";

export interface KnowledgeChunk {
  id: string;
  title: string;
  text: string;
  sourceTitle: string;
  sourceUrl: string;
  date: string;
  reviewer: string;
}

interface EmbeddingFile {
  model: string | null;
  vectors: Record<string, number[]>;
}

export const KNOWLEDGE: KnowledgeChunk[] = chunks;

const embeddingFile = embeddings as EmbeddingFile;

/** Embedding dibuat sekali lewat `npm run data:embeddings`; kosong berarti memakai pencarian kata. */
export function getChunkVectors() {
  const vectors = embeddingFile.vectors;
  const complete = KNOWLEDGE.every((chunk) => Array.isArray(vectors[chunk.id]));
  return complete ? { model: embeddingFile.model as string, vectors } : null;
}
