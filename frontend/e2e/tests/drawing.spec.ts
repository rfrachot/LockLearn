import { expect, test, type Page } from "@playwright/test";

import fixture from "../../../tests/fixtures/kanjivg/stroke_models.json" with { type: "json" };

const draw = (page: Page) => page.locator("locklearn-draw-view");
const models = fixture.models as Record<string, { strokes: number[][][] }>;

/** Draws one stroke with the mouse, in the unit box of the surface. */
async function stroke(page: Page, points: number[][]): Promise<void> {
  const pad = page.locator("locklearn-draw-surface .pad");
  await pad.scrollIntoViewIfNeeded();
  const box = (await pad.boundingBox())!;
  const at = ([x, y]: number[]) => [box.x + x * box.width, box.y + y * box.height] as const;
  await page.mouse.move(...at(points[0]));
  await page.mouse.down();
  for (const point of points.slice(1)) await page.mouse.move(...at(point), { steps: 4 });
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/");
  const main = page.getByRole("navigation", { name: "Main navigation" });
  await main.getByRole("button", { name: "Review" }).click();
  await page.getByRole("button", { name: "Writing", exact: true }).click();
  await expect(draw(page).getByRole("heading", { name: "Already met" })).toBeVisible();
});

test("a screen without a Home Assistant language follows the browser everywhere", async ({
  browser,
}) => {
  const context = await browser.newContext({ locale: "fr-FR" });
  const page = await context.newPage();
  await page.goto("/e2e/");
  await page.evaluate(() => {
    const panel = document.querySelector("locklearn-panel") as unknown as {
      hass: Record<string, unknown>;
    };
    panel.hass = { ...panel.hass, language: undefined, locale: undefined };
  });
  await page
    .getByRole("navigation", { name: "Navigation principale" })
    .getByRole("button", { name: "Réviser" })
    .click();
  await page.getByRole("button", { name: "Écriture", exact: true }).click();
  await draw(page).getByRole("button", { name: "Dessiner 本" }).click();
  await expect(draw(page).getByText("0 trait", { exact: false })).toBeVisible();
  await expect(draw(page).getByRole("button", { name: "Montrer l’ordre" })).toBeVisible();
  await context.close();
});

test("guided drawing checks each stroke, then gives a grade", async ({ page }) => {
  await draw(page).getByRole("button", { name: "Draw 本" }).click();
  await expect(draw(page).getByText("日本")).toBeVisible();
  const strokes = models["本"].strokes;

  await stroke(page, strokes[2]);
  await expect(draw(page).getByText("Not in the right place. Draw this stroke again.")).toBeVisible();
  await expect(draw(page).getByText("0 strokes drawn")).toBeVisible();

  for (const [index, points] of strokes.entries()) {
    await stroke(page, points);
    await expect(
      draw(page).getByText(index === 0 ? "1 stroke drawn" : `${index + 1} strokes drawn`),
    ).toBeVisible();
  }
  await expect(draw(page).getByRole("heading", { name: "Excellent" })).toBeVisible();
  await draw(page).getByRole("button", { name: "Finish" }).click();
  await expect(draw(page).getByRole("heading", { name: "Well done, that’s it" })).toBeVisible();
});

test("from memory, the character is hidden and its model is not requested", async ({ page }) => {
  const asked: string[] = [];
  await page.exposeFunction("noteCall", (type: string) => asked.push(type));
  await page.evaluate(() => {
    const scope = window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: { type: string }) => Promise<unknown> };
      noteCall: (type: string) => void;
    };
    const original = scope.__LOCKLEARN_E2E_HASS__.callWS.bind(scope.__LOCKLEARN_E2E_HASS__);
    scope.__LOCKLEARN_E2E_HASS__.callWS = (message) => {
      scope.noteCall(message.type);
      return original(message);
    };
  });
  await draw(page).getByRole("radio", { name: "From memory" }).check();
  await draw(page).getByRole("button", { name: "Start writing" }).click();
  await expect(draw(page).getByText("日＿")).toBeVisible();
  await expect(draw(page).getByText("本")).toHaveCount(0);
  await expect(draw(page).getByRole("button", { name: "Check" })).toBeDisabled();
  await stroke(page, models["本"].strokes[0]);
  expect(asked).not.toContain("locklearn/drawing/model");

  await draw(page).getByRole("button", { name: "Check" }).click();
  await expect(draw(page).getByRole("heading", { name: "Try it once more" })).toBeVisible();
  await expect(draw(page).getByText("Expected stroke 5: missing stroke")).toBeVisible();
  await expect(draw(page).getByText("日本")).toBeVisible();
});

test("a drawing can always be skipped, and leaving brings the menu back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await draw(page).getByRole("button", { name: "Draw 一" }).click();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toHaveCount(0);
  await draw(page).getByRole("button", { name: "Leave the session" }).click();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await draw(page).getByRole("button", { name: "Draw 一" }).click();
  await draw(page).getByRole("button", { name: "Skip" }).click();
  await expect(draw(page).getByRole("heading", { name: "Nothing drawn this time" })).toBeVisible();
});
