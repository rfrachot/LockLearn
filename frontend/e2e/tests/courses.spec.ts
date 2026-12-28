import { expect, test, type Page } from "@playwright/test";

const manage = (page: Page) => page.locator("locklearn-management-view");
const learn = (page: Page) => page.locator("locklearn-learn-view");

/**
 * Turns the second Track of the fake Home Assistant into one without direction, on a
 * private Pack, and gives the studied card a picture.
 */
async function useCourse(page: Page): Promise<void> {
  await page.evaluate(() => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    const calls: Record<string, unknown>[] = [];
    Object.assign(window, { __CALLS__: calls });
    hass.callWS = async (message) => {
      calls.push(message);
      if (message.type === "auth/sign_path") return { path: `${String(message.path)}?authSig=e2e` };
      const result = structuredClone(await original(message)) as {
        items: Record<string, unknown>[];
        tracks: Record<string, unknown>[];
        current_question?: { payload: { presentation?: Record<string, unknown[]> } } | null;
      };
      const oneLanguage = { source_language: "fr", target_language: null };
      if (message.type === "locklearn/packs/list") {
        result.items.push({
          ...result.items[0],
          pack_id: "private:pack:course",
          pack_version_id: "private:pack:course:version:1.0.0",
          name: "Course",
          directions: [],
          languages: ["en", "fr"],
          private: true,
        });
      }
      if (message.type === "locklearn/tracks/list" && result.items[1]) {
        Object.assign(result.items[1], oneLanguage, {
          name: "Course",
          pack_version_id: "private:pack:course:version:1.0.0",
        });
      }
      if (message.type === "locklearn/dashboard/get" && result.tracks[1]) {
        Object.assign(result.tracks[1], oneLanguage, { name: "Course" });
      }
      const presentation = result.current_question?.payload.presentation;
      if (presentation) {
        const picture = {
          content_block_id: "block-image",
          position: 9,
          kind: "image",
          role: "example",
          reveals_answer: true,
          mask_strategy: "none",
          payload: { asset_id: "private:asset:plan", alt: "A plan of the workshop" },
        };
        presentation.introduction_blocks?.push(picture);
        presentation.example_blocks?.push(picture);
      }
      return result;
    };
  });
}

const sent = (page: Page, type: string) =>
  page.evaluate(
    (wanted) =>
      (window as unknown as { __CALLS__: Record<string, unknown>[] }).__CALLS__.filter(
        (call) => call.type === wanted,
      ),
    type,
  );

async function openManage(page: Page, name: string): Promise<void> {
  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await page.locator("ll-sheet").getByRole("button", { name, exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await useCourse(page);
});

for (const width of [1280, 375]) {
  test(`a Track without direction asks for one language at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openManage(page, "Tracks");
    const create = manage(page).locator("form").filter({ has: page.locator('select[name="pack"]') });
    await expect(create.getByLabel("Language to learn to")).toBeVisible();
    await create.locator('select[name="pack"]').selectOption({ label: "Course · 1.0.0" });
    await expect(create.getByLabel("Language to learn to")).toHaveCount(0);
    await create.getByLabel("Language of the content").selectOption({ label: "French" });
    await create.locator('input[name="name"]').fill("Workshop");
    await create.getByRole("button", { name: "Create" }).click();
    await expect.poll(async () => (await sent(page, "locklearn/tracks/create")).length).toBe(1);
    const [message] = await sent(page, "locklearn/tracks/create");
    expect(message).toMatchObject({ source_language: "fr", name: "Workshop" });
    expect(message).not.toHaveProperty("target_language");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
}

test("its card shows one language and the private label", async ({ page }) => {
  await openManage(page, "Tracks");
  const card = manage(page).locator("article").filter({ hasText: "Private" });
  await expect(card).toHaveCount(1);
  await expect(card.locator(".track-summary")).toContainText("French · Active");
  await expect(card.locator(".track-summary")).not.toContainText("→");
  await card.locator('input[name="name"]').fill("Renamed");
  await card.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(async () => (await sent(page, "locklearn/tracks/update")).length).toBe(1);
  expect((await sent(page, "locklearn/tracks/update"))[0]).not.toHaveProperty("target_language");
});

async function startLearning(page: Page): Promise<void> {
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: "Learn" })
    .click();
  await learn(page).getByRole("button", { name: "Continue now" }).click();
}

test("a picture of a Pack is read through a signed address", async ({ page }) => {
  await page.route("**/api/locklearn/asset/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"/>',
    }),
  );
  await startLearning(page);
  const picture = learn(page).getByRole("img", { name: "A plan of the workshop" });
  await expect(picture).toBeVisible();
  await expect(picture).toHaveAttribute(
    "src",
    "/api/locklearn/asset/private%3Aasset%3Aplan?authSig=e2e",
  );
});

test("a picture that cannot be read leaves its description", async ({ page }) => {
  await page.route("**/api/locklearn/asset/**", (route) => route.fulfill({ status: 404 }));
  await startLearning(page);
  await expect(learn(page).getByText("A plan of the workshop")).toBeVisible();
});
