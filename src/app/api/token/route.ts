import { createLiveToken, getGemini } from "@/lib/chat/gemini";
import { clientKey, createRateLimiter } from "@/lib/rate-limit";

const isAllowed = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

/** Membuat token sementara untuk mode suara. API key tidak pernah dikirim ke browser. */
export async function POST(request: Request) {
  if (!getGemini()) {
    return Response.json({ error: "Mode suara belum diaktifkan. Gunakan mode teks." }, { status: 503 });
  }
  if (!isAllowed(clientKey(request))) {
    return Response.json({ error: "Terlalu banyak percakapan suara. Gunakan mode teks." }, { status: 429 });
  }

  try {
    return Response.json({ token: await createLiveToken() });
  } catch {
    // Biasanya kuota suara habis; pengguna diarahkan ke mode teks.
    return Response.json({ error: "Mode suara sedang tidak tersedia. Gunakan mode teks." }, { status: 503 });
  }
}
