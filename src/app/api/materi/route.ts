import { z } from "zod";
import { materialsForVoice, screenQuestion } from "@/lib/chat/answer";
import { clientKey, createRateLimiter } from "@/lib/rate-limit";

const requestSchema = z.object({
  question: z.string().trim().min(1).max(1000),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().trim().min(1).max(1000) }))
    .max(10)
    .default([]),
});

const isAllowed = createRateLimiter({ limit: 30, windowMs: 60_000 });

/**
 * Dipanggil browser saat Gemini Live memanggil fungsi cari_materi_stroke.
 * Saringan dan pencarian sama dengan mode teks.
 */
export async function POST(request: Request) {
  if (!isAllowed(clientKey(request))) {
    return Response.json({ error: "Terlalu banyak permintaan." }, { status: 429 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Format tidak valid." }, { status: 400 });

  const { question, history } = parsed.data;
  const screened = await screenQuestion([...history, { role: "user", text: question }]);

  if (!screened.passed) {
    return Response.json({ passed: false, reply: screened.reply });
  }
  return Response.json({ passed: true, ...materialsForVoice(screened.matches) });
}
