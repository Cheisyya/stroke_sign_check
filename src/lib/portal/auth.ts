import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isPortalDemo } from "@/lib/portal/mode";
import { getPortalBackend } from "@/lib/portal/store";
import {
  SESSION_COOKIE,
  SESSION_IDLE_MS,
  signSession,
  verifySession,
} from "@/lib/portal/session-token";
import { verifyTotpCode } from "@/lib/portal/totp";
import { createRateLimiter } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface PortalSession {
  email: string;
}

/** Hasil langkah pertama (kata sandi). Langkah kedua selalu kode verifikasi. */
type SignInResult =
  | { ok: false; message: string }
  | { ok: true; next: "done" }
  | { ok: true; next: "verify"; factorId: string | null; demoCode?: string }
  | { ok: true; next: "enroll"; factorId: string; qrCode: string; secret: string };

const INVALID_LOGIN = "Email atau kata sandi salah.";
const INVALID_CODE = "Kode verifikasi salah atau sudah kedaluwarsa.";
const TOO_MANY_ATTEMPTS = "Terlalu banyak percobaan. Coba lagi dalam 15 menit.";
/** Dihitung per akun, bukan per IP, karena alamat IP mudah diganti penyerang. */
const LOGIN_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };
const isPasswordAllowed = createRateLimiter(LOGIN_LIMIT);
const isCodeAllowed = createRateLimiter(LOGIN_LIMIT);
/** Cookie sementara antara langkah kata sandi dan langkah kode pada mode lokal. */
const PENDING_COOKIE = "ssc_portal_pending";
const PENDING_MS = 5 * 60 * 1000;
/** Hanya berlaku di mode demo, dan selalu ditampilkan di layar. */
const DEMO_CODE = "123456";

/** Membandingkan teks rahasia dengan waktu konstan agar tidak bocor lewat lama proses. */
function safeEqual(a: string, b: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function sessionSecret() {
  const secret = process.env.PORTAL_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("PORTAL_SESSION_SECRET minimal 32 karakter");
  }
  return secret;
}

const cookieOptions = (maxAgeMs: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: maxAgeMs / 1000,
});

async function writeLocalSession(email: string) {
  const token = await signSession({ email, expiresAt: Date.now() + SESSION_IDLE_MS }, sessionSecret());
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(SESSION_IDLE_MS));
}

/* ---------- Mode lokal ---------- */

async function signInLocal(email: string, password: string): Promise<SignInResult> {
  const expectedEmail = process.env.PORTAL_EMAIL;
  const expectedPassword = process.env.PORTAL_PASSWORD;
  if (!expectedEmail || !expectedPassword) {
    return { ok: false, message: "Akun portal belum diatur di environment server." };
  }

  const valid = safeEqual(email.toLowerCase(), expectedEmail.toLowerCase()) && safeEqual(password, expectedPassword);
  if (!valid) return { ok: false, message: INVALID_LOGIN };

  const demo = isPortalDemo();
  if (!demo && !process.env.PORTAL_TOTP_SECRET) {
    await writeLocalSession(email);
    return { ok: true, next: "done" };
  }

  const pending = await signSession({ email, expiresAt: Date.now() + PENDING_MS }, sessionSecret());
  (await cookies()).set(PENDING_COOKIE, pending, cookieOptions(PENDING_MS));
  return { ok: true, next: "verify", factorId: null, demoCode: demo ? DEMO_CODE : undefined };
}

function isLocalCodeValid(code: string) {
  if (isPortalDemo()) return code === DEMO_CODE;
  const secret = process.env.PORTAL_TOTP_SECRET;
  return Boolean(secret) && verifyTotpCode(secret as string, code);
}

async function pendingLocalEmail() {
  const pending = await verifySession((await cookies()).get(PENDING_COOKIE)?.value, sessionSecret());
  return pending?.email ?? null;
}

async function verifyLocal(code: string, email: string) {
  if (!isLocalCodeValid(code)) return false;
  (await cookies()).delete(PENDING_COOKIE);
  await writeLocalSession(email);
  return true;
}

/* ---------- Mode Supabase ---------- */

async function signInSupabase(email: string, password: string): Promise<SignInResult> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: INVALID_LOGIN };

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const verified = factors?.totp.find((factor) => factor.status === "verified");
  if (verified) return { ok: true, next: "verify", factorId: verified.id };

  // Belum punya authenticator: hapus pendaftaran yang belum selesai, lalu daftarkan baru.
  for (const factor of factors?.all ?? []) {
    if (factor.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: factor.id });
  }
  const { data, error: enrollError } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "Portal RSPON",
  });
  if (enrollError || !data) return { ok: false, message: "Verifikasi dua langkah gagal disiapkan." };

  return { ok: true, next: "enroll", factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
}

async function pendingSupabaseEmail() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.email ?? null;
}

async function verifySupabase(code: string, factorId: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  return !error;
}

/* ---------- API untuk halaman dan aksi ---------- */

export async function signIn(email: string, password: string): Promise<SignInResult> {
  if (!isPasswordAllowed(email.toLowerCase())) return { ok: false, message: TOO_MANY_ATTEMPTS };
  return getPortalBackend() === "local" ? signInLocal(email, password) : signInSupabase(email, password);
}

export async function verifySecondFactor(
  code: string,
  factorId: string | null,
): Promise<{ ok: true; email: string } | { ok: false; message: string }> {
  const isLocal = getPortalBackend() === "local";
  const email = isLocal ? await pendingLocalEmail() : await pendingSupabaseEmail();
  if (!email) return { ok: false, message: INVALID_CODE };
  if (!isCodeAllowed(email.toLowerCase())) return { ok: false, message: TOO_MANY_ATTEMPTS };

  const valid = isLocal ? await verifyLocal(code, email) : await verifySupabase(code, factorId ?? "");
  return valid ? { ok: true, email } : { ok: false, message: INVALID_CODE };
}

async function getPortalSession(): Promise<PortalSession | null> {
  if (getPortalBackend() === "local") {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    const payload = await verifySession(token, sessionSecret());
    return payload ? { email: payload.email } : null;
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return null;

  // Portal baru terbuka setelah kode verifikasi dua langkah diterima.
  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return level?.currentLevel === "aal2" ? { email: data.user.email } : null;
}

/** Dipanggil di setiap halaman dan aksi portal; tamu diarahkan ke halaman masuk. */
export async function requirePortalSession() {
  const session = await getPortalSession();
  if (!session) redirect("/masuk");
  return session;
}

export async function signOut() {
  if (getPortalBackend() === "local") {
    (await cookies()).delete(SESSION_COOKIE);
    return;
  }
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}

/** Kode verifikasi ulang yang diminta setiap kali menyetujui batas baru. */
export function verifyApprovalCode(code: string) {
  const expected = process.env.PORTAL_APPROVAL_CODE;
  return Boolean(expected) && safeEqual(code, expected as string);
}
