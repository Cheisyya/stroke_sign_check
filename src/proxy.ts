import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { usesSupabase } from "@/lib/portal/mode";
import { SESSION_COOKIE, SESSION_IDLE_MS, signSession, verifySession } from "@/lib/portal/session-token";

const PORTAL_PATH = "/portal";
const LOGIN_PATH = "/masuk";

interface SessionCheck {
  isSignedIn: boolean;
  /** Respons yang membawa cookie sesi yang sudah diperbarui. */
  response: NextResponse;
}

/** Mode lokal: periksa tanda tangan sesi dan perpanjang batas 15 menit setiap ada aktivitas. */
async function checkLocalSession(request: NextRequest): Promise<SessionCheck> {
  const secret = process.env.PORTAL_SESSION_SECRET ?? "";
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret);
  const response = NextResponse.next();
  if (!session) return { isSignedIn: false, response };

  const token = await signSession({ email: session.email, expiresAt: Date.now() + SESSION_IDLE_MS }, secret);
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_IDLE_MS / 1000,
  });
  return { isSignedIn: true, response };
}

/** Mode Supabase: segarkan token sesi lalu pastikan verifikasi dua langkah sudah selesai. */
async function checkSupabaseSession(request: NextRequest): Promise<SessionCheck> {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (!data.user) return { isSignedIn: false, response };

  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return { isSignedIn: level?.currentLevel === "aal2", response };
}

/**
 * Tamu yang membuka portal diarahkan ke halaman masuk. Sebaliknya, petugas
 * yang belum keluar selalu dikembalikan ke portal.
 */
export async function proxy(request: NextRequest) {
  const { isSignedIn, response } = await (usesSupabase() ? checkSupabaseSession(request) : checkLocalSession(request));
  const isPortal = request.nextUrl.pathname.startsWith(PORTAL_PATH);
  if (isSignedIn === isPortal) return response;

  const redirect = NextResponse.redirect(new URL(isSignedIn ? PORTAL_PATH : LOGIN_PATH, request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  // Semua halaman, kecuali API, aset Next.js, dan berkas statis.
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
