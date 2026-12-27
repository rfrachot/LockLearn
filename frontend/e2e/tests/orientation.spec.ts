import { expect, test, type Page } from "@playwright/test";

const view = (page: Page) => page.locator("locklearn-orientation-view");

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/?orientation");
});

test("the questionnaire explains its settings before applying them", async ({ page }) => {
  await page.getByRole("button", { name: "Start the questions" }).click();
  await view(page).getByRole("button", { name: "Start the questions" }).click();

  await expect(view(page).getByRole("heading", { level: 1 })).toBeFocused();
  await expect(view(page).getByRole("button", { name: "Continue" })).toBeDisabled();
  await view(page).getByLabel("Read, and also write by hand").check();
  await view(page).getByRole("button", { name: "Continue" }).click();
  await view(page).getByLabel("About 5 minutes").check();
  await view(page).getByRole("button", { name: "Continue" }).click();
  await view(page).getByRole("button", { name: "Skip" }).click();

  await expect(page.getByRole("heading", { name: "What this changes" })).toBeVisible();
  await expect(view(page).getByText("3 new cards a day")).toBeVisible();
  await expect(view(page).getByText("(before: 8 new cards a day)")).toBeVisible();
  await expect(view(page).getByText("Not used yet: this feature is coming")).toBeVisible();
  await view(page).getByLabel("Replace with: sessions of 10 cards").check();
  expect(
    await page.evaluate(() => "__LOCKLEARN_E2E_ORIENTATION__" in window),
  ).toBe(false);

  await view(page).getByRole("button", { name: "Apply" }).click();
  await expect(view(page).getByText("Your choices are applied.")).toBeVisible();
  expect(
    await page.evaluate(
      () => (window as unknown as Record<string, unknown>).__LOCKLEARN_E2E_ORIENTATION__,
    ),
  ).toMatchObject({
    answers: { goal: "write", time: "short" },
    replace: ["session_length_cards"],
  });

  // Answered: the home screen no longer invites.
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fit LockLearn to you" })).toHaveCount(0);
});

test("choosing the exam asks for its date", async ({ page }) => {
  await page.getByRole("button", { name: "Start the questions" }).click();
  await view(page).getByRole("button", { name: "Start the questions" }).click();
  await view(page).getByLabel("Pass an exam").check();
  await view(page).getByRole("button", { name: "Continue" }).click();
  await expect(view(page).getByLabel("When is your exam?")).toBeVisible();
  await view(page).getByRole("button", { name: "Back" }).click();
  await expect(view(page).getByLabel("Pass an exam")).toBeChecked();
});

test("one answer can be changed, and leads to the level test", async ({ page }) => {
  await page.getByRole("button", { name: "Start the questions" }).click();
  await view(page).getByRole("button", { name: "Start the questions" }).click();
  for (let step = 0; step < 3; step += 1) {
    await view(page).getByRole("button", { name: "Skip" }).click();
  }
  await view(page).getByRole("button", { name: "Apply" }).click();

  await view(page).getByRole("button", { name: "Answer", exact: true }).last().click();
  await view(page).getByLabel("I know the basics").check();
  await view(page).getByRole("button", { name: "Continue" }).click();
  await view(page).getByRole("button", { name: "Apply" }).click();
  await view(page).getByRole("button", { name: "Take the level test" }).click();
  await expect(page.locator("locklearn-learn-view")).toBeVisible();
  const learn = page.locator("locklearn-learn-view");
  await expect(learn.getByRole("heading", { name: "Quick calibration" })).toBeVisible();
  await expect(learn.getByRole("combobox")).toBeVisible();
  await expect(learn.getByRole("radio", { name: "20" })).toBeChecked();
});

test("the invitation can wait, and stays reachable from Manage", async ({ page }) => {
  await page.getByRole("button", { name: "Later" }).click();
  await expect(page.getByRole("heading", { name: "Fit LockLearn to you" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fit LockLearn to you" })).toHaveCount(0);

  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await page.locator("ll-sheet").getByRole("button", { name: "My learning" }).click();
  await expect(view(page).getByRole("button", { name: "Start the questions" })).toBeVisible();
});
