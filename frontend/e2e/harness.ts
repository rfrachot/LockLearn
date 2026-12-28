import strokeFixture from "../../tests/fixtures/kanjivg/stroke_models.json";
import "../src/locklearn-panel";
import { progressDifficulties, progressStats } from "./progress-data";

const now = "2026-09-27T02:00:00+00:00";

const profile = {
  profile_id: "profile-e2e",
  name: "E2E Profile",
  preset: "standard",
  timezone: "Europe/Paris",
  status: "active",
  role: "owner",
};

const otherProfile = { ...profile, profile_id: "profile-other", name: "Other profile" };

const track = {
  track_id: "track-ja",
  profile_id: profile.profile_id,
  name: "Japanese Core",
  source_language: "ja",
  target_language: "en",
  status: "active",
  priority: 1,
  settings: {},
  pack_version_id: "pack-v1",
  dataset_generation: "gen-1",
  integrated_at_utc: now,
  content_weights: {},
};

const track2 = {
  ...track,
  track_id: "track-fr",
  name: "French Core",
  source_language: "fr",
  target_language: "en",
};

const dashboardTrack = {
  track_id: track.track_id,
  name: track.name,
  source_language: "ja",
  target_language: "en",
  due_today: 2,
  recent_verified_retention: { retained: true, created_at_utc: now },
  recent_verified_accuracy: { correct: 8, total: 10, accuracy: 0.8 },
  states: { new: 3, learning: 1, review: 2, relearning: 0, leech: 0 },
  last_session: null,
  next_notification: null,
};

const dashboardTrack2 = {
  ...dashboardTrack,
  track_id: track2.track_id,
  name: track2.name,
  source_language: track2.source_language,
  target_language: track2.target_language,
};

const pack = {
  pack_id: "pack-1",
  name: "Core Languages",
  pack_version_id: "pack-v1",
  version: "1.0.0",
  curation_policy_id: null,
  generation_id: "gen-1",
  total_items: 20,
  total_cards: 40,
  directions: [
    { source_language: "ja", target_language: "en" },
    { source_language: "fr", target_language: "en" },
  ],
  languages: [],
  private: false,
};

