/** Data sets of the Progress screen: `?progress=empty` and `?progress=large`. */

const WORDS: [string, string][] = [
  ["雨", "pluie"],
  ["雪", "neige"],
  ["待つ", "attendre"],
  ["持つ", "tenir"],
  ["図書館", "bibliothèque"],
  ["申し訳ございません", "je vous présente toutes mes excuses"],
  ["駅", "gare"],
  ["川", "rivière"],
];

const day = (offset: number) =>
  new Date(Date.UTC(2026, 8, 27 + offset)).toISOString().slice(0, 10);

function difficulties(profileId: string) {
  return Array.from({ length: 12 }, (_unused, index) => {
    const [text, meaning] = WORDS[index % WORDS.length];
    return {
      profile_id: profileId,
      track_id: "track-ja",
      card_key: `card-hard-${index}`,
      learning_item_id: `item-hard-${index}`,
      verified_correct_count: index,
      verified_wrong_count: 12 - index,
      // The last card has left the content.
      prompt: index === 11 ? null : { text, language: "ja" },
      answer: index === 11 ? null : { text: meaning, language: "fr" },
      confusions: [],
      annotations:
        index === 0 ? [{ annotation_id: "note-1", note: "Des gouttes derrière une vitre." }] : [],
      targeted_session_settings: { leeches_only: true, requested_cards: 20 },
    };
  });
}

export function progressStats(kind: string | null, base: Record<string, unknown>) {
  if (kind === "empty") {
    return {
      ...base,
      due_today: 0,
      due_forecast: Array.from({ length: 7 }, (_unused, index) => ({
        local_date: day(index),
        cards: 0,
      })),
      states: { new: 0, learning: 0, review: 0, relearning: 0, leech: 0 },
      latest_verified_retention: null,
      recent_verified_accuracy: { correct: 0, total: 0, accuracy: null, window_limit: 30 },
      mastery: { value: null, card_count: 0, secondary_indicator: true },
      streak: { ...(base.streak as object), days: 0 },
      calibration: {
        window_days: 7,
        declared_known_cards: 0,
        later_verified_cards: 0,
        later_verified_correct: 0,
        later_verified_wrong: 0,
        later_verified_accuracy: null,
        awaiting_verified_followup: 0,
      },
    };
  }
  if (kind !== "large") return base;
  return {
    ...base,
    due_today: 1284,
    due_forecast: [1284, 210, 1390, 96, 0, 640, 7].map((cards, index) => ({
      local_date: day(index),
      cards,
    })),
    states: { new: 4210, learning: 38, review: 6120, relearning: 3, leech: 12 },
    recent_verified_accuracy: { correct: 26, total: 30, accuracy: 26 / 30, window_limit: 30 },
    streak: { ...(base.streak as object), days: 212 },
    confusions: WORDS.slice(0, 7).map(([text], index) => ({
      card_key: `card-hard-${index}`,
      expected_answer_id: `term-${index}`,
      expected_text: text,
      expected_language: "ja",
      chosen_answer_id: `term-${index + 1}`,
      chosen_text: index === 6 ? null : WORDS[index + 1][0],
      chosen_language: index === 6 ? null : "ja",
      count: 9 - index,
    })),
    daily: Array.from({ length: 60 }, (_unused, index) => index)
      .filter((index) => index % 5 !== 3)
      .map((index) => ({
        track_id: "track-ja",
        local_date: day(-index),
        learning_exposures: 40 + ((index * 37) % 160),
        verified_retrievals: 20 + ((index * 23) % 110),
        verified_correct: 15 + ((index * 23) % 90),
        verified_wrong: 5,
        self_known: 0,
        quiz_total: 0,
        free_text_total: 0,
        hints_used: 0,
        new_cards: 10,
        reviewed_cards: 30,
        relearning_cards: 2,
        leech_cards: 0,
        active_seconds: 600,
      })),
  };
}

export function progressDifficulties(kind: string | null, profileId: string) {
  return kind === "large" ? difficulties(profileId) : [];
}
