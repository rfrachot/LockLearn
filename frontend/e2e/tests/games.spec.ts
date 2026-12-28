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
  やま: "山",
  つき: "月",
  たべる: "食べる",
};

/** The sign that answers the reading on screen. */
async function asked(page: Page): Promise<string> {
  // Romaji may follow on its own line (ADR-0068).
  const call = await board(page).locator(".call strong").first().innerText();
  return SIGNS[call.trim().split("\n")[0]];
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
  const cards = board(page).locator(".sign:not(.away)");
  const dealt = await cards.count();
  await cards.getByText(await asked(page), { exact: true }).click();
  await expect(board(page).getByRole("status")).toHaveText("1");
  await expect(cards).toHaveCount(dealt - 1);

  await nextQuestion(page);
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
  const cards = board(page).locator(".sign:not(.away)");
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
  const romaji: Record<string, string> = {
    日本: "nihon",
    学校: "gakkou",
    食べる: "taberu",
    山: "yama",
    月: "tsuki",
  };
  const sign = (await board(page).locator(".falling").innerText()).trim();
  const clue = Object.keys(SIGNS).find((key) => SIGNS[key] === sign)!;
  await board(page).getByLabel("How is it read?").pressSequentially(romaji[sign] ?? clue);
  await expect(board(page).getByRole("status")).toHaveText("1");
  await board(page).getByRole("button", { name: "Show me" }).click();
  await expect(board(page).locator(".lesson")).toContainText("=");
  await expect(board(page).getByRole("status")).toHaveText("1");
});

test("Pictures asks for a word with an image, and recaps its reading", async ({ page }) => {
  const words: Record<string, string> = { "⛰️": "山", "🌙": "月", "🏫": "学校", "🗾": "日本" };
  const readings: Record<string, string> = { 山: "やま", 月: "つき", 学校: "がっこう", 日本: "にほん", 食べる: "たべる" };
  await play(page).getByText("Calm, no clock").click();
  await play(page).getByRole("button", { name: "Play Pictures" }).click();
  const pictogram = board(page).locator(".call strong img");
  const word = async () => {
    if ((await pictogram.count()) === 0) {
      return words[(await board(page).locator(".call strong").innerText()).trim()];
    }
    await expect(pictogram).toHaveAttribute("src", /\/pictograms\/eat-to\.webp\?v=/);
    await expect.poll(() => pictogram.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(256);
    return "食べる";
  };
  const cards = board(page).locator(".sign:not(.away)");
  await expect(cards).toHaveCount(5);
  // A reading may cut the word (食(た)べる): its first kanji is enough to find it.
  await cards.filter({ hasText: (await word())[0] }).click();
  await expect(cards).toHaveCount(4);
  await nextQuestion(page);
  const missed = await word();
  await cards.filter({ hasNotText: missed[0] }).first().click();
  await board(page).getByRole("button", { name: "Stop" }).click();
  const line = play(page).getByRole("listitem").filter({ hasText: missed[0] });
  await expect(line).toContainText(readings[missed]);
});

test("a sprint ends at twenty right answers and keeps the best time", async ({ page }) => {
  test.setTimeout(45_000);
  await play(page).getByText("Sprint, 20 right answers").click();
  await play(page).getByRole("button", { name: "Play Twins" }).click();
  await expect(board(page).locator(".clock")).toHaveText(/\d\.\d\u00a0s/);
  for (let score = 1; score <= 20; score += 1) {
    await nextQuestion(page);
    await board(page).locator(".sign:not(.away)").getByText(await asked(page), { exact: true }).click();
    if (score < 20) await expect(board(page).getByRole("status")).toHaveText(`${score} / 20`);
  }
  await expect(play(page).getByRole("heading", { name: "New record!" })).toBeVisible();
  await expect(play(page).getByText(/^Best time: \d/)).toBeVisible();
  await play(page).getByRole("button", { name: "Other games" }).click();
  await expect(play(page).getByText(/^Best time: \d/)).toBeVisible();
});

test("the called reading faces both players of a duel", async ({ page }) => {
  await play(page).getByRole("button", { name: "Two players" }).click();
  await expect(board(page).locator(".call strong")).toHaveCount(2);
  await expect(board(page).locator(".flipped .call strong")).toHaveText(
    await board(page).locator(":not(.flipped) > .call strong").textContent().then((text) => text ?? ""),
  );
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("no card stays marked after a mistake", async ({ page }) => {
    await play(page).getByText("Calm, no clock").click();
    await play(page).getByRole("button", { name: "Play Karuta" }).click();
    const cards = board(page).locator(".sign:not(.away)");
    await cards.filter({ hasNotText: await asked(page) }).first().tap();
    await expect(board(page).locator(".sign.bad")).toHaveCount(1);
    await nextQuestion(page);
    await page.waitForTimeout(400);
    const borders = await cards.evaluateAll((all) => all.map((card) => getComputedStyle(card).borderColor));
    expect(new Set(borders).size).toBe(1);
  });
});

test("a Karuta duel gives the point of a wrong card to the other player", async ({ page }) => {
  await play(page).getByRole("button", { name: "Two players" }).click();
  const first = board(page).getByRole("group", { name: /Player 1/ });
  await first.locator(".sign:not(.away)").filter({ hasNotText: await asked(page) }).first().click();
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
  await board(page).locator(".sign:not(.away)").getByText(await asked(page), { exact: true }).click();
  await board(page).getByRole("button", { name: "Stop" }).click();
  await expect(play(page).getByRole("heading", { name: "New record!" })).toBeVisible();
  const sent = await page.evaluate(() => (window as unknown as { sent: string[] }).sent);
  expect(sent.filter((type) => /quiz|learn|exam|review/.test(type))).toEqual([]);
});

test("missed cards can be seen again, and reviewed when they are due", async ({ page }) => {
  await play(page).getByText("Calm, no clock").click();
  await play(page).getByRole("button", { name: "Play Twins" }).click();
  await board(page).locator(".sign").filter({ hasNotText: await asked(page) }).first().click();
  await board(page).getByRole("button", { name: "Stop" }).click();
  await expect(play(page).getByRole("button", { name: /Review for real/ })).toBeVisible();
  await play(page).getByRole("button", { name: "Go over these cards" }).click();

  const replay = page.locator("locklearn-replay-cards");
  await expect(replay.getByText("Cards left: 2")).toBeVisible();
  await replay.getByRole("button", { name: "Show the answer" }).click();
  await replay.getByRole("button", { name: "Again later" }).click();
  await expect(replay.getByText("Cards left: 2")).toBeVisible();
  for (let left = 2; left > 0; left -= 1) {
    await expect(replay.getByText(`Cards left: ${left}`)).toBeVisible();
    await replay.getByRole("button", { name: "Show the answer" }).click();
    await replay.getByRole("button", { name: "I knew it" }).click();
  }
  await expect(replay.getByRole("heading", { name: "All found!" })).toBeVisible();
  await replay.getByRole("button", { name: "Back" }).click();

  const sent = page.evaluate(
    () =>
      new Promise<Record<string, unknown>>((resolve) => {
        const hass = (window as unknown as {
          __LOCKLEARN_E2E_HASS__: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
        }).__LOCKLEARN_E2E_HASS__;
        const original = hass.callWS.bind(hass);
        hass.callWS = (message) => {
          if (message.type === "locklearn/session/start_v04") resolve(message);
          return original(message);
        };
      }),
  );
  await play(page).getByRole("button", { name: /Review for real/ }).click();
  const settings = (await sent).settings as { card_keys: string[] };
  expect([...settings.card_keys].sort()).toEqual(["card-シ", "card-ツ"]);
  await expect(page.locator("locklearn-quiz-view")).toBeVisible();
});

test("another screen and the end of a game start from the top", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  const top = () => page.evaluate(() => Math.round(document.scrollingElement!.scrollTop));
  const down = () => page.evaluate(() => scrollTo(0, 10_000));
  await down();
  expect(await top()).toBeGreaterThan(100);
  await play(page).getByRole("button", { name: "Play Fast fingers" }).click();
  await expect.poll(top).toBe(0);
  await down();
  await board(page).getByRole("button", { name: "Stop" }).click();
  await play(page).getByRole("button", { name: "Other games" }).click();
  await down();
  const main = page.getByRole("navigation", { name: "Main navigation" });
  await main.getByRole("button", { name: "Progress" }).click();
  await expect.poll(top).toBe(0);
  await down();
  await page.goBack();
  await expect(play(page)).toBeVisible();
  await expect.poll(top).toBe(0);
});