const dataset = {
  dataset_id: "locklearn:dataset:e2e",
  name: "Japanese starter",
  private: false,
  state: "installed",
  installed_version: "1.0.0",
  available_version: "1.0.0",
  update_available: false,
  source_age_days: 12,
  stale_sources: [],
  cache_bytes: 2_400_000,
  error: null,
  changelog: null,
  release_url: null,
  built_at_utc: now,
  sources: [
    {
      source_id: "source-e2e",
      name: "Example dictionary",
      provider: "Example project",
      homepage: "https://example.org/",
      attribution_template: "Example dictionary, by the Example project",
      upstream_version: "2026-08",
      upstream_date: "2026-08-01",
      provenance_records: 240,
      modified_records: 3,
      attribution_records: 12,
    },
  ],
  licenses: [
    {
      license_id: "CC-BY-SA-4.0",
      name: "Creative Commons Attribution-ShareAlike 4.0",
      license_scope: "content",
      attribution_required: true,
      commercial_use_allowed: true,
      share_alike: true,
      source_url: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  ],
};

const notificationTargets = [
  {
    target_id: "target-phone",
    profile_id: profile.profile_id,
    device_registry_id: "device-phone",
    friendly_name: "Pixel 9 Pro",
    platform: "android",
    capabilities: {},
    shared_device: false,
    lockscreen_visibility: "private",
    enabled: true,
    minimum_gap_seconds: 300,
    maximum_notifications_per_hour: 4,
    daily_push_budget: 8,
  },
  {
    target_id: "target-tablet",
    profile_id: profile.profile_id,
    device_registry_id: "device-tablet",
    friendly_name: "Galaxy Tab",
    platform: "android",
    capabilities: {},
    shared_device: true,
    lockscreen_visibility: "private",
    enabled: true,
    minimum_gap_seconds: 600,
    maximum_notifications_per_hour: 2,
    daily_push_budget: 4,
  },
];

const presentation = {
  card_key: "card-e2e",
  learning_item_id: "item-e2e",
  content_type: "vocabulary",
  prompt: {
    facet_id: "facet-ja",
    kind: "text",
    facet_key: "prompt",
    language_tag: "ja",
    script: "Jpan",
    blocks: [
      {
        content_block_id: "block-ja",
        position: 0,
        kind: "text",
        role: "prompt",
        reveals_answer: false,
        mask_strategy: "none",
        payload: {
          text: "日本",
          ruby_segments: [
            { text: "日", reading: "に" },
            { text: "本", reading: "ほん" },
          ],
        },
        language_tag: "ja",
        script: "Jpan",
      },
    ],
  },
  answer: {
    facet_id: "facet-en",
    kind: "text",
    facet_key: "answer",
    language_tag: "en",
    script: "Latn",
    blocks: [
      {
        content_block_id: "block-en",
        position: 1,
        kind: "text",
        role: "answer",
        reveals_answer: true,
        mask_strategy: "none",
        payload: { text: "Japan" },
        language_tag: "en",
        script: "Latn",
      },
    ],
  },
  context: [],
  introduction_blocks: [
    {
      content_block_id: "block-ja",
      position: 0,
      kind: "text",
      role: "prompt",
      reveals_answer: false,
      mask_strategy: "none",
      payload: {
        text: "日本",
        ruby_segments: [
          { text: "日", reading: "に" },
          { text: "本", reading: "ほん" },
        ],
      },
      language_tag: "ja",
      script: "Jpan",
    },
  ],
  hint_blocks: [],
  mnemonic_blocks: [],
  example_blocks: [],
};

const learnQuestion = {
  position: 0,
  question_id: "learn-q1",
  card_key: "card-e2e",
  learning_item_id: "item-e2e",
  prompt_facet_id: "facet-ja",
  answer_facet_id: "facet-en",
  status: "presented",
  payload: {
    selection: { progress_state: "new", content_type: "vocabulary" },
    presentation,
  },
};

const quizQuestion = {
  position: 0,
  question_id: "quiz-q1",
  card_key: "card-e2e",
  learning_item_id: "item-e2e",
  prompt_facet_id: "facet-ja",
  answer_facet_id: "facet-en",
  status: "presented",
  payload: {
    quiz: {
      format: "mcq",
      prompt_text: "日本",
      context_hint: null,
      options: [
        { answer_id: "a1", text: "Japan", language: "en" },
        { answer_id: "a2", text: "river", language: "en" },
        { answer_id: "a3", text: "teacher", language: "en" },
        { answer_id: "a4", text: "water", language: "en" },
      ],
      idk_available: true,
      reportable: true,
      hint_blocks: [],
      content_type: "vocabulary",
      prompt_language: "ja",
      context_language: null,
      answer_language: "en",
      answer_script: "Latn",
      answer_role: "meaning",
    },
  },
};

const practiceDeck = (
  [
    ["シ", "shi", "Kana"], ["ツ", "tsu", "Kana"], ["あ", "a", "Hira"], ["い", "i", "Hira"],
    ["う", "u", "Hira"], ["え", "e", "Hira"], ["か", "ka", "Hira"], ["き", "ki", "Hira"],
    ["日本", "にほん", "Jpan"], ["学校", "がっこう", "Jpan"],
    ["山", "やま", "Jpan"], ["月", "つき", "Jpan"], ["食べる", "たべる", "Jpan"],
  ] as const
).map(([sign, clue, script]) => ({
  card_key: `card-${sign}`,
  learning_item_id: `item-${sign}`,
  content_type: "vocabulary",
  prompt: { text: sign, language: "ja", script },
  answer: {
    text: clue,
    language: script === "Jpan" ? "ja" : "ja-Latn",
    script: script === "Jpan" ? "Hira" : "Latn",
  },
  seen: true,
  confusable_group_ids: [],
}));

const strokeModel = (character: string) => {
  const model = (strokeFixture.models as Record<string, { version: number; strokes: number[][][] }>)[
    character
  ];
  if (model === undefined) throw new Error("no stroke data for this character");
  return model;
};

function session(type: "learn" | "quiz") {
  const question = type === "learn" ? learnQuestion : quizQuestion;
  return {
    id: `${type}-session`,
    profile_id: profile.profile_id,
    track_id: track.track_id,
    type,
    strategy: "default",
    status: "active",
    version: 1,
    current_position: 0,
    started_at_utc: now,
    last_activity_at_utc: now,
    completed_at_utc: null,
    question_count: 1,
    settings: {},
    items: [question],
    answers: [],
    current_question: question,
  };
}

const progressKind = new URLSearchParams(location.search).get("progress");

// `?orientation` gives the Profile settings, so that the questionnaire is offered.
const withOrientation = new URLSearchParams(location.search).has("orientation");
let orientationStored: Record<string, unknown> | null = null;
const orientationQuestions = [
  { id: "goal", kind: "choice", options: ["read", "write", "exam", "explore"], only_if: null },
  { id: "exam_date", kind: "date", options: [], only_if: { question: "goal", answers: ["exam"] } },
  { id: "time", kind: "choice", options: ["short", "medium", "long"], only_if: null },
  { id: "level", kind: "choice", options: ["beginner", "basics", "comfortable"], only_if: null },
];
const orientationSettings = (answers: Record<string, string>, applied: boolean) => [
  ...(answers.goal === undefined
    ? []
    : [
        {
          key: "learning_preferences.writing_cards",
          value: answers.goal === "write",
          current: applied ? answers.goal === "write" : null,
          because: "goal",
          status: applied ? "unchanged" : "apply",
          used_now: false,
        },
      ]),
  ...(answers.time === undefined
    ? []
    : [
        {
          key: "max_new_per_day_cards",
          value: 3,
          current: applied ? 3 : 8,
          because: "time",
          status: applied ? "unchanged" : "apply",
          used_now: true,
        },
        {
          key: "session_length_cards",
          value: 10,
          current: 12,
          because: "time",
          status: "kept",
          used_now: true,
        },
      ]),
];
const orientationState = () => ({
  child: false,
  table_version: 1,
  questions: orientationQuestions,
  stored: orientationStored,
  settings:
    orientationStored === null
      ? []
      : orientationSettings(orientationStored.answers as Record<string, string>, true),
  exam: null,
});

const hass = {
  locale: { language: "en-GB" },
  language: "en",
  fetchWithAuth: async (_path: string, init?: RequestInit) =>
    (init?.body as File).name === "broken.zip"
      ? Response.json({ message: "invalid archive" }, { status: 400 })
      : Response.json({ upload_token: (init?.body as File).name }, { status: 201 }),
  callWS: async (message: Record<string, unknown>) => {
    switch (message.type) {
      case "locklearn/bootstrap":
        return {
          frontend_protocol: 3,
          backend_version: "0.0.2",
          panel_path: "/locklearn",
          authenticated_user_id: "user-e2e",
          is_admin: true,
          personal_profile: { profile_id: profile.profile_id },
        };
      case "locklearn/profiles/list":
        return {
          items: [
            withOrientation
              ? {
                  ...profile,
                  settings:
                    orientationStored === null
                      ? {}
                      : { _locklearn_orientation: orientationStored },
                }
              : profile,
            otherProfile,
          ],
          cursor: null,
        };
      case "locklearn/orientation/get":
        return orientationState();
      case "locklearn/orientation/preview":
        return {
          answers: message.answers,
          orientation: "reading_and_writing",
          settings: orientationSettings(message.answers as Record<string, string>, false),
          suggest_level_test: false,
        };
      case "locklearn/orientation/apply":
        Object.assign(window, { __LOCKLEARN_E2E_ORIENTATION__: message });
        orientationStored = {
          answers: message.answers,
          orientation: "reading_and_writing",
          table_version: 1,
          answered_at_utc: now,
          update_available: false,
        };
        return orientationState();
      case "locklearn/practice/deck":
        return { items: practiceDeck };
      case "locklearn/reading/get":
        return {
          aid: "auto",
          fluent_kana: ["た", "へ", "る"],
          readings: {
            日本: [{ text: "日本", reading: "にほん" }],
            学校: [{ text: "学校", reading: "がっこう" }],
            山: [{ text: "山", reading: "やま" }],
            食べる: [{ text: "食", reading: "た" }, { text: "べる" }],
          },
        };
      case "locklearn/drawing/characters":
        return {
          items: [
            {
              character: "本",
              language: "ja",
              stroke_count: 5,
              seen: true,
              words: [
                { text: "日本", clue: { text: "にほん", language: "ja", script: "Hira" } },
              ],
            },
            {
              character: "一",
              language: "ja",
              stroke_count: 1,
              seen: false,
              words: [{ text: "一", clue: { text: "いち", language: "ja", script: "Hira" } }],
            },
          ],
        };
      case "locklearn/drawing/model":
        return { model: strokeModel(String(message.character)) };
      case "locklearn/drawing/evaluate": {
        const model = strokeModel(String(message.character));
        const strokes = message.strokes as number[][][];
        if (message.stroke_index !== undefined) {
          const index = Number(message.stroke_index);
          // Rough stand-in for the backend: the stroke must start near the model.
          const [x, y] = strokes[0][0];
          const [mx, my] = model.strokes[index][0];
          const accepted = Math.hypot(x - mx, y - my) < 0.15;
          return {
            verdict: {
              accepted,
              expected_index: index,
              matched_index: null,
              deviation: 0,
              defects: accepted
                ? []
                : [
                    {
                      kind: "misplaced",
                      severity: "major",
                      drawn_index: index,
                      model_index: index,
                      detail: "",
                    },
                  ],
            },
          };
        }
        const complete = strokes.length === model.strokes.length;
        return {
          model,
          result: {
            grade: complete ? "A" : "D",
            defects: complete
              ? []
              : [
                  {
                    kind: "missing_stroke",
                    severity: "major",
                    drawn_index: null,
                    model_index: model.strokes.length - 1,
                    detail: "",
                  },
                ],
            assignments: [],
            deviations: [],
            alignment: { scale: 1, dx: 0, dy: 0 },
            profile_id: "standard",
            evaluator_version: 1,
          },
        };
      }
      case "locklearn/dashboard/get":
        return {
          profile: {
            profile_id: String(message.profile_id),
            name: message.profile_id === otherProfile.profile_id ? otherProfile.name : profile.name,
            preset: profile.preset,
            timezone: profile.timezone,
          },
          generated_at_utc: now,
          streak: {
            days: 4,
            grace_days: 1,
            grace_days_used: 1,
            goal_fraction: 0.8,
            goal_minimum_cards: 1,
            today: { due_opening: 10, treated_due: 3, target: 8, status: "missed" },
          },
          tracks: message.profile_id === otherProfile.profile_id ? [] : [dashboardTrack, dashboardTrack2],
        };
      case "locklearn/tracks/list":
        return { items: message.profile_id === otherProfile.profile_id ? [] : [track, track2], cursor: null };
      case "locklearn/session/availability":
        return message.session_type === "quiz"
          ? {
              profile_id: profile.profile_id,
              track_id: String(message.track_id),
              session_type: "quiz",
              available_now: 1,
              focus_counts: { difficult: 0, to_work_on: 1, acquired: 0 },
              selected_cards: 5,
              introduced_cards: 2,
              new_cards: 3,
              due_now_total: 1,
              known_already_cards: 0,
              known_already_pending_verification: 0,
              suspended_cards: 0,
              buried_cards: 0,
              temporarily_blocked_cards: 1,
              prerequisite_blocked_cards: 0,
              session_capacity: 10,
              remaining_new_quota: 0,
              forceable_new: 0,
              forceable_early: 0,
              next_due_at_utc: "2026-09-27T02:10:00+00:00",
              next_available_at_utc: "2026-09-27T02:10:00+00:00",
              next_available_reason: "scheduled_step",
              blockers: [
                { code: "scheduled_step", count: 1, until_utc: "2026-09-27T02:10:00+00:00", forceable: false },
              ],
            }
          : {
              profile_id: profile.profile_id,
              track_id: String(message.track_id),
              session_type: "learn",
              available_now: 0,
              selected_cards: 5,
              introduced_cards: 2,
              new_cards: 3,
              due_now_total: 0,
              known_already_cards: 0,
              known_already_pending_verification: 0,
              suspended_cards: 0,
              buried_cards: 0,
              temporarily_blocked_cards: 2,
              prerequisite_blocked_cards: 0,
              session_capacity: 10,
              remaining_new_quota: 0,
              forceable_new: 3,
              forceable_early: 3,
              next_due_at_utc: "2026-09-27T02:10:00+00:00",
              next_available_at_utc: "2026-09-27T02:10:00+00:00",
              next_available_reason: "scheduled_step",
              blockers: [
                { code: "scheduled_step", count: 2, until_utc: "2026-09-27T02:10:00+00:00", forceable: true },
              ],
            };
      case "locklearn/calibration/followup/status":
        return { source_session_id: null, pending_count: 0, card_keys: [] };
      case "locklearn/reminders/ready/status":
        return {
          active: false,
          mode: String(message.mode),
          scheduled_for_utc: null,
          target_available: true,
        };
      case "locklearn/reminders/ready/arm":
        return {
          active: true,
          mode: String(message.mode),
          scheduled_for_utc: "2026-09-27T02:10:00+00:00",
          target_available: true,
        };
      case "locklearn/reminders/ready/cancel":
        return {
          active: false,
          mode: String(message.mode),
          scheduled_for_utc: null,
          target_available: true,
        };
      case "locklearn/session/start":
      case "locklearn/session/start_v04":
        return session(message.session_type === "quiz" || message.session_type === "calibration" ? "quiz" : "learn");
      case "locklearn/session/get":
        return session(String(message.session_id).startsWith("quiz") ? "quiz" : "learn");
      case "locklearn/session/answer":
      case "locklearn/session/answer_v04":
        return { ...session("learn"), version: 2 };
      case "locklearn/session/complete":
        return { ...session("learn"), status: "completed", current_question: null, version: 2 };
      case "locklearn/quiz/answer":
      case "locklearn/quiz/answer_v04":
        return {
          feedback: {
            format: "mcq",
            result: message.answer && (message.answer as Record<string, unknown>).selected_answer_id === "a1"
              ? "correct"
              : "wrong",
            immediate: true,
            reveal_correct_answer: true,
            correct_answer: "Japan",
            contrastive_feedback: null,
            selected_answer_id: (message.answer as Record<string, unknown>)?.selected_answer_id ?? null,
            selected_answer:
              quizQuestion.payload.quiz.options.find(
                (option) =>
                  option.answer_id ===
                  (message.answer as Record<string, unknown>)?.selected_answer_id,
              )?.text ?? null,
            reportable: true,
            hint_used: false,
          },
          session: {
            ...session("quiz"),
            version: 2,
            current_question: null,
            items: session("quiz").items.map((item) => ({ ...item, status: "answered" })),
          },
        };
      case "locklearn/exam/history":
        return { items: [], cursor: null };
      case "locklearn/exam/start":
        return { ...session("quiz"), id: "exam-session", type: "exam" };
      case "locklearn/exam/answer":
        return { ...session("quiz"), id: "exam-session", type: "exam", version: 2, current_question: null };
      case "locklearn/exam/finish":
        return {
          session: { ...session("quiz"), id: "exam-session", type: "exam", status: "completed" },
          result: {
            correct: 0,
            total: 1,
            percentage: 0,
            questions: [
              {
                question_id: "quiz-q1",
                prompt: "日本",
                context: null,
                given: "river",
                correct: "Japan",
                result: "wrong",
                prompt_language: "ja",
                context_language: null,
                given_language: "en",
                correct_language: "en",
              },
            ],
          },
        };
      case "locklearn/stats/get":
        return progressStats(progressKind, {
          profile_id: profile.profile_id,
          track_id: null,
          generated_at_utc: now,
          local_date: "2026-09-27",
          due_today: 2,
          due_forecast: [2, 0, 1, 0, 0, 0, 0].map((cards, index) => ({
            local_date: new Date(Date.UTC(2026, 8, 27 + index)).toISOString().slice(0, 10),
            cards,
          })),
          states: { new: 3, learning: 1, review: 2, relearning: 0, leech: 0 },
          latest_verified_retention: {
            result: "correct",
            retained: true,
            card_key: "card-e2e",
            created_at_utc: now,
            local_date: "2026-09-27",
          },
          recent_verified_accuracy: { correct: 8, total: 10, accuracy: 0.8, window_limit: 30 },
          mastery: { value: 0.72, card_count: 6, secondary_indicator: true },
          calibration: {
            window_days: 7,
            declared_known_cards: 2,
            later_verified_cards: 2,
            later_verified_correct: 1,
            later_verified_wrong: 1,
            later_verified_accuracy: 0.5,
            awaiting_verified_followup: 0,
          },
          streak: {
            days: 3,
            grace_days: 1,
            grace_days_used: 0,
            goal_fraction: 0.8,
            goal_minimum_cards: 1,
            today: { due_opening: 2, treated_due: 1, target: 2, status: "missed" },
          },
          confusions: [],
          daily: [],
        });
      case "locklearn/difficulties/list":
        return { items: progressDifficulties(progressKind, profile.profile_id) };
      case "locklearn/packs/list":
        return { items: [pack], cursor: null };
      case "locklearn/targets/list":
        return { items: notificationTargets, cursor: null };
      case "locklearn/targets/discover":
        return { items: [], cursor: null };
      case "locklearn/datasets/list":
        return { items: [dataset], cursor: null };
      case "locklearn/profiles/members":
        return [
          { ha_user_id: "user-1", name: "Camille", role: "owner" },
          { ha_user_id: "user-2", name: "Sacha", role: "viewer" },
        ];
      case "locklearn/profiles/import_apply":
        (globalThis as { __imports?: unknown[] }).__imports = [
          ...((globalThis as { __imports?: unknown[] }).__imports ?? []),
          message,
        ];
        return { profile_id: "imported" };
      case "locklearn/profiles/share_targets":
        return [{ ha_user_id: "user-3", name: "Alix" }];
      default:
        return {};
    }
  },
};

const panel = document.createElement("locklearn-panel") as HTMLElement & {
  hass?: typeof hass;
};
panel.hass = hass;
document.body.append(panel);

Object.assign(globalThis, { __LOCKLEARN_E2E_HASS__: hass });
