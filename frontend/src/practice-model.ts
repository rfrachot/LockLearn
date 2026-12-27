import type { DrawableCharacter } from "./protocol";

/** Pure rules shared by drawing practice and the games. Practice never counts. */

export const DRAW_RUN_LENGTH = 10;

export function shuffled<Item>(items: readonly Item[], random: () => number = Math.random): Item[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** The characters of one run: those already met, or the first ones for a beginner. */
export function drawingRun(
  characters: readonly DrawableCharacter[],
  random: () => number = Math.random,
): DrawableCharacter[] {
  const seen = characters.filter((entry) => entry.seen);
  return seen.length === 0
    ? characters.slice(0, DRAW_RUN_LENGTH)
    : shuffled(seen, random).slice(0, DRAW_RUN_LENGTH);
}

const SCRIPTS = [
  ["Hira", /\p{Script=Hiragana}/u],
  ["Kana", /\p{Script=Katakana}/u],
  ["Hani", /\p{Script=Han}/u],
] as const;

/** Two signs can share one reading (か and カ): the script tells which one is asked. */
export function scriptOf(character: string): "Hira" | "Kana" | "Hani" | null {
  return SCRIPTS.find(([, pattern]) => pattern.test(character))?.[0] ?? null;
}

/** The word with the asked character hidden, or null when it is the whole word. */
export function maskedWord(word: string, character: string): string | null {
  return word === character ? null : word.replaceAll(character, "＿");
}
