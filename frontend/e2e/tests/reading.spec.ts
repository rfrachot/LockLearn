import { expect, test, type Page } from "@playwright/test";

const main = (page: Page) => page.getByRole("navigation", { name: "Main navigation" });
const board = (page: Page) => page.locator("locklearn-game-board");
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
};

/** The words of the deck with a meaning instead of their reading, like the vocabulary Pack. */
async function meanings(page: Page): Promise<void> {
  await page.evaluate(() => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    const words: Record<string, string> = { 日本: "Japan", 学校: "school", 山: "mountain", 食べる: "to eat" };
    hass.callWS = async (message) => {
      const result = structuredClone(await original(message));
      if (message.type !== "locklearn/practice/deck") return result;
      const { items } = result as { items: { prompt: { text: string }; answer: object }[] };
      return {
        items: items
          .filter((item) => words[item.prompt.text] !== undefined)
          .map((item) => ({
            ...item,
            answer: { text: words[item.prompt.text], language: "en", script: "Latn" },
          })),
      };
    };
  });
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/e2e/");
});

test("a quiz shows kana above and romaji below", async ({ page }) => {
  await main(page).getByRole("button", { name: "Review" }).click();
  const quiz = page.locator("locklearn-quiz-view");
  await quiz.getByRole("button", { name: "Start quiz" }).click();
  await expect(quiz.locator(".prompt rt")).toHaveText("にほん");
  await expect(quiz.locator(".prompt .romaji")).toHaveText("nihon");
  await shot(page, "quiz");
});

test("a new card shows them too", async ({ page }) => {
  await main(page).getByRole("button", { name: "Learn" }).click();
  const learn = page.locator("locklearn-learn-view");
  await learn.getByRole("button", { name: "Continue now" }).click();
  await expect(learn.locator(".content rt").first()).toHaveText("に");
  await expect(learn.locator(".content .romaji").first()).toHaveText("nihon");
  await shot(page, "learn");
});

test("Karuta shows how to read the cards when their meaning is called", async ({ page }) => {
  await meanings(page);
  await main(page).getByRole("button", { name: "Play" }).click();
  await page.getByText("Calm, no clock").click();
  await page.getByRole("button", { name: "Play Karuta" }).click();
  const mountain = board(page).locator(".sign", { hasText: "山" });
  await expect(mountain.locator("rt")).toHaveText("やま");
  await expect(mountain.locator(".romaji")).toHaveText("yama");
  // Its three kana are known: romaji has gone.
  const eat = board(page).locator(".sign", { hasText: "べる" });
  await expect(eat.locator("rt")).toHaveText("た");
  await expect(eat.locator(".romaji")).toHaveCount(0);
  await shot(page, "karuta");
});

test("Karuta never writes on a card the reading that is called", async ({ page }) => {
  await main(page).getByRole("button", { name: "Play" }).click();
  await page.getByText("Calm, no clock").click();
  await page.getByRole("button", { name: "Play Karuta" }).click();
  await expect(board(page).locator(".sign").first()).toBeVisible();
  await expect(board(page).locator(".sign rt, .sign .romaji")).toHaveCount(0);
  await shot(page, "karuta-reading");
});

test("the settings offer the four ways to read", async ({ page }) => {
  await page.getByRole("button", { name: /Manage/ }).first().click();
  await page.getByRole("button", { name: /reminders|settings/i }).first().click();
  const choice = page.getByLabel("Reading of Japanese words");
  await expect(choice).toHaveValue("auto");
  await expect(choice.locator("option")).toHaveCount(4);
  await choice.scrollIntoViewIfNeeded();
  await shot(page, "settings");
});
