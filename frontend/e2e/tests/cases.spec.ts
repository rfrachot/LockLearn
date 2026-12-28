import { expect, test, type Locator, type Page } from "@playwright/test";

import data from "../case-data.json" with { type: "json" };

test.describe.configure({ mode: "parallel" });

type Lang = "en" | "fr";
type Views = (typeof data)["en"];
type Call = Record<string, unknown>;

const cases = (page: Page) => page.locator("locklearn-case-view");

/** Gives the first Track of the fake Home Assistant the case of the real service. */
async function open(page: Page, language: Lang, role = "owner"): Promise<void> {
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await page.evaluate(
    async ({ views, language, role }) => {
      const hass = (window as unknown as {
        __LOCKLEARN_E2E_HASS__: {
          language: string;
          locale: { language: string };
          callWS: (message: Call) => Promise<unknown>;
        };
      }).__LOCKLEARN_E2E_HASS__;
      const original = hass.callWS.bind(hass);
      const calls: Call[] = [];
      Object.assign(window, { __CALLS__: calls, __FAIL__: "" });
      type State = { attempt_id: string; questions: { key: string; draft: unknown }[] };
      const drafts: Record<string, unknown> = {};
      let state: State | undefined;
      const kept = (found: unknown): State => {
        const copy = structuredClone(found) as State;
        for (const question of copy.questions) {
          if (drafts[question.key] !== undefined) question.draft = drafts[question.key];
        }
        return copy;
      };
      hass.callWS = async (message) => {
        calls.push(message);
        const key = String(message.question_key);
        const fail = (window as unknown as { __FAIL__: string }).__FAIL__;
        if (fail !== "" && message.type === fail) {
          throw Object.assign(new Error("stale"), { code: "locklearn/stale_session" });
        }
        switch (message.type) {
          case "locklearn/dashboard/get": {
            const result = structuredClone(await original(message)) as { tracks: Call[] };
            result.tracks[0].has_cases = true;
            return result;
          }
          case "locklearn/case/list": {
            const list = structuredClone(views.list) as unknown as { cases: Call[] };
            const summary = {
              attempt_id: "attempt-1",
              started_at_utc: "",
              finished_at_utc: null,
              points: null,
              max_points: 12.5,
              written: Object.keys(drafts).length,
            };
            if (state !== undefined) list.cases[0].open = summary;
            if (role === "viewer") list.cases[0].last = { ...summary, points: 6.83 };
            return list;
          }
          case "locklearn/case/start":
            state = structuredClone(
              message.correction === "end" ? views.start_end : views.start,
            ) as unknown as State;
            return kept(state);
          case "locklearn/case/get":
            return role === "viewer" ? views.finished : kept(state ?? views.start);
          case "locklearn/case/save":
            drafts[key] = message.answers;
            return { saved_at_utc: "2026-12-28T09:00:00+00:00" };
          case "locklearn/case/hint":
            return kept(views.hinted);
          case "locklearn/case/reference":
            return views.reference;
          case "locklearn/case/answer":
            if ((message.answers as { boards?: string }).boards === "many") {
              return { case: kept(views.unread.case), unrecognized: views.unread.unrecognized };
            }
            state = (views.steps as unknown as Record<string, State>)[key];
            return { case: kept(state), unrecognized: {} };
          case "locklearn/case/finish":
            return { case: views.finished_end, unrecognized: {} };
          default:
            return original(message);
        }
      };
      hass.language = language;
      hass.locale = { ...hass.locale, language };
      const panel = document.querySelector("locklearn-panel") as unknown as {
        hass: unknown;
        profiles: { role: string }[];
        loadDashboard: () => Promise<void>;
      };
      panel.hass = { ...hass };
      panel.profiles = panel.profiles.map((profile) => ({ ...profile, role }));
      await panel.loadDashboard();
    },
    { views: data[language] as unknown as Views, language, role },
  );
  const fr = language === "fr";
  await page
    .getByRole("navigation", { name: fr ? "Navigation principale" : "Main navigation" })
    .getByRole("button", { name: fr ? "Réviser" : "Review" })
    .click();
  await page
    .getByRole("navigation", { name: fr ? "Façons de réviser" : "Ways to review" })
    .getByRole("button", { name: fr ? "Cas" : "Cases" })
    .click();
}

