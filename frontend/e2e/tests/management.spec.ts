import { expect, test, type Page } from "@playwright/test";

const view = (page: Page) => page.locator("locklearn-management-view");

async function open(page: Page, name: string): Promise<void> {
  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await page.locator("ll-sheet").getByRole("button", { name, exact: true }).click();
}

/** Records the changes sent to the fake Home Assistant; `weights` are the stored ones. */
async function record(page: Page, weights: Record<string, number> = {}): Promise<void> {
  await page.evaluate((stored) => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    const updates: unknown[] = [];
    Object.assign(window, { __UPDATES__: updates });
    hass.callWS = async (message) => {
      if (message.type === "locklearn/tracks/update") updates.push(message);
      const result = structuredClone(await original(message));
      if (message.type === "locklearn/tracks/list") {
        for (const track of (result as { items: { content_weights: object }[] }).items) {
          track.content_weights = stored;
        }
      }
      return result;
    };
  }, weights);
}

const updates = (page: Page) =>
  page.evaluate(() => (window as unknown as { __UPDATES__: Record<string, unknown>[] }).__UPDATES__);

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
});

test("renaming a Track does not touch its content weights", async ({ page }) => {
  await record(page);
  await open(page, "Tracks");
  const form = view(page).locator('form[data-save-scope="track-ja:details"]');
  await form.locator('input[name="name"]').fill("Renamed");
  await form.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(async () => (await updates(page)).length).toBe(1);
  const [sent] = await updates(page);
  expect(sent).toMatchObject({ name: "Renamed", priority: 1 });
  expect(sent).not.toHaveProperty("content_weights");
});

test("fine tuning speaks in words and keeps the types it does not show", async ({ page }) => {
  await record(page);
  await open(page, "Tracks");
  const form = view(page).locator('form[data-save-scope="track-ja:details"]');
  await form.locator("summary").filter({ hasText: "Fine tuning" }).click();
  await form.getByLabel("Kanji").selectOption({ label: "More" });
  await form.getByLabel("Main Track").check();
  await form.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(async () => (await updates(page)).length).toBe(1);
  expect((await updates(page))[0]).toMatchObject({
    priority: 3,
    content_weights: { kanji: 2, vocabulary: 1, sentence: 1, conjugation: 1, culture: 1 },
  });
});

test("stored numbers without a word are kept, and lost types can come back", async ({ page }) => {
  await record(page, { vocabulary: 1.3, kanji: 1, grammar: 1, expression: 1 });
  await open(page, "Tracks");
  const form = view(page).locator('form[data-save-scope="track-ja:details"]');
  await form.locator("summary").filter({ hasText: "Fine tuning" }).click();
  await expect(form.getByLabel("Vocabulary").locator("option:checked")).toHaveText("Custom (1.3)");
  await expect(form.getByLabel("Sentences").locator("option:checked")).toHaveText("None");
  await expect(form.getByLabel("Conjugation").locator("option:checked")).toHaveText("None");
});

test("Settings lead to My learning, and unsaved changes stay protected", async ({ page }) => {
  await open(page, "Settings");
  await view(page).locator('input[name="session"]').fill("12");
  await view(page).getByRole("button", { name: "Open My learning" }).click();
  await page
    .getByRole("dialog", { name: "Unsaved changes" })
    .getByRole("button", { name: "Leave without saving" })
    .click();
  await expect(page.locator("locklearn-orientation-view")).toBeVisible();
});

test("no management screen is wider than a phone, even unfolded", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    const panel = document.querySelector("locklearn-panel") as HTMLElement & { hass: object };
    panel.hass = { ...panel.hass, locale: { language: "fr" } };
  });
  for (const route of ["profiles", "tracks", "packs", "sources", "settings"]) {
    await page.evaluate((name) => {
      history.pushState({}, "", `/locklearn/${name}`);
      dispatchEvent(new PopStateEvent("popstate"));
    }, route);
    const screen = page.locator("locklearn-management-view, locklearn-dataset-view");
    await expect(screen.locator("h2").first()).toBeVisible();
    await screen.evaluate((element) =>
      element.shadowRoot!.querySelectorAll("details").forEach((item) => (item.open = true)),
    );
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(extra, route).toBeLessThanOrEqual(0);
  }
});

test("several exported Profiles are imported at once, ready to use", async ({ page }) => {
  await open(page, "Profiles");
  await view(page).getByText("Import Profiles", { exact: true }).click();
  const files = view(page).getByLabel("Files");
  const zip = (name: string) => ({ name, mimeType: "application/zip", buffer: Buffer.from("zip") });
  await files.setInputFiles([zip("one.zip"), zip("two.zip")]);
  await view(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(view(page).getByText("Import finished.")).toBeVisible();
  expect(await page.evaluate(() => (globalThis as { __imports?: unknown[] }).__imports)).toEqual(
    ["one.zip", "two.zip"].map((upload_token) => ({
      type: "locklearn/profiles/import_apply",
      upload_token,
      activate: true,
      wait: true,
    })),
  );
  await files.setInputFiles([zip("broken.zip")]);
  await view(page).getByRole("button", { name: "Import", exact: true }).click();
  await expect(view(page).getByRole("alert")).toContainText("invalid archive");
});
