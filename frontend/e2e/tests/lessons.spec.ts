import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import data from "../lesson-data.json" with { type: "json" };

test.describe.configure({ mode: "parallel" });

type Lang = "en" | "fr";
type Views = (typeof data)["en"];
type Call = Record<string, unknown>;

const PICTURE = readFileSync(
  fileURLToPath(new URL("../../../datasets/src/exercise_demo/perimeter.svg", import.meta.url)),
);

const lessons = (page: Page) => page.locator("locklearn-lesson-view");

/** Gives the first Track of the fake Home Assistant the lessons of the real service. */
async function open(page: Page, language: Lang, role = "owner"): Promise<void> {
  await page.route("**/api/locklearn/asset/**", (route) =>
    route.fulfill({ contentType: "image/svg+xml", body: PICTURE }),
  );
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
      Object.assign(window, { __CALLS__: calls });
      const progress: Record<string, { position: number; read: boolean }> = {};
      let last: string | undefined;
      hass.callWS = async (message) => {
        calls.push(message);
        const id = String(message.section_id);
        switch (message.type) {
          case "auth/sign_path":
            return { path: `${String(message.path)}?authSig=e2e` };
          case "locklearn/dashboard/get": {
            const result = structuredClone(await original(message)) as { tracks: Call[] };
            result.tracks[0].has_lessons = true;
            return result;
          }
          case "locklearn/lesson/list": {
            const overview = structuredClone(views.overview) as unknown as {
              lessons: { sections: { section_id: string; title: string; read: boolean }[] }[];
              resume: unknown;
            };
            for (const section of overview.lessons.flatMap((item) => item.sections)) {
              section.read = progress[section.section_id]?.read ?? false;
              if (section.section_id === last) overview.resume = section;
            }
            return overview;
          }
          case "locklearn/lesson/section":
            return {
              ...structuredClone((views.sections as Record<string, object>)[id]),
              ...progress[id],
            };
          case "locklearn/lesson/progress":
            last = id;
            progress[id] = {
              position: Number(message.position),
              read: message.read === true || (progress[id]?.read ?? false),
            };
            return { saved: true };
          case "locklearn/lesson/search":
            return { results: message.query === views.query ? views.results : [] };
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
    .getByRole("button", { name: fr ? "Apprendre" : "Learn" })
    .click();
  await page
    .getByRole("navigation", { name: fr ? "Façons d’apprendre" : "Ways to learn" })
    .getByRole("button", { name: fr ? "Leçons" : "Lessons" })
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

for (const [language, width] of [
  ["en", 1280],
  ["fr", 375],
] as const) {
  test(`every section is read in order, ${language} at ${width} px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, language);
    const fr = language === "fr";
    const views = data[language];
    const view = lessons(page);
    const all = views.overview.lessons.flatMap((item) => item.sections);
    await expect(view.locator(".row")).toHaveCount(all.length);
    await expect(view.getByText(fr ? "Édition 2026" : "Edition 2026")).toBeVisible();
    await fits(page);
    await page.screenshot({ path: info.outputPath(`contents-${language}.png`), fullPage: true });

    await view.getByRole("button", { name: all[0].title }).click();
    for (const [index, section] of all.entries()) {
      const title = view.getByRole("heading", { name: section.title, exact: true }).first();
      await expect(title).toBeFocused();
      await expect(view.locator(".course > *").first()).toBeVisible();
      await fits(page);
      await page.screenshot({
        path: info.outputPath(`section-${index}-${language}.png`),
        fullPage: true,
      });
      await view.locator(".turn").getByRole("button").last().click();
    }
    // Back to the contents: each section now says that it was read.
    await expect(view.locator(".row .read")).toHaveCount(all.length);
    const saved = await sent(page, "locklearn/lesson/progress");
    expect(saved.filter((call) => call.read === true).map((call) => call.section_id)).toEqual(
      all.map((section) => section.section_id),
    );

    await view.locator("summary").click();
    await expect(view.locator("details")).toContainText(views.overview.ended[0].replacement ?? "-");

    // Two parts of a word, no accent: the server answers, the panel shows.
    await view.locator('input[type="search"]').fill(views.query);
    await expect(view.locator(".results li")).toHaveCount(views.results.length);
    await fits(page);
    await page.screenshot({ path: info.outputPath(`search-${language}.png`), fullPage: true });
    await view.locator('input[type="search"]').fill("zzz");
    await expect(view.getByRole("status")).toContainText(fr ? "Rien trouvé" : "Nothing found");
  });
}

test("reading starts again where it stopped", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await open(page, "en");
  const view = lessons(page);
  const [first] = data.en.overview.lessons[0].sections;
  await view.getByRole("button", { name: first.title }).click();
  const blocks = view.locator(".course > *");
  const count = await blocks.count();
  await expect(blocks.first()).toBeVisible();
  await blocks.nth(count - 2).evaluate((block) => block.scrollIntoView());
  const place = async () => {
    const calls = await sent(page, "locklearn/lesson/progress");
    return Number(calls.at(-1)?.position);
  };
  await expect.poll(place).toBeGreaterThan(0.3);

  await view.getByRole("button", { name: "Contents" }).click();
  await expect(view.getByText("Where you stopped")).toBeVisible();
  await view.getByRole("button", { name: "Continue reading" }).click();
  await expect(blocks.nth(count - 2)).toBeInViewport();
  await expect(blocks.first()).not.toBeInViewport();
});

test("a picture fills the screen, then grows", async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await open(page, "en");
  const view = lessons(page);
  await view.getByRole("button", { name: data.en.overview.lessons[0].sections[0].title }).click();
  await view.getByRole("button", { name: /^Enlarge the picture/ }).click();
  const dialog = view.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.screenshot({ path: info.outputPath("zoom.png") });
  await dialog.locator(".frame button").click();
  await expect
    .poll(async () => (await dialog.locator("img").boundingBox())?.width ?? 0)
    .toBeGreaterThan(700);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(view.getByRole("button", { name: /^Enlarge the picture/ })).toBeFocused();
});

test("the cards of a section are practised on their own", async ({ page }) => {
  await open(page, "en");
  const view = lessons(page);
  const { section_id: id, title } = data.en.overview.lessons[0].sections[0];
  await view.getByRole("button", { name: title }).click();
  // Free practice first: it ignores the dates and the limit of the day.
  await view.getByRole("button", { name: "Practise now" }).click();
  await expect(page.locator("locklearn-quiz-view .cockpit")).toBeVisible();
  const [start] = await sent(page, "locklearn/session/start_v04");
  const cards = (data.en.sections as Record<string, { cards: { card_key: string }[] }>)[id].cards;
  expect(start).toMatchObject({
    session_type: "quiz",
    settings: { practice: true, card_keys: cards.map((card) => card.card_key) },
  });
});

test("the cards of a section can also join the reviews", async ({ page }) => {
  await open(page, "en");
  const view = lessons(page);
  await view.getByRole("button", { name: data.en.overview.lessons[0].sections[0].title }).click();
  await view.getByRole("button", { name: "Add to my learning" }).click();
  await expect(page.locator("locklearn-learn-view .cockpit")).toBeVisible();
  const [start] = await sent(page, "locklearn/session/start_v04");
  expect(start).toMatchObject({ session_type: "learn" });
});

test("a session without any card keeps the reader on the section", async ({ page }) => {
  await open(page, "en");
  await page.evaluate(() => {
    const panel = document.querySelector("locklearn-panel") as unknown as {
      hass: { callWS: (message: Call) => Promise<unknown> };
    };
    const { callWS } = panel.hass;
    panel.hass = {
      ...panel.hass,
      callWS: async (message) => {
        const result = await callWS(message);
        return message.type === "locklearn/session/start_v04"
          ? { ...(result as object), question_count: 0, items: [], current_question: null }
          : result;
      },
    };
  });
  const view = lessons(page);
  const [first] = data.en.overview.lessons[0].sections;
  await view.getByRole("button", { name: first.title }).click();
  await view.getByRole("button", { name: "Add to my learning" }).click();
  await expect(view.getByRole("alert")).toContainText("today’s limit is reached");
  await expect(view.getByRole("heading", { name: first.title, exact: true })).toBeVisible();
});

test("someone who may only look leaves no trace", async ({ page }) => {
  await open(page, "en", "viewer");
  const view = lessons(page);
  const [first, second] = data.en.overview.lessons[0].sections;
  await view.getByRole("button", { name: first.title }).click();
  await expect(view.getByRole("button", { name: "Practise now" })).toHaveCount(0);
  await view.locator(".turn").getByRole("button").last().click();
  await expect(view.getByRole("heading", { name: second.title, exact: true })).toBeVisible();
  expect(await sent(page, "locklearn/lesson/progress")).toHaveLength(0);
});
