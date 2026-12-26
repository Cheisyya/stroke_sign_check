const STOPWORDS = new Set([
  "yang", "dan", "di", "ke", "dari", "ini", "itu", "untuk", "dengan", "atau", "pada", "adalah",
  "apa", "apakah", "bagaimana", "kenapa", "mengapa", "saya", "aku", "kamu", "anda", "bisa", "jika",
  "kalau", "ada", "tidak", "juga", "akan", "sudah", "lebih", "dalam", "oleh", "seperti", "karena",
  "agar", "saat", "ya", "nya", "dong", "sih", "kah", "tolong", "mohon", "boleh", "harus", "perlu",
]);

export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text: string) {
  return normalize(text)
    .split(/[\s-]+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}
