// Normalizes Arabic input so small spelling differences still match.
// Must stay in sync with the normalization used to build public/data/governorates.json.
export const normalizeArabic = (s) =>
  s
    .replace(/[ً-ٰٟـ]/g, "") // diacritics + tatweel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ء/g, "")
    .replace(/^\s*محافظ[هة]\s+/, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/^ال(?=..)/, ""))
    .join("");

export const toArabicDigits = (n) =>
  String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

export const formatTime = (sec) => {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
