import { html, nothing, type ReactiveController, type ReactiveControllerHost, type TemplateResult } from "lit";

import { safeRubySegments, type RubySegmentPayload, type TextRenderer } from "./content-renderer";
import { kanaToRomaji } from "./japanese-input";
import { getReadings, type HomeAssistantLike, type ReadingAidState } from "./protocol";

/**
 * How Japanese words are read, next to the words (ADR-0068): kana above the kanji, and
 * romaji below until its kana are known by heart and read quickly.
 */

export const READING_AIDS = ["auto", "both", "kana", "romaji"] as const;

const BIG_KANA: Record<string, string> = {
  ぁ: "あ", ぃ: "い", ぅ: "う", ぇ: "え", ぉ: "お", っ: "つ", ゃ: "や", ゅ: "ゆ", ょ: "よ",
  ァ: "ア", ィ: "イ", ゥ: "ウ", ェ: "エ", ォ: "オ", ッ: "ツ", ャ: "ヤ", ュ: "ユ", ョ: "ヨ",
};

/** The signs to know to read a text: が asks for か, and a small ゃ for や. */
export function kanaToKnow(reading: string): string[] {
  const signs = [...reading.normalize("NFD")].filter((sign) => /[ぁ-ゖァ-ヺ]/.test(sign));
  return [...new Set(signs.map((sign) => BIG_KANA[sign] ?? sign))];
}

/** Whether two sides are the same language, whatever their script: 山 and やま, あ and a. */
function sameLanguage(first: string, second: string): boolean {
  return first.split("-")[0].toLowerCase() === second.split("-")[0].toLowerCase();
}

export interface Reading {
  /** The word cut so that kana sit above its kanji only. */
  segments: RubySegmentPayload[] | null;
  romaji: string | null;
}

/**
 * What to show with a text. `other` is the language of the other side of the card while
 * the question is open: a reading that would give the answer is left out.
 */
export function readingOf(
  text: string,
  language: string | null | undefined,
  state: ReadingAidState | undefined,
  other?: string | null,
  own?: RubySegmentPayload[] | null,
): Reading {
  if (state === undefined || language?.toLowerCase() !== "ja") {
    return { segments: own ?? null, romaji: null };
  }
  const known = own ?? safeRubySegments({ ruby_segments: state.readings[text] }, text);
  const aboutReading = other !== undefined && other !== null && sameLanguage(language, other);
  // 山 asks for やま: its reading is the answer. あ asks for "a": so is its romaji.
  const segments = aboutReading ? null : known;
  const spoken =
    segments === null ? text : segments.map((part) => part.reading ?? part.text).join("");
  const romaji =
    state.aid === "kana" || (aboutReading && other.toLowerCase() === "ja-latn")
      ? undefined
      : kanaToRomaji(spoken);
  const learned =
    state.aid === "auto" &&
    kanaToKnow(spoken).every((sign) => state.fluent_kana.includes(sign));
  return {
    segments: state.aid === "romaji" && romaji !== undefined ? null : segments,
    romaji: romaji === undefined || learned ? null : romaji,
  };
}

/** Kana above, romaji below. Screen readers already read the word: romaji is for the eyes. */
export function renderReading(text: string, reading: Reading): TemplateResult | string {
  const word =
    reading.segments === null
      ? text
      : html`${reading.segments.map((part) =>
          part.reading === null
            ? part.text
            : html`<ruby>${part.text}<rp>(</rp><rt>${part.reading}</rt><rp>)</rp></ruby>`,
        )}`;
  return reading.romaji === null
    ? word
    : html`<span class="read"
        ><span>${word}</span
        ><span class="romaji" lang="ja-Latn" aria-hidden="true">${reading.romaji}</span></span
      >`;
}

interface ReadingScope {
  hass: HomeAssistantLike | undefined;
  profileId: string | undefined;
  trackId: string | null | undefined;
  /** Asks again when it changes: another session, another choice in the settings. */
  version?: string;
}

/** Keeps the readings of the Track on screen. Without them, words stay plain. */
export class ReadingAid implements ReactiveController {
  state?: ReadingAidState;
  private key = "";

  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly scope: () => ReadingScope,
  ) {
    host.addController(this);
  }

  /** After the render, once the screen has settled on a Track. */
  hostUpdated(): void {
    const { hass, profileId, trackId, version = "" } = this.scope();
    if (hass === undefined || !profileId || !trackId) return;
    const track = `${profileId}|${trackId}`;
    const key = `${track}|${version}`;
    if (key === this.key) return;
    // The same Track keeps what it shows until the answer comes.
    if (!this.key.startsWith(`${track}|`)) this.state = undefined;
    this.key = key;
    void getReadings(hass, profileId, trackId).then(
      (state) => {
        if (key !== this.key) return;
        this.state = state;
        this.host.requestUpdate();
      },
      () => undefined,
    );
  }

  /** A text of a card, with its reading. See `readingOf` for `other`. */
  text(text: string, language: string | null | undefined, other?: string | null): TemplateResult {
    return html`<span class="content-block" lang=${language || nothing}
      >${renderReading(text, readingOf(text, language, this.state, other))}</span
    >`;
  }

  /** The same for the blocks of a card, which carry their own reading. */
  block(other?: string | null): TextRenderer {
    return (text, segments, language) =>
      renderReading(text, readingOf(text, language, this.state, other, segments));
  }
}

/** The choice of a Profile, as sent to `version`. */
export function readingChoice(settings: Record<string, unknown> | undefined): string {
  const preferences = settings?.learning_preferences;
  const choice =
    typeof preferences === "object" && preferences !== null
      ? (preferences as Record<string, unknown>).reading_aid
      : undefined;
  return READING_AIDS.find((aid) => aid === choice) ?? "auto";
}
