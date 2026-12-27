import { expect, test, type Page } from "@playwright/test";

const play = (page: Page) => page.locator("locklearn-play-view");
const board = (page: Page) => page.locator("locklearn-game-board");
const SIGNS: Record<string, string> = {
  shi: "シ",
  tsu: "ツ",
  a: "あ",
  i: "い",
  u: "う",
  e: "え",
  ka: "か",
  ki: "き",
  にほん: "日本",
  がっこう: "学校",
};

/** The sign that answers the reading on screen. */
async function asked(page: Page): Promise<string> {
  return SIGNS[(await board(page).locator(".call strong").innerText()).trim()];
}

/** Waits for the pause after an answer to finish. */
async function nextQuestion(page: Page): Promise<void> {
  await expect(board(page).locator(".sign:enabled").first()).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/");
  const main = page.getByRole("navigation", { name: "Main navigation" });
  await main.getByRole("button", { name: "Play" }).click();
  await expect(play(page).getByRole("heading", { name: "Karuta" })).toBeVisible();
});

test("Karuta takes the called card and ends when asked", async ({ page }) => {
  await play(page).getByText("Calm, no clock").click();
  await play(page).getByRole("button", { name: "Play Karuta" }).click();
  const cards = board(page).locator(".sign");
  const dealt = await cards.count();
  await cards.getByText(await asked(page), { exact: true }).click();
  await expect(board(page).getByRole("status")).toHaveText("1");
  await expect(cards).toHaveCount(dealt - 1);

  const right = await asked(page);
  await cards.filter({ hasNotText: right }).first().click();
  await expect(board(page).locator(".lesson")).toContainText(right);
  await board(page).getByRole("button", { name: "Stop" }).click();
  await expect(play(page).getByRole("heading", { name: "Game over" })).toBeVisible();
  await expect(play(page).getByRole("listitem").filter({ hasText: right })).toBeVisible();
  await play(page).getByRole("button", { name: "Other games" }).click();
  await expect(play(page).getByRole("heading", { name: "Twins" })).toBeVisible();
});

test("Twins ends after three mistakes and keeps the record", async ({ page }) => {
  await play(page).getByRole("button", { name: "Play Twins" }).click();
  const cards = board(page).locator(".sign");
  await cards.getByText(await asked(page), { exact: true }).click();
  await expect(board(page).getByRole("status")).toHaveText("1");
  for (let lights = 2; lights >= 0; lights -= 1) {
    await nextQuestion(page);
    await cards.filter({ hasNotText: await asked(page) }).first().click();
    await expect(board(page).getByRole("img", { name: `Lights left: ${lights}` })).toBeVisible();
  }
  await expect(play(page).getByRole("heading", { name: "New record!" })).toBeVisible();
  await play(page).getByRole("button", { name: "Other games" }).click();
  await expect(play(page).getByText("Best score: 1")).toBeVisible();
});

test("Fast fingers accepts romaji and shows an unknown reading", async ({ page }) => {
  await play(page).getByText("Calm, no clock").click();
  await play(page).getByRole("button", { name: "Play Fast fingers" }).click();
  const romaji: Record<string, string> = { 日本: "nihon", 学校: "gakkou" };
  const sign = (await board(page).locator(".falling").innerText()).trim();
  const clue = Object.keys(SIGNS).find((key) => SIGNS[key] === sign)!;
  await board(page).getByLabel("How is it read?").pressSequentially(romaji[sign] ?? clue);
  await expect(board(page).getByRole("status")).toHaveText("1");
  await board(page).getByRole("button", { name: "Show me" }).click();
  await expect(board(page).locator(".lesson")).toContainText("=");
  await expect(board(page).getByRole("status")).toHaveText("1");
});

test("a Karuta duel gives the point of a wrong card to the other player", async ({ page }) => {
  await play(page).getByRole("button", { name: "Two players" }).click();
  const first = board(page).getByRole("group", { name: /Player 1/ });
  await first.locator(".sign").filter({ hasNotText: await asked(page) }).first().click();
  await expect(board(page).getByRole("group", { name: "Player 2: 1" })).toBeVisible();
  await board(page).getByRole("button", { name: "Stop" }).click();
  await expect(play(page).getByRole("heading", { name: "Player 2 wins!" })).toBeVisible();
});

test("a game never writes to the reviews", async ({ page }) => {
  await page.evaluate(() => {
    const scope = window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: { type: string }) => Promise<unknown> };
      sent: string[];
    };
    const original = scope.__LOCKLEARN_E2E_HASS__.callWS.bind(scope.__LOCKLEARN_E2E_HASS__);
    scope.sent = [];
    scope.__LOCKLEARN_E2E_HASS__.callWS = (message) => {
      scope.sent.push(message.type);
      return original(message);
    };
  });
  await play(page).getByRole("button", { name: "Play Karuta" }).click();
  await board(page).locator(".sign").getByText(await asked(page), { exact: true }).click();
  await board(page).getByRole("button", { name: "Stop" }).click();
  await expect(play(page).getByRole("heading", { name: "New record!" })).toBeVisible();
  const sent = await page.evaluate(() => (window as unknown as { sent: string[] }).sent);
  expect(sent.filter((type) => /quiz|learn|exam|review/.test(type))).toEqual([]);
});
