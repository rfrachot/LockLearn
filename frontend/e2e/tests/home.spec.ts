import { expect, test, type Page } from "@playwright/test";

const home = (page: Page) => page.locator("locklearn-home-view");

/** Changes the answers of the fake Home Assistant, then reloads the home data. */
async function answer(page: Page, change: string): Promise<void> {
  await page.evaluate((body) => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    const edit = new Function("message", "result", body) as (
      message: Record<string, unknown>,
      result: unknown,
    ) => void;
    hass.callWS = async (message) => {
      const result = structuredClone(await original(message));
      edit(message, result);
      return result;
    };
  }, change);
  const main = page.getByRole("navigation", { name: "Main navigation" });
  await main.getByRole("button", { name: "Play" }).click();
  await main.getByRole("button", { name: "Home" }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/");
  await expect(home(page).getByRole("heading", { name: "E2E Profile" })).toBeVisible();
});

test("the main button starts the due review", async ({ page }) => {
  await expect(home(page).getByRole("heading", { name: /ready to review/ })).toBeVisible();
  await home(page).getByRole("button", { name: "Start the review" }).click();
  await expect(page.locator("locklearn-quiz-view").getByText("日本", { exact: true })).toBeVisible();
});

test("the goal of the day and the streak come from the backend", async ({ page }) => {
  await expect(home(page).getByText("3 of 8 reviews done")).toBeVisible();
  await expect(home(page).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
  await expect(home(page).getByText("Streak: 4 days")).toBeVisible();
  await expect(home(page).getByText("One missed day was forgiven.")).toBeVisible();
});

test("coming back to Home refreshes it, and nothing to do says when", async ({ page }) => {
  await answer(
    page,
    `if (message.type === "locklearn/session/availability") result.available_now = 0;`,
  );
  await expect(home(page).getByRole("heading", { name: "Nothing to do right now" })).toBeVisible();
  await expect(home(page).getByText(/Next cards: .*04:10/)).toBeVisible();
});

test("a viewer sees the figures without any action", async ({ page }) => {
  await answer(
    page,
    `if (message.type === "locklearn/session/availability") throw new Error("no");`,
  );
  await expect(home(page).getByRole("alert")).toHaveText("no");
  await page.evaluate(() => {
    const view = document
      .querySelector("locklearn-panel")!
      .shadowRoot!.querySelector("locklearn-home-view")! as HTMLElement & { profile: object };
    view.profile = { ...view.profile, role: "viewer" };
  });
  await expect(home(page).getByRole("button")).toHaveCount(0);
  await expect(home(page).getByText("3 of 8 reviews done")).toBeVisible();
});

test("a child gets one simple choice, without the list of Tracks", async ({ page }) => {
  await expect(home(page).getByRole("heading", { name: "Your Tracks" })).toBeVisible();
  await page.evaluate(() => {
    const view = document
      .querySelector("locklearn-panel")!
      .shadowRoot!.querySelector("locklearn-home-view")! as HTMLElement & { profile: object };
    view.profile = { ...view.profile, preset: "child" };
  });
  await expect(home(page).getByRole("button", { name: "Let’s go" })).toBeVisible();
  await expect(home(page).getByRole("heading", { name: "Your Tracks" })).toHaveCount(0);
});

test("Home offers the games only when the Profile asked for them", async ({ page }) => {
  await expect(home(page).getByRole("heading", { name: "A quick game?" })).toHaveCount(0);
  await page.evaluate(() => {
    const view = document
      .querySelector("locklearn-panel")!
      .shadowRoot!.querySelector("locklearn-home-view") as HTMLElement & {
      profile: { settings?: Record<string, unknown> };
    };
    view.profile = {
      ...view.profile,
      settings: { ...view.profile.settings, learning_preferences: { games_on_home: "featured" } },
    };
  });
  await expect(home(page).getByRole("heading", { name: "A quick game?" })).toBeVisible();
  await home(page).getByRole("button", { name: "Play" }).click();
  await expect(page.locator("locklearn-play-view")).toBeVisible();
});
