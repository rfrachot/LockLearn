import { expect, test, type Locator, type Page } from "@playwright/test";

import data from "../exercise-data.json" with { type: "json" };

type Views = (typeof data)["discount"]["en"];
type Lang = "en" | "fr";

const view = (page: Page, mode: "learn" | "quiz") => page.locator(`locklearn-${mode}-view`);

/** Puts an exercise of the engine in front of the fake Home Assistant. */
async function useExercise(page: Page, views: Views, language: Lang, start: "learn" | "quiz") {
  await page.evaluate(
    ({ views, language, start }) => {
      const hass = (window as unknown as {
        __LOCKLEARN_E2E_HASS__: {
          language: string;
          locale: { language: string };
          callWS: (message: Record<string, unknown>) => Promise<unknown>;
        };
      }).__LOCKLEARN_E2E_HASS__;
      const original = hass.callWS.bind(hass);
      const calls: Record<string, unknown>[] = [];
      Object.assign(window, { __CALLS__: calls });
      let state: Record<string, unknown> = {};
      const show = (exercise: unknown, progress: string, more: Record<string, unknown> = {}) => {
        const old = state.current_question as Record<string, unknown>;
        const question = {
          ...old,
          question_id: `q-${progress}`,
          payload: { selection: { content_type: "exercise", progress_state: progress }, exercise },
        };
        state = {
          ...state,
          current_question: question,
          items: [{ ...question, status: "presented" }],
          ...more,
        };
        return structuredClone(state);
      };
      hass.callWS = async (message) => {
        calls.push(message);
        switch (message.type) {
          case "locklearn/session/start":
          case "locklearn/session/start_v04":
            state = structuredClone(await original(message)) as Record<string, unknown>;
            return start === "learn" ? show(views.example, "new") : show(views.question, "review");
          case "locklearn/session/answer_v04":
            return show(views.question, "learning");
          case "locklearn/session/get":
            return structuredClone(state);
          case "locklearn/exercise/hint": {
            const progress = start === "learn" ? "learning" : "review";
            return show(views.hinted, progress);
          }
          case "locklearn/exercise/answer": {
            const answers = message.answers as Record<string, string>;
            const typed = Object.values(answers).map((item) => item.trim());
            const unread = Object.keys(answers).filter((id) => /[a-z]/i.test(answers[id]));
            if (unread.length > 0) {
              return { session: state, recorded: false, unrecognized_fields: unread };
            }
            const wrong = Object.keys(views.wrong).every(
              (id) => answers[id] === (views.wrong as Record<string, string>)[id],
            );
            const correction =
              typed.length === 0 ? views.unknown : wrong ? views.mistaken : views.correct;
            return {
              session: { ...state, version: 9, current_question: null, status: "completed" },
              recorded: true,
              correction,
            };
          }
          default:
            return original(message);
        }
      };
      hass.language = language;
      hass.locale = { ...hass.locale, language };
      const panel = document.querySelector("locklearn-panel") as unknown as { hass: unknown };
      panel.hass = { ...hass };
    },
    { views, language, start },
  );
}

const sent = (page: Page, type: string) =>
  page.evaluate(
    (wanted) =>
      (window as unknown as { __CALLS__: Record<string, unknown>[] }).__CALLS__.filter(
        (call) => call.type === wanted,
      ),
    type,
  );

const NAMES = {
  en: { learn: "Learn", nav: "Main navigation", start: "Continue now", other: "Try with other values", check: "Check my answers", idk: "I don’t know", hint: "Last hint", go: "Continue" },
  fr: { learn: "Apprendre", nav: "Navigation principale", start: "Continuer maintenant", other: "Essayer avec d’autres valeurs", check: "Vérifier mes réponses", idk: "Je ne sais pas", hint: "Dernier indice", go: "Continuer" },
} as const;

async function open(page: Page, language: Lang): Promise<Locator> {
  const names = NAMES[language];
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await useExercise(page, data.discount[language] as unknown as Views, language, "learn");
  await page
    .getByRole("navigation", { name: names.nav })
    .getByRole("button", { name: names.learn })
    .click();
  await view(page, "learn").getByRole("button", { name: names.start }).click();
  return view(page, "learn").locator("locklearn-exercise");
}

async function fits(page: Page): Promise<void> {
  // The card moves while it comes in: only its final place counts.
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}

for (const [language, width] of [
  ["en", 1280],
  ["fr", 375],
] as const) {
  test(`from the solved example to the correction, ${language} at ${width} px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 800 });
    const views = data.discount[language];
    const names = NAMES[language];
    const exercise = await open(page, language);

    // The example shows its answers; the question that follows does not.
    await expect(exercise.getByRole("heading", { name: views.example.title })).toBeVisible();
    await expect(exercise.getByRole("textbox")).toHaveCount(0);
    await fits(page);
    await exercise.getByRole("button", { name: names.other }).click();
    const fields = exercise.locator("input");
    await expect(fields).toHaveCount(3);
    await expect(fields.first()).toHaveAttribute("inputmode", "decimal");

    await exercise.getByRole("button", { name: names.hint }).click();
    await expect(exercise.locator(".notice")).toBeVisible();
    expect(await sent(page, "locklearn/exercise/hint")).toHaveLength(1);

    // An answer that cannot be read is given back, with the field to correct.
    await fields.nth(1).fill("abc");
    await exercise.getByRole("button", { name: names.check }).click();
    await expect(fields.nth(1)).toHaveAttribute("aria-invalid", "true");
    await expect(fields.nth(1)).toBeFocused();

    for (const [index, field] of views.question.fields.entries()) {
      await fields.nth(index).fill((views.wrong as Record<string, string>)[field.id]);
    }
    await page.keyboard.press("Enter");
    await expect(exercise.locator(".verdict h3")).toContainText("66");
    await expect(exercise.locator(".result")).toHaveCount(3);
    await expect(exercise.locator(".result.bad")).toHaveCount(1);
    await expect(exercise.locator(".result.bad")).toContainText(
      views.mistaken.grading.fields[1].message ?? "",
    );
    await fits(page);
    await page.screenshot({ path: info.outputPath(`correction-${language}.png`), fullPage: true });

    const [message] = (await sent(page, "locklearn/exercise/answer")).slice(-1);
    expect(message).toMatchObject({ answers: views.wrong, language });
    await exercise.getByRole("button", { name: names.go }).click();
    await expect(exercise).toHaveCount(0);
  });
}

test("a quiz asks an exercise and accepts that one does not know", async ({ page }) => {
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await useExercise(page, data["block-mass"].en as unknown as Views, "en", "quiz");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: "Review" })
    .click();
  await view(page, "quiz").getByRole("button", { name: "Start quiz" }).click();
  const exercise = view(page, "quiz").locator("locklearn-exercise");
  await expect(exercise.getByRole("button", { name: "Check my answers" })).toBeDisabled();
  await exercise.getByRole("button", { name: "I don’t know" }).click();
  await expect(exercise.locator(".verdict h3")).toContainText("Not recalled");
  await expect(exercise.locator(".result")).toHaveCount(2);
  await expect(exercise.getByText("Solution")).toBeVisible();
  await exercise.getByRole("button", { name: "Report this question" }).click();
  const [report] = await sent(page, "locklearn/content/report_question");
  expect(report).toMatchObject({ draw_id: "draw-question" });
});
