import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Kode verifikasi dua langkah TOTP (RFC 6238), cocok dengan Google
 * Authenticator atau aplikasi sejenis. Dipakai di mode lokal; mode Supabase
 * memakai MFA bawaan Supabase.
 */
const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_SECONDS = 30;
const DIGITS = 6;
/** Kode satu langkah sebelum dan sesudahnya tetap diterima untuk menoleransi selisih jam. */
const DRIFT_STEPS = 1;

function base32Decode(text: string) {
  const clean = text.replace(/=+$/, "").replace(/\s/g, "").toUpperCase();
  let bits = "";
  for (const char of clean) {
    const value = BASE32.indexOf(char);
    if (value === -1) throw new Error("Secret TOTP tidak valid");
    bits += value.toString(2).padStart(5, "0");
  }
  const bytes = bits.match(/.{8}/g) ?? [];
  return Buffer.from(bytes.map((byte) => parseInt(byte, 2)));
}

function base32Encode(buffer: Buffer) {
  const bits = [...buffer].map((byte) => byte.toString(2).padStart(8, "0")).join("");
  return (bits.match(/.{1,5}/g) ?? []).map((chunk) => BASE32[parseInt(chunk.padEnd(5, "0"), 2)]).join("");
}

export function generateTotpCode(secret: string, time = Date.now()) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(time / 1000 / STEP_SECONDS)));

  const hmac = createHmac("sha1", base32Decode(secret)).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const binary = (hmac.readUInt32BE(offset) & 0x7fffffff) % 10 ** DIGITS;
  return binary.toString().padStart(DIGITS, "0");
}

export function verifyTotpCode(secret: string, code: string, time = Date.now()) {
  if (!/^\d{6}$/.test(code)) return false;
  for (let step = -DRIFT_STEPS; step <= DRIFT_STEPS; step++) {
    const expected = generateTotpCode(secret, time + step * STEP_SECONDS * 1000);
    if (timingSafeEqual(Buffer.from(expected), Buffer.from(code))) return true;
  }
  return false;
}

export function generateTotpSecret() {
  return base32Encode(randomBytes(20));
}

export function totpUri(secret: string, account: string) {
  const label = encodeURIComponent(`Stroke Sign Check:${account}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=Stroke%20Sign%20Check&digits=${DIGITS}&period=${STEP_SECONDS}`;
}
