import { expect, test, type Locator, type Page } from "@playwright/test";

import data from "../exercise-data.json" with { type: "json" };
import lessons from "../lesson-data.json" with { type: "json" };

test.describe.configure({ mode: "parallel" });

type Views = (typeof data)["discount"]["en"];
type Lang = "en" | "fr";

const view = (page: Page, mode: "learn" | "quiz") => page.locator(`locklearn-${mode}-view`);

/** Puts an exercise of the engine in front of the fake Home Assistant. */
async function useExercise(page: Page, views: Views, language: Lang, start: "learn" | "quiz") {
  await page.evaluate(
    ({ views, language, start, lesson }) => {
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
          case "locklearn/lesson/for_item":
            return { sections: lesson.for_block_mass };
          case "locklearn/lesson/section":
            return (lesson.sections as Record<string, unknown>)[String(message.section_id)];
          case "locklearn/exercise/reference":
            return Object.values(views.references)[0];
          case "locklearn/exercise/hint": {
            const progress = start === "learn" ? "learning" : "review";
            return show(views.hinted, progress);
          }
          case "locklearn/exercise/answer": {
            const answers = message.answers as Record<string, unknown>;
            const numbers = views.question.fields.filter((field) => field.type === "number");
            const unread = numbers
              .map((field) => field.id)
              .filter((id) => /[a-z]/i.test(String(answers[id] ?? "")));
            for (const field of views.question.fields as { id: string; type: string }[]) {
              const rows = field.type === "balanced_table" ? answers[field.id] : undefined;
              if (Array.isArray(rows) && rows.some((row) => !row.key)) unread.push(field.id);
            }
            if (unread.length > 0) {
              return { session: state, recorded: false, unrecognized_fields: unread };
            }
            const sorted = (value: unknown): unknown =>
              Array.isArray(value)
                ? value.map(sorted)
                : typeof value === "object" && value !== null
                  ? Object.entries(value)
                      .sort(([a], [b]) => (a < b ? -1 : 1))
                      .map(([key, item]) => [key, sorted(item)])
                  : value;
            const same = (other: unknown) =>
              JSON.stringify(sorted(answers)) === JSON.stringify(sorted(other));
            const wrong = Object.keys(views.wrong).length > 0 && same(views.wrong);
            const correction =
              Object.keys(answers).length === 0 ? views.unknown : wrong ? views.mistaken : views.correct;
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
    { views, language, start, lesson: lessons[language] },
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

async function open(
  page: Page,
  language: Lang,
  views = data.discount[language] as unknown as Views,
): Promise<Locator> {
  const names = NAMES[language];
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await useExercise(page, views, language, "learn");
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

test("a quiz asks an exercise and accepts that one does not know", async ({ page }, info) => {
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

  // The lesson opens over the correction, which is still there afterwards.
  const [section] = lessons.en.for_block_mass;
  await exercise.getByRole("button", { name: section.title }).click();
  const sheet = exercise.getByRole("dialog");
  await expect(sheet.getByRole("heading", { name: section.title })).toBeVisible();
  await expect(exercise.locator("locklearn-lesson-section .course > *").first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("lesson-over-quiz.png") });
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(exercise.locator(".verdict h3")).toContainText("Not recalled");
  await exercise.getByRole("button", { name: "Report this question" }).click();
  const [report] = await sent(page, "locklearn/content/report_question");
  expect(report).toMatchObject({ draw_id: "draw-question" });
});

interface Item {
  id: string;
  content: { type: string; text?: string; value?: string }[];
}
interface Field {
  id: string;
  type: string;
  multiple?: boolean;
  placed?: boolean;
  options?: Item[];
  lines?: Item[];
  items?: Item[];
  left?: Item[];
  right?: Item[];
}
type Group = { left: string[]; right: string[] };

/** Answers one field the way a person does, with the keyboard for the order. */
async function fill(exercise: Locator, field: Field, answer: unknown): Promise<void> {
  const control = exercise.locator(`#field-${field.id}`);
  if (field.type === "number" || field.type === "text") {
    await control.fill(answer as string);
  } else if (field.type === "choice" && field.placed === true) {
    await control.selectOption((answer as string[])[0]);
  } else if (field.type === "choice" || field.type === "spot_error") {
    const marks = exercise.locator(`input[name="field-${field.id}"]`);
    for (const id of answer as string[]) await marks.nth(Number(id) - 1).check();
  } else if (field.type === "match") {
    const pairs = answer as Record<string, string>;
    const selects = exercise.locator(".pairs select");
    for (const [index, item] of (field.left ?? []).entries()) {
      await selects.nth(index).selectOption(pairs[item.id]);
    }
  } else if (field.type === "order") {
    const order = (field.items ?? []).map((item) => item.id);
    const wanted = answer as string[];
    for (const [place, id] of wanted.entries()) {
      const up = exercise.locator(`#move-${field.id}-${id}-up`);
      if (order.indexOf(id) > place) await up.focus();
      while (order.indexOf(id) > place) {
        const from = order.indexOf(id);
        order.splice(from, 1);
        order.splice(from - 1, 0, id);
        await exercise.page().keyboard.press("Enter");
        await expect(exercise.locator(".sortable li").nth(from - 1)).toContainText(String(from));
        await expect(
          exercise.locator(`#move-${field.id}-${id}-${from === 1 ? "down" : "up"}`),
        ).toBeFocused();
      }
    }
  } else if (field.type === "balanced_table") {
    // The whole table from the keyboard: Enter goes on, and adds the rows that are missing.
    const { keyboard } = exercise.page();
    const rows = answer as { key: string; left?: string; right?: string }[];
    await control.locator("#cell-0-key").focus();
    for (const [index, row] of rows.entries()) {
      await expect(control.locator(`#cell-${index}-key`)).toBeFocused();
      await keyboard.type(row.key);
      await expect(control.getByRole("option").first()).toContainText(row.key);
      await keyboard.press("Enter");
      await expect(control.locator(`#cell-${index}-left`)).toBeFocused();
      if (row.left === undefined) await keyboard.press("Enter");
      await keyboard.type(row.left ?? row.right ?? "");
      if (index + 1 < rows.length) await keyboard.press("Enter");
    }
    await expect(control.locator(".line")).toHaveCount(rows.length);
  } else if (field.type === "reconcile") {
    for (const group of answer as Group[]) {
      for (const [index, side] of (["left", "right"] as const).entries()) {
        const free = exercise.locator(".sides > div").nth(index);
        for (const id of group[side]) {
          const item = (field[side] ?? []).find((entry) => entry.id === id);
          await free
            .locator("label")
            .filter({ hasText: new RegExp(`^\\s*${item?.content[0].value}\\s`) })
            .locator("input")
            .check();
        }
      }
      await control.click();
    }
  }
}

const KINDS = [
  "mass-balance",
  "order-table",
  "average-speed",
  "which-unit",
  "shortest-first",
  "mean-or-median",
  "find-the-slip",
  "bags-and-scale",
] as const;

for (const [language, width] of [
  ["en", 1280],
  ["fr", 375],
] as const) {
  for (const kind of KINDS) {
    test(`${kind}, ${language} at ${width} px`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 800 });
      const views = data[kind][language] as unknown as Views;
      const names = NAMES[language];
      const fields = views.question.fields as unknown as Field[];
      for (const [name, answers] of [
        ["right", views.right],
        ["wrong", views.wrong],
      ] as const) {
        const exercise = await open(page, language, views);
        await expect(exercise.getByRole("heading", { name: views.example.title })).toBeVisible();
        await fits(page);
        await page.screenshot({ path: info.outputPath(`${kind}-example.png`), fullPage: true });
        await exercise.getByRole("button", { name: names.other }).click();
        await expect(exercise.getByRole("button", { name: names.check })).toBeDisabled();
        await fits(page);
        for (const field of fields) {
          await fill(exercise, field, (answers as Record<string, unknown>)[field.id]);
        }
        await fits(page);
        await page.screenshot({ path: info.outputPath(`${kind}-${name}.png`), fullPage: true });
        await exercise.getByRole("button", { name: names.check }).click();
        await expect(exercise.locator(".verdict h3")).toBeVisible();
        const slips = exercise.locator(".result.bad, .result.rest");
        if (name === "right") await expect(slips).toHaveCount(0);
        else if (kind === "mass-balance") await expect(slips).toHaveCount(1);
        const [message] = (await sent(page, "locklearn/exercise/answer")).slice(-1);
        const given = message.answers as Record<string, unknown>;
        for (const field of fields) {
          const wanted = (answers as Record<string, unknown>)[field.id];
          if (field.type !== "reconcile") expect(given[field.id]).toEqual(wanted);
          else expect(given[field.id]).toHaveLength((wanted as Group[]).length);
        }
        await fits(page);
        await page.screenshot({
          path: info.outputPath(`${kind}-${name}-corrected.png`),
          fullPage: true,
        });
      }
    });
  }
}

test("a balanced table finds keys by name and says which rows are not whole", async ({
  page,
}, info) => {
  const views = data["mass-balance"].en as unknown as Views;
  const exercise = await open(page, "en", views);
  await exercise.getByRole("button", { name: NAMES.en.other }).click();
  const table = exercise.locator("ll-balance-table");
  const key = table.getByRole("combobox").first();
  await key.fill("hing");
  await expect(table.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(key).toHaveValue("202");
  await expect(table.locator("#label-0")).toHaveText("Hinges");

  // A key only begun is kept as typed, unless one is chosen.
  await key.fill("10");
  await key.fill("1");
  await page.screenshot({ path: info.outputPath("search.png"), fullPage: true });
  await page.keyboard.press("Enter");
  await expect(key).toHaveValue("1");
  await key.fill("1");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(key).toHaveValue("101");

  await table.locator("#cell-0-left").fill("0.1");
  await table.locator("#cell-1-right").fill("0.3");
  await expect(table.getByRole("status")).toContainText("0.2 kg");
  await table.getByRole("button", { name: "Add a row" }).click();
  await expect(table.locator("#cell-2-key")).toBeFocused();
  await table.getByRole("button", { name: "Remove row 3" }).click();
  await expect(table.locator(".line")).toHaveCount(2);

  await exercise.getByRole("button", { name: NAMES.en.check }).click();
  await expect(table.locator("#cell-1-key")).toHaveAttribute("aria-invalid", "true");
  await expect(table.locator("#cell-1-key")).toBeFocused();
  await expect(table.locator("#cell-0-key")).toHaveAttribute("aria-invalid", "false");
  await page.screenshot({ path: info.outputPath("unread.png"), fullPage: true });
});
