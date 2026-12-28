import { expect, test, type Locator, type Page } from "@playwright/test";

import data from "../paper-data.json" with { type: "json" };

test.describe.configure({ mode: "parallel" });

type Lang = "en" | "fr";
type Views = (typeof data)["en"];
type Call = Record<string, unknown>;

const exams = (page: Page) => page.locator("locklearn-paper-view");

/** Gives the first Track of the fake Home Assistant the exam of the real service. */
async function open(page: Page, language: Lang, options: { seconds?: number } = {}): Promise<void> {
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await page.evaluate(
    async ({ views, language, seconds }) => {
      const hass = (window as unknown as {
        __LOCKLEARN_E2E_HASS__: {
          language: string;
          locale: { language: string };
          callWS: (message: Call) => Promise<unknown>;
        };
      }).__LOCKLEARN_E2E_HASS__;
      const original = hass.callWS.bind(hass);
      const calls: Call[] = [];
      Object.assign(window, { __CALLS__: calls });
      const drafts: Record<string, unknown> = {};
      let end = 0;
      let done = false;
      const current = () => {
        if (done || (end > 0 && Date.now() > end + 1000)) {
          return { ...views.finished, end_reason: done ? "handed_in" : "time_up" };
        }
        const state = structuredClone(views.start) as unknown as {
          remaining_seconds: number;
          parts: { questions: { key: string; draft: unknown }[] }[];
        };
        state.remaining_seconds = Math.max(0, (end - Date.now()) / 1000);
        for (const [part, item] of state.parts.entries()) {
          for (const question of item.questions) {
            question.draft = drafts[`${part}/${question.key}`] ?? {};
          }
        }
        return state;
      };
      hass.callWS = async (message) => {
        calls.push(message);
        switch (message.type) {
          case "locklearn/dashboard/get": {
            const result = structuredClone(await original(message)) as { tracks: Call[] };
            result.tracks[0].has_exam_papers = true;
            return result;
          }
          case "locklearn/exam_paper/list": {
            if (done) return views.listed_after;
            const list = structuredClone(views.list) as unknown as { papers: Call[] };
            if (end > 0) {
              list.papers[0].open = { ...views.start, ends_at_utc: new Date(end).toISOString() };
            }
            return list;
          }
          case "locklearn/exam_paper/start":
            end = Date.now() + (seconds ?? 2700) * 1000;
            return current();
          case "locklearn/exam_paper/get":
            return current();
          case "locklearn/exam_paper/save":
            drafts[`${String(message.part)}/${String(message.question_key)}`] = message.answers;
            return { saved_at_utc: "2026-12-28T09:00:00+00:00" };
          case "locklearn/exam_paper/reference":
            return views.reference;
          case "locklearn/exam_paper/finish": {
            const unread = JSON.stringify(drafts).includes("many") && message.force !== true;
            if (unread) return { exam: current(), unrecognized: views.unread.unrecognized };
            done = true;
            return { exam: current(), unrecognized: [] };
          }
          default:
            return original(message);
        }
      };
      hass.language = language;
      hass.locale = { ...hass.locale, language };
      const panel = document.querySelector("locklearn-panel") as unknown as {
        hass: unknown;
        loadDashboard: () => Promise<void>;
      };
      panel.hass = { ...hass };
      await panel.loadDashboard();
    },
    { views: data[language] as unknown as Views, language, seconds: options.seconds },
  );
  const fr = language === "fr";
  await page
    .getByRole("navigation", { name: fr ? "Navigation principale" : "Main navigation" })
    .getByRole("button", { name: fr ? "Réviser" : "Review" })
    .click();
  await page
    .getByRole("navigation", { name: fr ? "Façons de réviser" : "Ways to review" })
    .getByRole("button", { name: fr ? "Examen" : "Exam" })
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

const field = (view: Locator, name: string) => view.locator(`#field-${name}`);

for (const [language, width] of [
  ["en", 1280],
  ["fr", 375],
] as const) {
  test(`an exam from the clock to the review, ${language} at ${width} px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, language);
    const fr = language === "fr";
    const views = data[language];
    const view = exams(page);
    const shot = (name: string) =>
      page.screenshot({ path: info.outputPath(`${name}-${language}.png`), fullPage: true });
    const button = (name: string) => view.getByRole("button", { name, exact: true });
    // The other kind of exam is still there, under this one.
    await expect(page.locator("locklearn-exam-view h1")).toBeVisible();
    await button(fr ? "Passer cet examen" : "Sit this exam").click();
    await expect(view.getByRole("alert")).toContainText("45");
    await fits(page);
    await shot("list");
    await button(fr ? "Lancer le chronomètre" : "Start the clock").click();
    await expect(page.locator("locklearn-exam-view h1")).toBeHidden();
    await expect(view.getByRole("timer")).toHaveText(/^4[45]:\d\d$/);
    await expect(button(fr ? "Vérifier mes réponses" : "Check my answers")).toHaveCount(0);

    await field(view, "boards").fill(views.given[0].boards!.boards);
    await fits(page);
    await shot("part-0");
    await button(fr ? "Question suivante" : "Next question").click();
    // No help during an exam, although this question has a hint.
    await expect(view.getByRole("button", { name: fr ? /indice/i : /hint/i })).toHaveCount(0);
    await button(fr ? "Dossier 2" : "Part 2").click();
    await expect(field(view, "visitors")).toBeVisible();
    await field(view, "visitors").fill("many");
    await button(fr ? "Dossier 1" : "Part 1").click();
    await expect(field(view, "boards")).toHaveValue(views.given[0].boards!.boards);

    await button(fr ? "Rendre la copie" : "Hand in").click();
    await expect(view.getByText(fr ? "4 questions n’ont pas" : "4 questions have no")).toBeVisible();
    await button(fr ? "Rendre maintenant" : "Hand in now").click();
    // What cannot be read is shown in its place, before anything is recorded.
    await expect(field(view, "visitors")).toBeFocused();
    await expect(view.getByText(fr ? "ne sont pas lisibles" : "cannot be read")).toBeVisible();
    await fits(page);
    await shot("unread");
    await button(fr ? "Corriger d’abord" : "Correct it first").click();
    await field(view, "visitors").fill("80");
    await button(fr ? "Rendre la copie" : "Hand in").click();
    await button(fr ? "Rendre maintenant" : "Hand in now").click();

    await expect(view.locator(".total")).toContainText(fr ? "sur 20" : "out of 20");
    await expect(view.locator("ll-card .option")).toHaveCount(3);
    await expect(view.getByRole("timer")).toHaveCount(0);
    await fits(page);
    await shot("result");
    await view.locator("ll-card .option").first().click();
    await expect(view.locator("locklearn-exercise .verdict")).toBeVisible();
    // The result stays above: the question itself comes into sight.
    await expect(view.locator("locklearn-exercise h2, locklearn-exercise h3").first()).toBeInViewport();
    await expect(view.getByText(fr ? "Indices utilisés" : "Hints used")).toHaveCount(0);
    await fits(page);
    await shot("review");
    await view.getByRole("button", { name: fr ? /‹ Examens/ : /‹ Exams/ }).click();
    await expect(view.getByText(fr ? "Derniers résultats" : "Last results")).toBeVisible();
    await expect(page.locator("locklearn-exam-view h1")).toBeVisible();
    await shot("after");
    const [first] = await sent(page, "locklearn/exam_paper/start");
    expect(first).toMatchObject({ labels: true, language });
  });
}

test("the end of the time closes the exam by itself", async ({ page }, info) => {
  await open(page, "en", { seconds: 4 });
  const view = exams(page);
  await view.getByRole("button", { name: "Sit this exam" }).click();
  await view.getByText("Show the names behind the numbers").click();
  await view.getByRole("button", { name: "Start the clock" }).click();
  await expect(view.getByText("Less than one minute left.")).toBeAttached();
  await field(view, "boards").fill("7");
  await expect(view.getByText("The time is up.")).toBeVisible();
  await expect(field(view, "boards")).toBeDisabled();
  await page.screenshot({ path: info.outputPath("time-up.png"), fullPage: true });
  await expect(view.getByText("Ended when the time was up.")).toBeVisible({ timeout: 10_000 });
  expect((await sent(page, "locklearn/exam_paper/save")).at(-1)).toMatchObject({
    part: 0,
    question_key: "boards",
    answers: { boards: "7" },
  });
  expect((await sent(page, "locklearn/exam_paper/start"))[0]).toMatchObject({ labels: false });
});

test("an exam goes on after leaving the page", async ({ page }) => {
  await open(page, "en");
  const view = exams(page);
  await view.getByRole("button", { name: "Sit this exam" }).click();
  await view.getByRole("button", { name: "Start the clock" }).click();
  await field(view, "boards").fill("7");
  await view.getByRole("button", { name: /Leave/ }).click();
  await expect(view.getByText("Under way until")).toBeVisible();
  await view.getByRole("button", { name: "Go back to the exam" }).click();
  await expect(field(view, "boards")).toHaveValue("7");
  await expect(view.getByRole("timer")).toHaveText(/^4[45]:/);
});
