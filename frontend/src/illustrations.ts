import pictograms from "./pictograms.json";

/**
 * Small pictures for Japanese words and kanji: a picture is often easier to remember
 * than a translation (ADR-0065). Emoji are drawn by the device: no file, no download,
 * no licence to carry. Words that no emoji shows well, such as verbs, have a bundled
 * pictogram (ADR-0066). Both lists were written for LockLearn. A word that nothing
 * shows plainly has no picture: a doubtful one would teach a wrong meaning.
 */
const PICTURES = `
山 ⛰️|水 💧|火 🔥|木 🌳|森 🌲🌲🌲|林 🌲🌲|月 🌙|日 ☀️|星 ⭐|空 🌤️|雨 🌧️|雪 ❄️|風 🌬️|雲 ☁️|雷 ⚡|虹 🌈
海 🌊|島 🏝️|石 🪨|花 🌼|桜 🌸|草 🌿|葉 🍃|竹 🎋|米 🌾|天気 🌦️|時間 ⏳|台風 🌀|地球 🌏|世界 🌍
人 🧍|男 👨|女 👩|子 🧒|子供 🧒|男の子 👦|女の子 👧|大人 👫|父 👨‍👧|お父さん 👨‍👧|母 👩‍👧|お母さん 👩‍👧|家族 👪|赤ちゃん 👶|友達 🧑‍🤝‍🧑
学生 👩‍🎓|大学生 👩‍🎓|先生 👩‍🏫|医者 👨‍⚕️|警察 👮|王 👑|目 👁️|耳 👂|口 👄|鼻 👃|手 ✋|足 🦶|歯 🦷|心 ❤️|力 💪|骨 🦴
犬 🐕|猫 🐈|鳥 🐦|魚 🐟|馬 🐎|牛 🐄|豚 🐖|羊 🐑|虫 🐛|貝 🐚|熊 🐻|象 🐘|猿 🐒|兎 🐇|虎 🐅|竜 🐉|亀 🐢|蛇 🐍|動物 🐾
肉 🥩|卵 🥚|茶 🍵|お茶 🍵|酒 🍶|お酒 🍶|牛乳 🥛|塩 🧂|野菜 🥬|果物 🍎|ご飯 🍚|朝ご飯 🍳|昼ご飯 🍱|晩ご飯 🍲|弁当 🍱|お弁当 🍱|お菓子 🍬|料理 👨‍🍳
家 🏠|玄関 🚪|風呂 🛁|お風呂 🛁|学校 🏫|大学 🎓|病院 🏥|銀行 🏦|駅 🚉|店 🏪|図書館 📚|公園 ⛲|郵便局 🏣|会社 🏢|工場 🏭|神社 ⛩️|城 🏯|橋 🌉|道 🛣️|町 🏘️|空港 🛫|喫茶店 ☕|映画館 🎦
入口 ➡️🚪|出口 🚪➡️|入り口 ➡️🚪|日本 🗾|東京 🗼|富士山 🗻
車 🚗|電車 🚃|自転車 🚲|自動車 🚗|飛行機 ✈️|船 🚢|地下鉄 🚇|新幹線 🚄|切符 🎫|地図 🗺️|旅行 🧳
本 📖|辞書 📕|新聞 📰|手紙 ✉️|紙 📄|鉛筆 ✏️|椅子 🪑|時計 🕰️|電話 📞|携帯電話 📱|電気 💡|写真 📷|映画 🎬|音楽 🎵|歌 🎤|絵 🖼️|傘 ☂️|鍵 🔑|眼鏡 👓|帽子 👒|靴 👞|靴下 🧦|服 👕|着物 👘|財布 👛|鞄 👜|箱 📦|刀 🗡️|弓 🏹|薬 💊|お金 💴|円 💴|糸 🧵|皿 🍽️|箸 🥢|花火 🎆|祭り 🏮|人形 🎎|電池 🔋
見る 👀|書く ✍️|歩く 🚶|走る 🏃|泳ぐ 🏊|探す 🔍|守る 🛡️|古い 🏺|重い 🏋️|買う 🛒|踊る 💃|泣く 😭|笑う 😄|怒る 😠|飛ぶ 🕊️|考える 🤔|仕事 💼|買い物 🛍️|散歩 🚶|結婚 💒|試験 📝|誕生日 🎂|野球 ⚾|水泳 🏊
赤 🟥|青 🟦|黄色 🟨|緑 🟩|茶色 🟫|白 ⬜|黒 ⬛|赤い 🟥|青い 🟦|黒い ⬛|白い ⬜|暑い 🥵|寒い 🥶|冷たい 🧊|眠い 🥱|痛い 🤕|嬉しい 😊|悲しい 😢|病気 🤒|静か 🤫|辛い 🌶️|甘い 🍭
一 1️⃣|二 2️⃣|三 3️⃣|四 4️⃣|五 5️⃣|六 6️⃣|七 7️⃣|八 8️⃣|九 9️⃣|十 🔟|百 💯
上 ⬆️|下 ⬇️|左 ⬅️|右 ➡️|朝 🌅|昼 🏙️|夕方 🌇|夜 🌃|春 🌷|夏 🏖️|秋 🍁|冬 ⛄|温泉 ♨️|問題 ❓|音 🔊|色 🎨|車椅子 🧑‍🦽
`;

/** File of a symbol. Same rule as `scripts/build-pictograms.mjs`. */
function pictogramFile(symbol: string): string {
  return `${symbol.replace(/[^A-Za-z0-9]+/g, "-")}.webp`;
}

/** An emoji, or the file name of a pictogram. */
const BY_WORD = new Map<string, string>([
  ...PICTURES.trim()
    .split(/[\n|]/)
    .map((entry): [string, string] => {
      const [word, picture] = entry.trim().split(" ");
      return [word, picture];
    }),
  ...Object.entries(pictograms.words).flatMap(([symbol, words]) =>
    words.map((word): [string, string] => [word, pictogramFile(symbol)]),
  ),
]);

/**
 * Address of a pictogram, next to the bundle so that it never leaves the origin;
 * nothing for an emoji. The release makes browsers drop an older drawing.
 */
export function pictogramUrl(
  picture: string,
  moduleUrl: string = import.meta.url,
): string | undefined {
  return picture.endsWith(".webp")
    ? new URL(`pictograms/${picture}?v=${pictograms.release}`, moduleUrl).href
    : undefined;
}

export interface WrittenText {
  text: string | null | undefined;
  language: string | null | undefined;
}

/**
 * The picture of the first text that has one. Kana alone never has one: "き" may be a
 * letter, a tree or a feeling.
 */
export function pictureOf(...texts: readonly WrittenText[]): string | undefined {
  for (const { text, language } of texts) {
    if (!text || !language?.toLowerCase().startsWith("ja")) continue;
    const picture = BY_WORD.get(text.trim());
    if (picture !== undefined) return picture;
  }
  return undefined;
}

/** Every illustrated word, for tests. */
export const ILLUSTRATED: ReadonlyMap<string, string> = BY_WORD;