for (const width of [375, 1280]) {
  test(`questions have their own game, at ${width} px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 800 });
    const answers = Array.from({ length: 8 }, (_unused, index) => ({
      ask: `What is tool number ${index + 1} of the shared workshop used for?`,
      answer: `Holding part ${index + 1} still while the glue between both boards dries`,
    }));
    await page.evaluate(async (pairs) => {
      const panel = document.querySelector("locklearn-panel") as unknown as {
        hass: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
        loadDashboard: () => Promise<void>;
      };
      const { callWS } = panel.hass;
      const text = (value: string) => ({ text: value, language: "en", script: null });
      panel.hass = {
        ...panel.hass,
        callWS: async (message) => {
          const result = structuredClone(await callWS(message));
          if (message.type === "locklearn/dashboard/get") {
            for (const track of (result as { tracks: Record<string, unknown>[] }).tracks) {
              track.has_drawing = false;
            }
          }
          return message.type !== "locklearn/practice/deck"
            ? result
            : {
                items: pairs.map(({ ask, answer }, index) => ({
                  card_key: `card-q${index}`,
                  learning_item_id: `item-q${index}`,
                  content_type: "notion",
                  prompt: text(ask),
                  answer: text(answer),
                  seen: true,
                  confusable_group_ids: [],
                })),
              };
        },
      };
      await panel.loadDashboard();
    }, answers);
    const main = page.getByRole("navigation", { name: "Main navigation" });
    await main.getByRole("button", { name: "Review" }).click();
    // Nothing to draw here: the tab is gone.
    const modes = page.getByRole("navigation", { name: "Ways to review" });
    await expect(modes.getByRole("button", { name: "Quiz" })).toBeVisible();
    await expect(modes.getByRole("button", { name: "Writing" })).toHaveCount(0);

    await main.getByRole("button", { name: "Play" }).click();
    await expect(play(page).locator(".game h2")).toHaveText(["Quick answers"]);
    await play(page).getByText("Calm, no clock").click();
    await play(page).getByRole("button", { name: "Play Quick answers" }).click();
    await expect(board(page).locator(".sign")).toHaveCount(6);
    const call = await board(page).locator(".call strong").innerText();
    const right = answers.find(({ ask }) => ask === call.trim())!.answer;
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
    await page.screenshot({ path: info.outputPath(`answers-${width}.png`), fullPage: true });
    await board(page).locator(".sign").filter({ hasNotText: right }).first().click();
    await expect(board(page).locator(".lesson")).toContainText(right);
    await board(page).getByRole("button", { name: "Stop" }).click();
    await expect(play(page).getByRole("heading", { name: "Game over" })).toBeVisible();
  });
}
