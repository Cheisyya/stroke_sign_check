/**
 * Membantu verifikasi dua langkah portal pada mode lokal.
 *
 *   npm run portal:totp            membuat secret baru untuk PORTAL_TOTP_SECRET
 *   npm run portal:totp -- --code  menampilkan kode saat ini (untuk uji coba)
 */
import { generateTotpCode, generateTotpSecret, totpUri } from "../src/lib/portal/totp";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Tidak ada .env.local; pakai variabel dari shell.
}

if (process.argv.includes("--code")) {
  const secret = process.env.PORTAL_TOTP_SECRET;
  if (!secret) {
    console.error("PORTAL_TOTP_SECRET belum diatur di .env.local");
    process.exit(1);
  }
  console.log(`Kode saat ini: ${generateTotpCode(secret)}`);
} else {
  const secret = generateTotpSecret();
  const account = process.env.PORTAL_EMAIL ?? "petugas";
  console.log(`PORTAL_TOTP_SECRET=${secret}`);
  console.log("\nMasukkan secret di atas ke Google Authenticator (Tambah kode > Masukkan kunci penyiapan),");
  console.log("atau buat QR dari alamat berikut:");
  console.log(totpUri(secret, account));
}
