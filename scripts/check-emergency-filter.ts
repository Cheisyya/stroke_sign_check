/** Uji kecil saringan darurat chatbot. Jalankan: npx tsx scripts/check-emergency-filter.ts */
import assert from "node:assert/strict";
import { isEmergencyMessage } from "../src/lib/chat/emergency-filter";

const EMERGENCY = [
  "Tangan kanan ayah saya tidak bisa digerakkan",
  "Mulut ibu saya miring mendadak",
  "Ibu saya tiba-tiba lemas tangan kirinya",
  "Bapak gak bisa ngomong tiba-tiba",
  "Ayah saya bicaranya tidak jelas mendadak",
  "Wajah ibu mencong sekarang",
  "Ibuku pelo",
  "Kaki kiri suami saya mati rasa",
  "Pandangannya tiba-tiba buram",
  "Kakek lumpuh sebelah",
  "Tiba-tiba sakit kepala hebat",
  "Tangan kanan saya gabisa digerakin",
  "Ibu saya jatuh terus gabisa ngomong",
  "Bapak gak bs jalan barusan",
  "Bapak ngomongnya ngaco dan mukanya turun sebelah",
];

const NOT_EMERGENCY = [
  "Apa saja tanda stroke?",
  "Apakah mulut miring selalu tanda stroke?",
  "Kenapa stroke bisa membuat tangan kanan lemas?",
  "Bagaimana cara mencegah stroke?",
  "Apa beda otak kiri dan otak kanan?",
  "Ayah saya punya hipertensi, apa risikonya?",
  "Saya merokok, apakah bisa kena stroke?",
  "Bagaimana agar tekanan darah saya turun?",
  "Obat apa yang boleh diminum ibu saya?",
];

for (const text of EMERGENCY) assert.equal(isEmergencyMessage(text), true, text);
for (const text of NOT_EMERGENCY) assert.equal(isEmergencyMessage(text), false, text);

console.log("ok");
