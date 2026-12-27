/**
 * Reads kana typed with a Latin keyboard: a computer without a Japanese keyboard must
 * be able to play too. Both common romanisations are accepted (shi or si, tsu or tu).
 */
const ROWS: Record<string, string> = {
  "": "あいうえお", k: "かきくけこ", s: "さしすせそ", t: "たちつてと", n: "なにぬねの",
  h: "はひふへほ", m: "まみむめも", r: "らりるれろ", g: "がぎぐげご", z: "ざじずぜぞ",
  d: "だぢづでど", b: "ばびぶべぼ", p: "ぱぴぷぺぽ",
};
const PALATAL: Record<string, string> = {
  ky: "き", sy: "し", ty: "ち", ny: "に", hy: "ひ", my: "み", ry: "り",
  gy: "ぎ", zy: "じ", by: "び", py: "ぴ",
  sh: "し", ch: "ち", j: "じ",
};

const SYLLABLES = new Map<string, string>([
  ["ya", "や"], ["yu", "ゆ"], ["yo", "よ"], ["wa", "わ"], ["wo", "を"],
  ["shi", "し"], ["chi", "ち"], ["tsu", "つ"], ["fu", "ふ"], ["ji", "じ"],
]);
for (const [consonant, kana] of Object.entries(ROWS)) {
  [..."aiueo"].forEach((vowel, index) => SYLLABLES.set(consonant + vowel, [...kana][index]));
}
for (const [consonant, kana] of Object.entries(PALATAL)) {
  for (const [vowel, small] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]]) {
    SYLLABLES.set(consonant + vowel, kana + small);
  }
}

/** "gakkou" → "がっこう". Letters that are not a syllable yet are kept as typed. */
export function romajiToHiragana(text: string): string {
  const source = text.toLowerCase();
  let result = "";
  let index = 0;
  while (index < source.length) {
    const letter = source[index];
    const size = [3, 2, 1].find((length) => SYLLABLES.has(source.slice(index, index + length)));
    if (size !== undefined) {
      result += SYLLABLES.get(source.slice(index, index + size));
      index += size;
    } else if (letter === "n" && source[index + 1] !== "y") {
      result += "ん";
      // "nn" is one ん, unless the second n starts a syllable (onna).
      index += source[index + 1] === "n" && !/[aiueoy]/.test(source[index + 2] ?? "") ? 2 : 1;
    } else if (letter === source[index + 1] && /[a-z]/.test(letter)) {
      result += "っ";
      index += 1;
    } else {
      result += letter;
      index += 1;
    }
  }
  return result;
}

export function katakanaToHiragana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));
}
