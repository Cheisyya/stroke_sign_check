import { z } from "zod";
import { answerQuestion } from "@/lib/chat/answer";
import { clientKey, createRateLimiter } from "@/lib/rate-limit";

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().trim().min(1).max(1000),
      }),
    )
    .min(1)
    .max(20)
    .refine((messages) => messages[messages.length - 1].role === "user", {
      message: "Pesan terakhir harus dari pengguna",
    }),
});

const isAllowed = createRateLimiter({ limit: 20, windowMs: 60_000 });

export async function POST(request: Request) {
  if (!isAllowed(clientKey(request))) {
    return Response.json({ error: "Terlalu banyak pertanyaan. Coba lagi sebentar lagi." }, { status: 429 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Format pertanyaan tidak valid." }, { status: 400 });
  }

  const reply = await answerQuestion(parsed.data.messages);
  return Response.json(reply);
}
