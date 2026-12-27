import { expect, test, type Page } from "@playwright/test";

const view = (page: Page) => page.locator("locklearn-stats-view");

async function open(page: Page, kind = ""): Promise<void> {
  await page.goto(kind === "" ? "/e2e/" : `/e2e/?progress=${kind}`);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: "Progress" })
    .click();
  await expect(view(page).getByText("to review today")).toBeVisible();
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test("a new Profile gets words instead of misleading zeros", async ({ page }) => {
  await open(page, "empty");
  await expect(view(page).getByText("No verified recall yet.")).toBeVisible();
  await expect(view(page).getByText("No review is planned yet.")).toBeVisible();
  await expect(view(page).getByText("No card here yet.")).toBeVisible();
  await expect(view(page).getByText("No activity over these days.")).toBeVisible();
  await expect(view(page).getByText("0%", { exact: true })).toHaveCount(0);
});

test("a small data set shows its figures and their base", async ({ page }) => {
  await open(page);
  await expect(view(page).getByText("80%")).toBeVisible();
  await expect(view(page).getByText("8 right out of the last 10 verified recalls")).toBeVisible();
  await expect(view(page).getByRole("heading", { name: "Where the 6 cards stand" })).toBeVisible();
});

test("large data stays readable on a phone, and exposure stays apart", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "large");
  await expect(view(page).getByRole("group", { name: "Verified recalls" })).toBeVisible();
  await expect(view(page).getByRole("group", { name: "Answers only seen" })).toBeVisible();
  await expect(view(page).getByText("Mastery estimate").first()).toBeHidden();
  // A value above a bar stays on one line.
  const label = view(page).locator("ll-bars .value").first();
  expect((await label.boundingBox())!.height).toBeLessThan(24);
  await view(page).getByText("More figures").click();
  await expect(view(page).getByText("Mastery estimate").first()).toBeVisible();
  await view(page).getByText("Day-by-day table").click();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test("difficult cards show words in their language, never identifiers", async ({ page }) => {
  await open(page, "large");
  const word = view(page).getByText("図書館", { exact: true }).first();
  await expect(word).toHaveAttribute("lang", "ja");
  await expect(view(page).getByText("card-hard")).toHaveCount(0);
  await expect(view(page).getByText("No longer in the content")).toHaveCount(0);
  await view(page).getByRole("button", { name: "Show 7 more" }).click();
  await expect(view(page).getByText("No longer in the content")).toHaveCount(1);
  await expect(view(page).getByRole("button", { name: "Review the difficult cards" })).toBeVisible();
});

test("the menu keeps every French destination on one line", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  await page.evaluate(() => {
    const panel = document.querySelector("locklearn-panel") as HTMLElement & { hass: object };
    panel.hass = { ...panel.hass, locale: { language: "fr" } };
  });
  const current = page
    .getByRole("navigation", { name: "Navigation principale" })
    .getByRole("button", { name: "Progression" });
  const lines = await current.evaluate((button) => {
    const range = document.createRange();
    range.selectNodeContents(button);
    const text = [...range.getClientRects()].filter((box) => box.height < 20 && box.width > 24);
    return new Set(text.map((box) => Math.round(box.top))).size;
  });
  expect(lines).toBe(1);
});

test("the chart works with the keyboard", async ({ page }) => {
  await open(page, "large");
  const chart = view(page).getByRole("group", { name: "Reviews planned over 7 days" });
  const today = chart.getByRole("button", { name: "Sunday, September 27: 1,284 cards" });
  await today.focus();
  await page.keyboard.press("ArrowRight");
  const next = chart.getByRole("button", { name: "Monday, September 28: 210 cards" });
  await expect(next).toBeFocused();
  await expect(next).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("End");
  await expect(chart.getByRole("button", { name: /October 3: 7 cards/ })).toBeFocused();
});

test("a new Home Assistant state does not reload the figures", async ({ page }) => {
  await open(page);
  const calls = await page.evaluate(async () => {
    const panel = document.querySelector("locklearn-panel") as HTMLElement & {
      hass: { callWS: (message: { type: string }) => Promise<unknown> };
    };
    const original = panel.hass.callWS;
    let count = 0;
    const callWS = (message: { type: string }) => {
      if (message.type === "locklearn/stats/get") count += 1;
      return original(message);
    };
    for (let index = 0; index < 3; index += 1) {
      panel.hass = { ...panel.hass, callWS };
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    return count;
  });
  expect(calls).toBe(0);
});
