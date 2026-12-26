/**
 * Mode demo: portal memakai data lokal dan kode verifikasinya ditampilkan di
 * layar, sehingga bisa diperagakan tanpa aplikasi authenticator. Data di
 * Supabase tidak bisa dibuka lewat mode ini.
 */
export function isPortalDemo() {
  return process.env.PORTAL_DEMO === "true";
}

export function usesSupabase() {
  return !isPortalDemo() && Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}
