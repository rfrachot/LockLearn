import { expect, test, type Page } from "@playwright/test";

/** One choice at the top, followed by every screen. */
async function speak(page: Page, language: "en" | "fr"): Promise<void> {
  await page.evaluate((wanted) => {
    const hass = (window as unknown as { __LOCKLEARN_E2E_HASS__: Record<string, unknown> })
      .__LOCKLEARN_E2E_HASS__;
    hass.language = wanted;
    hass.locale = { ...(hass.locale as object), language: wanted };
    const panel = document.querySelector("locklearn-panel") as unknown as { hass: unknown };
    panel.hass = { ...hass };
  }, language);
}

for (const [language, width] of [
  ["en", 1280],
  ["fr", 375],
] as const) {
  test(`one course on every screen, ${language} at ${width} px`, async ({ page }, info) => {
    const fr = language === "fr";
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/e2e/");
    await speak(page, language);
    const choice = page.getByRole("combobox", {
      name: fr ? "Parcours sur tous les écrans" : "Track on every screen",
    });
    const names = await choice.locator("option").allTextContents();
    expect(names).toHaveLength(3);
    const [, first, second] = names.map((name) => name.trim());
    const listed = page.locator("locklearn-home-view ul.tracks > li");
    await expect(listed).toHaveCount(2);

    await choice.selectOption({ label: second });
    await expect(listed).toHaveCount(1);
    await expect(listed).toContainText(second);
    await expect(page.locator("locklearn-home-view")).not.toContainText(first);
    await page.screenshot({ path: info.outputPath(`home-${language}.png`) });

    const menu = page.getByRole("navigation", {
      name: fr ? "Navigation principale" : "Main navigation",
    });
    const views = [
      ["Apprendre", "Learn", "locklearn-learn-view"],
      ["Réviser", "Review", "locklearn-quiz-view"],
      ["Jouer", "Play", "locklearn-play-view"],
      ["Progression", "Progress", "locklearn-stats-view"],
    ] as const;
    for (const [french, english, view] of views) {
      await menu.getByRole("button", { name: fr ? french : english, exact: true }).click();
      await expect(page.locator(view)).toBeVisible();
      await expect(choice.locator("option:checked")).toHaveText(second);
      // The question is answered at the top: the screen does not ask it again.
      await expect(
        page.locator(`${view} select option`, { hasText: first }),
      ).toHaveCount(0);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);

    // The same device finds it again, and all comes back in one touch.
    await page.goto("/e2e/");
    await speak(page, language);
    await expect(choice.locator("option:checked")).toHaveText(second);
    await choice.selectOption("");
    await menu.getByRole("button", { name: fr ? "Accueil" : "Home", exact: true }).click();
    await expect(listed).toHaveCount(2);
  });
}

test("a Profile without two Tracks has nothing to choose", async ({ page }) => {
  await page.goto("/e2e/");
  const choice = page.getByRole("combobox", { name: "Track on every screen" });
  await expect(choice).toBeVisible();
  const profiles = page.getByRole("combobox", { name: "Profile", exact: true });
  const other = await profiles.locator("option:not(:checked)").first().getAttribute("value");
  await profiles.selectOption(other);
  await expect(choice).toHaveCount(0);
});