const sent = (page: Page, type: string) =>
  page.evaluate(
    (wanted) =>
      (window as unknown as { __CALLS__: Call[] }).__CALLS__.filter((call) => call.type === wanted),
    type,
  );

async function fits(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}

type Row = { key: string; left?: string; right?: string };

/** Types the numbers of a question, and the lines of its balanced table. */
async function fill(exercise: Locator, answers: Record<string, unknown>): Promise<void> {
  for (const [name, value] of Object.entries(answers)) {
    if (typeof value === "string") {
      await exercise.locator(`#field-${name}`).fill(value);
      continue;
    }
    const table = exercise.locator("ll-balance-table");
    const { keyboard } = exercise.page();
    await table.locator("#cell-0-key").focus();
    for (const [index, row] of (value as Row[]).entries()) {
      await keyboard.type(row.key);
      await expect(table.getByRole("option").first()).toContainText(row.key);
      await keyboard.press("Enter");
      await expect(table.locator(`#cell-${index}-left`)).toBeFocused();
      if (row.left === undefined) await keyboard.press("Enter");
      await keyboard.type(String(row.left ?? row.right));
      if (index + 1 < (value as Row[]).length) {
        await keyboard.press("Enter");
        await expect(table.locator(`#cell-${index + 1}-key`)).toBeFocused();
      }
    }
  }
}

