import { pictureOf } from "./illustrations";
import { katakanaToHiragana, romajiToHiragana } from "./japanese-input";
import { scriptOf, shuffled } from "./practice-model";
import type { PracticeCard, PracticeText } from "./protocol";

/**
 * Rules of the mini-games (UX-R.11). They only use cards already met, and never
 * change a review: a game is played with copies of the texts, on the device.
 */

export const GAMES = ["karuta", "pictures", "twins", "typing", "answers"] as const;
export type GameName = (typeof GAMES)[number];
/** Against the clock, as fast as possible to a set number of answers, or neither. */
export type Pace = "timed" | "sprint" | "calm";

export const LIGHTS = 3;
/** Right answers that end a sprint, and the seconds a mistake adds to its time. */
export const SPRINT_GOAL = 20;
export const SPRINT_PENALTY = 3;

/**
 * What a card is made of, whatever its Pack: signs of a script to learn, a word and its
 * translation, or a question answered in its own language.
 */
export type ItemKind = "sign" | "word" | "question";

/** Reading a sign out loud says nothing about VAT, and the other way round. */
const FITS: Record<GameName, readonly ItemKind[]> = {
  karuta: ["sign", "word"],
  pictures: ["sign", "word"],
  twins: ["sign"],
  typing: ["sign", "word"],
  answers: ["question"],
};

/** Longer answers do not fit on a card of the mat. */
const MAX_ANSWER = 120;

/** One thing to know: a sign and what it says. */
export interface GameItem {
  id: string;
  kind: ItemKind;
  sign: PracticeText;
  clue: PracticeText;
  groups: readonly string[];
  /** Cards that teach it, in both directions. */
  cards: readonly string[];
}

export const MINIMUM_ITEMS: Record<GameName, number> = {
  karuta: 4,
  pictures: 4,
  twins: 2,
  typing: 1,
  answers: 4,
};

type Random = () => number;

function signRank(text: PracticeText): number {
  const scripts = [...text.text].map(scriptOf);
  if (scripts.includes("Hani")) return 3;
  return scripts.some((script) => script !== null) ? 2 : 1;
}

function kindOf(card: PracticeCard): ItemKind {
  if (Math.max(signRank(card.prompt), signRank(card.answer)) > 1) return "sign";
  return card.prompt.language === card.answer.language ? "question" : "word";
}

const asks = (text: PracticeText) => /[?？:]\s*$/.test(text.text);

/** The items a game can use, among those of a Track. */
export function itemsOf(game: GameName, items: readonly GameItem[]): readonly GameItem[] {
  const fitting = items.filter(
    (item) =>
      FITS[game].includes(item.kind) &&
      (item.kind !== "question" || item.sign.text.length <= MAX_ANSWER),
  );
  return game === "pictures" ? pictureItems(fitting) : fitting;
}

/** The games that make sense for these cards, even when a few more must be met first. */
export function gamesFor(items: readonly GameItem[]): GameName[] {
  const kinds = new Set(items.map((item) => item.kind));
  return GAMES.filter((game) => FITS[game].some((kind) => kinds.has(kind)));
}

/** Both directions of a card teach the same thing: one item, sign first. */
export function gameItems(cards: readonly PracticeCard[]): GameItem[] {
  const items = new Map<string, GameItem>();
  for (const card of cards) {
    if (card.prompt.text === card.answer.text) continue;
    const known = items.get(card.learning_item_id);
    if (known !== undefined) {
      items.set(known.id, { ...known, cards: [...known.cards, card.card_key] });
      continue;
    }
    const kind = kindOf(card);
    // The mat shows the signs, or the answers: what is called is the other side.
    const reversed =
      kind === "question"
        ? !(asks(card.answer) && !asks(card.prompt))
        : signRank(card.answer) > signRank(card.prompt);
    items.set(card.learning_item_id, {
      id: card.learning_item_id,
      kind,
      sign: reversed ? card.answer : card.prompt,
      clue: reversed ? card.prompt : card.answer,
      groups: card.confusable_group_ids,
      cards: [card.card_key],
    });
  }
  return [...items.values()];
}

/** Items asked by their picture instead of their reading. */
export function pictureItems(items: readonly GameItem[]): GameItem[] {
  return items.flatMap((item) => {
    const picture = pictureOf(item.sign, item.clue);
    return picture === undefined
      ? []
      : [{ ...item, clue: { text: picture, language: "", script: null } }];
  });
}

