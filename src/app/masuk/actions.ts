"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, verifySecondFactor } from "@/lib/portal/auth";
import { isPortalDemo } from "@/lib/portal/mode";
import { getPortalStore } from "@/lib/portal/store";

export type LoginState =
  | { step: "password"; error: string | null }
  | { step: "verify"; error: string | null; email: string; factorId: string | null; demoCode?: string }
  | { step: "enroll"; error: string | null; email: string; factorId: string; qrCode: string; secret: string };

const passwordSchema = z.object({
  email: z.email("Format email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

const codeSchema = z.string().regex(/^\d{6}$/, "Kode verifikasi terdiri dari 6 angka.");

async function finishLogin(email: string, detail: string): Promise<never> {
  await getPortalStore().addAudit({ officer: email, action: "Masuk", detail });
  redirect("/portal");
}

async function passwordStep(formData: FormData): Promise<LoginState> {
  const parsed = passwordSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { step: "password", error: parsed.error.issues[0].message };

  const { email, password } = parsed.data;
  const result = await signIn(email, password);
  if (!result.ok) return { step: "password", error: result.message };

  if (result.next === "done") return finishLogin(email, "Login portal");
  if (result.next === "verify") {
    return { step: "verify", error: null, email, factorId: result.factorId, demoCode: result.demoCode };
  }
  return {
    step: "enroll",
    error: null,
    email,
    factorId: result.factorId,
    qrCode: result.qrCode,
    secret: result.secret,
  };
}

/** Langkah 1: email dan kata sandi. Langkah 2: kode dari aplikasi authenticator. */
export async function loginAction(previous: LoginState, formData: FormData): Promise<LoginState> {
  if (previous.step === "password") return passwordStep(formData);

  const code = codeSchema.safeParse(String(formData.get("code") ?? "").trim());
  if (!code.success) return { ...previous, error: code.error.issues[0].message };

  // Email untuk catatan aktivitas diambil dari sesi server, bukan dari state yang dikirim browser.
  const result = await verifySecondFactor(code.data, previous.factorId);
  if (!result.ok) return { ...previous, error: result.message };
  return finishLogin(result.email, isPortalDemo() ? "Login mode demo" : "Login dengan verifikasi dua langkah");
}