for (const [language, width] of [
  ["en", 1280],
  ["fr", 375],
] as const) {
  test(`a case is worked through, ${language} at ${width} px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, language);
    const fr = language === "fr";
    const views = data[language];
    const view = cases(page);
    const shot = (name: string) =>
      page.screenshot({ path: info.outputPath(`${name}-${language}.png`), fullPage: true });
    await expect(view.getByRole("heading", { name: views.list.cases[0].title })).toBeVisible();
    await fits(page);
    await shot("list");
    await view.getByRole("button", { name: fr ? "Commencer" : "Start" }).click();

    const exercise = view.locator("locklearn-exercise");
    const papers = view.locator(".desk .papers");
    const check = view.getByRole("button", { name: fr ? "Vérifier" : "Check my answers" });
    const next = view.getByRole("button", { name: fr ? "Question suivante" : "Next question" });
    // The statement is there to read first, on a phone too.
    await expect(papers).toBeVisible();
    await expect(exercise.getByText(fr ? "Entraînement" : "Practice")).toBeVisible();
    await fits(page);
    await shot("question-0");
    await fill(exercise, { boards: "many" });
    await check.click();
    await expect(exercise.locator("#field-boards")).toBeFocused();
    await fill(exercise, views.given.boards);
    await check.click();
    await expect(exercise.locator(".verdict h3")).toBeFocused();
    await fits(page);
    await shot("corrected-0");
    await next.click();

    for (const [index, key] of (["bill", "weights", "delivery"] as const).entries()) {
      await expect(exercise.getByRole("heading", { level: 2 })).toHaveText(
        views.start.questions[index + 1].exercise.title,
      );
      if (fr) {
        // A phone keeps the papers one touch away, over the answers.
        await expect(papers).toBeHidden();
        await view.getByRole("button", { name: "Documents" }).click();
        const sheet = view.getByRole("dialog");
        await expect(sheet).toBeVisible();
        if (index === 0) {
          await view.locator("ll-sheet summary").nth(1).click();
          await page.screenshot({ path: info.outputPath("papers-fr.png") });
        }
        await page.keyboard.press("Escape");
        await expect(sheet).toHaveCount(0);
      } else {
        await expect(papers).toBeVisible();
      }
      if (key === "delivery") {
        await exercise.getByRole("button", { name: fr ? "Je ne sais pas" : /know/ }).click();
      } else {
        await fill(exercise, views.given[key]);
        await fits(page);
        await shot(`question-${index + 1}`);
        await check.click();
      }
      await expect(exercise.locator(".verdict h3")).toBeFocused();
      await fits(page);
      await shot(`corrected-${index + 1}`);
      if (key !== "delivery") await next.click();
    }
    const answers = await sent(page, "locklearn/case/answer");
    expect(answers.at(1)?.answers).toEqual(views.given.boards);
    expect(answers.at(2)?.answers).toEqual(views.given.bill);
    expect(answers.at(3)?.answers).toEqual(views.given.weights);
    expect(answers.at(4)?.answers).toEqual({});
    await expect(view.locator(".total")).toBeVisible();
    await view.locator(".total").scrollIntoViewIfNeeded();
    await view
      .getByRole("button", { name: fr ? "Refaire avec d’autres valeurs" : "Again with other values" })
      .click();
    await expect(view.locator(".total")).toHaveCount(0);
    expect(await sent(page, "locklearn/case/start")).toHaveLength(2);
  });
}

test("what is typed is kept, and found again", async ({ page }) => {
  await open(page, "en");
  const view = cases(page);
  await view.getByRole("button", { name: "Start" }).click();
  await view.getByRole("button", { name: "Question 2" }).click();
  await expect(view.getByText("corrected after the ones before it")).toBeVisible();
  await expect(view.getByRole("button", { name: "Check my answers" })).toHaveCount(0);
  await view.locator("#field-gross").fill("12.5");
  await expect(view.getByText("Saved", { exact: true })).toBeVisible();
  // Leaving at once does not wait for the timer.
  await view.locator("#field-net").fill("9");
  await view.getByRole("button", { name: /Case studies/ }).click();
  await expect(view.getByText("Under way: 1 of 4 questions written")).toBeVisible();
  const saved = await sent(page, "locklearn/case/save");
  expect(saved.at(-1)).toMatchObject({
    question_key: "bill",
    answers: { gross: "12.5", net: "9" },
  });
  await view.getByRole("button", { name: "Resume" }).click();
  await view.getByRole("button", { name: "Question 2" }).click();
  await expect(view.locator("#field-net")).toHaveValue("9");
  await view.getByRole("button", { name: /Case studies/ }).click();
  await view.getByRole("button", { name: "Start over with other values" }).click();
  await expect(view.getByText("will not be corrected")).toBeVisible();
  await view.getByRole("button", { name: "Start over with other values" }).click();
  await expect(view.locator("locklearn-exercise")).toBeVisible();
  expect((await sent(page, "locklearn/case/start")).at(-1)).toMatchObject({ restart: true });
});

test("everything can wait for the end", async ({ page }, info) => {
  await open(page, "en");
  const view = cases(page);
  await view.locator("select").selectOption("end");
  await view.getByRole("button", { name: "Start" }).click();
  await view.locator("#field-boards").fill(data.en.right_end.boards.boards);
  await view.getByRole("button", { name: "Question 4" }).click();
  await view.getByRole("button", { name: "Finish the case" }).click();
  await expect(view.getByText("3 questions have no answer.")).toBeVisible();
  await page.screenshot({ path: info.outputPath("finish.png"), fullPage: true });
  await view.getByRole("button", { name: "Finish and correct" }).click();
  await expect(view.locator(".total")).toHaveText("12.5 of 12.5 points");
  expect(await sent(page, "locklearn/case/save")).toHaveLength(1);
  expect(await sent(page, "locklearn/case/answer")).toHaveLength(0);
});

test("another device answered first", async ({ page }) => {
  await open(page, "en");
  const view = cases(page);
  await view.getByRole("button", { name: "Start" }).click();
  await view.locator("#field-boards").fill("3");
  await page.evaluate(() => {
    (window as unknown as { __FAIL__: string }).__FAIL__ = "locklearn/case/answer";
  });
  await view.getByRole("button", { name: "Check my answers" }).click();
  await expect(view.getByRole("alert")).toContainText("changed on another device");
});

test("someone who may only look reads the last correction", async ({ page }) => {
  await open(page, "en", "viewer");
  const view = cases(page);
  await expect(view.getByRole("button", { name: "Start" })).toHaveCount(0);
  await view.getByRole("button", { name: "Read the last correction" }).click();
  await expect(view.locator(".total")).toBeVisible();
  await expect(view.getByRole("button", { name: "Again with other values" })).toHaveCount(0);
});
