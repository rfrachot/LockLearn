import { expect, test, type Page } from "@playwright/test";

async function openGallery(page: Page): Promise<void> {
  await page.goto("/e2e/design.html");
  await expect(page.getByRole("heading", { name: "Réviser 12 cartes" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const loadedFonts = (page: Page) =>
  page.evaluate(() =>
    [...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family),
  );

for (const colorScheme of ["light", "dark"] as const) {
  test(`gallery matches the ${colorScheme} reference`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.setViewportSize({ width: 768, height: 800 });
    await openGallery(page);
    await expect(page).toHaveScreenshot(`gallery-${colorScheme}.png`, { fullPage: true });
  });
}

test("fonts come from the origin and only the needed slices load", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await openGallery(page);
  expect(new Set(await loadedFonts(page))).toEqual(
    new Set(["LockLearn Display", "LockLearn Japanese"].map((name) => `"${name}"`)),
  );
  expect(requests.filter((url) => new URL(url).origin !== "http://127.0.0.1:4173")).toEqual([]);

  requests.length = 0;
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(requests.filter((url) => url.includes("klee-one"))).toEqual([]);
});

test("buttons press, and a disabled button does not", async ({ page }) => {
  await openGallery(page);
  await page.getByRole("button", { name: "Primary" }).click();
  await page.getByRole("button", { name: "Disabled" }).click({ force: true });
  await expect(page.locator("output")).toHaveText("1");
});

test("the sheet traps focus, closes on Escape and gives focus back", async ({ page }) => {
  await openGallery(page);
  const opener = page.getByRole("button", { name: "Open sheet" });
  const sheet = page.getByRole("dialog", { name: "Sheet title" });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(sheet).toBeVisible();
  await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await page.mouse.click(5, 5);
  await expect(sheet).toBeHidden();
});

test("navigation marks the current entry and works from the keyboard", async ({ page }) => {
  await openGallery(page);
  const phone = page.getByRole("navigation", { name: "Phone" });
  await phone.getByRole("button", { name: "Play" }).focus();
  await page.keyboard.press("Enter");
  await expect(phone.getByRole("button", { name: "Play" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("progressbar", { name: "Daily goal" })).toHaveAttribute(
    "aria-valuenow",
    "7",
  );
});

test("the panel follows the device scheme and keeps a forced one", async ({ page }) => {
  const background = () =>
    page.locator("locklearn-panel").evaluate((panel) => getComputedStyle(panel).backgroundColor);
  const light = "rgb(223, 233, 235)";
  const dark = "rgb(8, 20, 27)";
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/e2e/");
  await expect.poll(background).toBe(dark);
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(background).toBe(light);

  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await page.getByLabel("Appearance").selectOption("dark");
  await expect.poll(background).toBe(dark);
  await page.reload();
  await expect.poll(background).toBe(dark);
  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await expect(page.getByLabel("Appearance")).toHaveValue("dark");
});