/** Never two items with the same sign or the same reading: one answer is right. */
export function pickDistinct(
  items: readonly GameItem[],
  count: number,
  random: Random = Math.random,
): GameItem[] {
  const picked: GameItem[] = [];
  for (const item of shuffled(items, random)) {
    if (picked.length === count) break;
    if (picked.every((other) => distinct(other, item))) picked.push(item);
  }
  return picked;
}

function distinct(first: GameItem, second: GameItem): boolean {
  return first.sign.text !== second.sign.text && first.clue.text !== second.clue.text;
}

/** Signs that are often taken for each other. Written for LockLearn. */
const LOOKALIKES = [
  "シツ", "ソン", "シン", "ツソ", "ねれわ", "ぬめ", "はほ", "まほ", "さき", "ちさ", "るろ",
  "いり", "こに", "うら", "すむ", "つし", "あお", "けは", "たに", "クタケ", "コユ", "ラフ", "ワク",
  "ウワ", "スヌ", "チテ", "アマ", "ルレ", "ナメ", "ニミ", "ホオ",
  "日月", "日目", "人入", "大木", "木本", "大犬", "土士", "千干", "未末", "力刀", "待持", "学字",
  "水木", "山出", "明昨", "先生",
].map((group) => [...group]);

function lookAlike(first: string, second: string): boolean {
  if ([...first].length !== [...second].length) return false;
  const pairs = [...first].map((sign, index) => [sign, [...second][index]]);
  const different = pairs.filter(([one, other]) => one !== other);
  return (
    different.length === 1 &&
    LOOKALIKES.some((group) => different[0].every((sign) => group.includes(sign)))
  );
}

/** Pairs worth comparing; without any, two signs of the same script. */
export function twinPairs(items: readonly GameItem[]): [GameItem, GameItem][] {
  const all = items.flatMap((first, index) =>
    items
      .slice(index + 1)
      .filter((second) => distinct(first, second))
      .map((second): [GameItem, GameItem] => [first, second]),
  );
  const close = all.filter(
    ([first, second]) =>
      first.groups.some((group) => second.groups.includes(group)) ||
      lookAlike(first.sign.text, second.sign.text),
  );
  if (close.length > 0) return close;
  const similar = all.filter(
    ([first, second]) =>
      [...first.sign.text].length === [...second.sign.text].length &&
      scriptOf(first.sign.text) === scriptOf(second.sign.text),
  );
  return similar.length > 0 ? similar : all;
}

const plain = (text: string) =>
  text.normalize("NFKC").trim().toLowerCase().replace(/[\s'’-]/g, "");

/** Whether what was typed says the clue, with any keyboard. */
export function typedMatches(typed: string, item: GameItem): boolean {
  const given = plain(typed);
  if (given === "") return false;
  const expected = plain(item.clue.text);
  if (given === expected) return true;
  const kana = scriptOf(item.clue.text) !== null || item.clue.language === "ja-Latn";
  return (
    kana &&
    katakanaToHiragana(romajiToHiragana(given)) === katakanaToHiragana(romajiToHiragana(expected))
  );
}

/** Seconds for one answer: a little less every five right answers, never too few. */
export function secondsFor(game: GameName, score: number, child: boolean): number {
  const [start, floor] = { karuta: [7, 2], pictures: [7, 2], twins: [4.5, 1.5], typing: [8, 3], answers: [20, 8] }[game];
  const seconds = Math.max(floor, start * 0.9 ** Math.floor(score / 5));
  return child ? seconds * 1.5 : seconds;
}

/** A time to beat, such as "42,3 s" or "1:05,3". */
export function formatTime(seconds: number, language: string): string {
  const tenths = Math.round(seconds * 10);
  const minutes = Math.floor(tenths / 600);
  const rest = (tenths - minutes * 600) / 10;
  const text = new Intl.NumberFormat(language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    minimumIntegerDigits: minutes > 0 ? 2 : 1,
  }).format(rest);
  return minutes > 0 ? `${minutes}:${text}` : `${text}\u00a0s`;
}

/** What is asked next: the items missed come back sooner than the others. */
export function nextItem(
  items: readonly GameItem[],
  misses: ReadonlyMap<string, number>,
  previous: string | undefined,
  random: Random = Math.random,
): GameItem {
  const choices = items.length > 1 ? items.filter((item) => item.id !== previous) : items;
  const weights = choices.map((item) => 1 + 3 * Math.min(2, misses.get(item.id) ?? 0));
  let left = random() * weights.reduce((sum, weight) => sum + weight, 0);
  return choices.find((_item, index) => (left -= weights[index]) < 0) ?? choices[choices.length - 1];
}
