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

const DIGRAPHS: Record<string, string> = {
  ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo", てぃ: "ti", でぃ: "di", とぅ: "tu", どぅ: "du",
  うぃ: "wi", うぇ: "we", うぉ: "wo", ゔぁ: "va", ゔぃ: "vi", ゔぇ: "ve", ゔぉ: "vo", ゔ: "vu",
  しぇ: "she", ちぇ: "che", じぇ: "je", つぁ: "tsa",
};
const ROMAJI = new Map<string, string>(Object.entries(DIGRAPHS));
// The first spelling of a kana wins, except the usual ones (shi rather than si).
for (const [romaji, kana] of SYLLABLES) if (!ROMAJI.has(kana)) ROMAJI.set(kana, romaji);
for (const [romaji, kana] of [["ji", "ぢ"], ["zu", "づ"], ["o", "を"]]) ROMAJI.set(kana, romaji);
for (const [consonant, kana] of [["sh", "し"], ["ch", "ち"], ["j", "じ"]]) {
  for (const [vowel, small] of [["a", "ゃ"], ["u", "ゅ"], ["o", "ょ"]]) {
    ROMAJI.set(kana + small, consonant + vowel);
  }
}

/** Greetings that end with the particle は, said "wa". */
const SAID_OTHERWISE: Record<string, string> = {
  こんにちは: "konnichiwa",
  こんばんは: "konbanwa",
};

/**
 * "がっこう" → "gakkou". Each kana keeps its own letters, long vowels too: a learner
 * can match them one by one, and type them as they are. Undefined for anything else.
 */
export function kanaToRomaji(text: string): string | undefined {
  const source = katakanaToHiragana(text);
  if (SAID_OTHERWISE[source] !== undefined) return SAID_OTHERWISE[source];
  let result = "";
  let double = false;
  for (let index = 0; index < source.length; ) {
    const kana = source[index];
    if (kana === "っ") {
      double = true;
      index += 1;
      continue;
    }
    if (kana === "ー") {
      result += /[aiueo]$/.exec(result)?.[0] ?? "";
      index += 1;
      continue;
    }
    if (kana === "ん") {
      // "kin'en" is not "kinen".
      const next = ROMAJI.get(source[index + 1] ?? "") ?? "";
      result += /^[aiueoy]/.test(next) ? "n'" : "n";
      index += 1;
      continue;
    }
    const size = [2, 1].find((length) => ROMAJI.has(source.slice(index, index + length)));
    if (size === undefined) return undefined;
    const romaji = ROMAJI.get(source.slice(index, index + size))!;
    result += (double ? (romaji.startsWith("ch") ? "t" : romaji[0]) : "") + romaji;
    double = false;
    index += size;
  }
  return result === "" ? undefined : result;
}
