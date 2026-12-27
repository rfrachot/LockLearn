import { expect, test, type Page } from "@playwright/test";

const main = (page: Page) => page.getByRole("navigation", { name: "Main navigation" });
const quiz = (page: Page) => page.locator("locklearn-quiz-view");

/** Edits the answers of the fake Home Assistant and records the calls. */
async function intercept(page: Page, change = ""): Promise<void> {
  await page.evaluate((body) => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    const edit = new Function("message", "result", body) as (
      message: Record<string, unknown>,
      result: unknown,
    ) => void;
    const calls: Record<string, unknown>[] = [];
    Object.assign(window, { __CALLS__: calls });
    hass.callWS = async (message) => {
      calls.push(message);
      const result = structuredClone(await original(message));
      edit(message, result);
      return result;
    };
  }, change);
}

const sent = (page: Page, type: string) =>
  page.evaluate(
    (wanted) =>
      (window as unknown as { __CALLS__: Record<string, unknown>[] }).__CALLS__.filter((call) =>
        String(call.type).startsWith(wanted),
      ),
    type,
  );

const TYPED_READING = `
  const item = result && (result.session ?? result).current_question;
  if (item && item.payload.quiz) Object.assign(item.payload.quiz, {
    format: "free_text", options: [], prompt_text: "駅",
    answer_language: "ja", answer_script: "Hira", answer_role: "reading",
  });
  if (message.type === "locklearn/quiz/evaluate") Object.assign(result, {
    format: "free_text", result: "correct", immediate: true, reveal_correct_answer: true,
    correct_answer: "えき", submitted_text: message.answer.submitted_text,
    contrastive_feedback: null, reportable: true, hint_used: false,
  });
`;

/** An unfinished quiz on the first Track, until it is ended. */
const UNFINISHED = `
  if (message.type === "locklearn/session/complete") window.__ENDED__ = true;
  if (message.type === "locklearn/dashboard/get" && !window.__ENDED__) {
    result.tracks[0].last_session = {
      session_id: "quiz-old", session_type: "quiz", status: "active",
      question_count: 5, answered_count: 2,
      started_at_utc: "2026-09-01T08:00:00+00:00",
      last_activity_at_utc: "2026-09-01T08:00:00+00:00", completed_at_utc: null,
    };
  }
`;

/** Loads the dashboard again with the edited answers. */
async function reloadHome(page: Page): Promise<void> {
  await page
    .locator("locklearn-home-view")
    .dispatchEvent("locklearn-session-left", { bubbles: true, composed: true });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
});

test("quiz texts carry the language of their content", async ({ page }) => {
  await main(page).getByRole("button", { name: "Review" }).click();
  await quiz(page).getByRole("button", { name: "Start quiz" }).click();
  const prompt = quiz(page).getByText("日本", { exact: true });
  await expect(prompt).toHaveAttribute("lang", "ja");
  expect(await prompt.evaluate((element) => getComputedStyle(element).fontFamily)).toContain(
    "LockLearn Japanese",
  );
  await expect(quiz(page).getByText("river", { exact: true })).toHaveAttribute("lang", "en");
});

test("a picture only comes with the answer", async ({ page }) => {
  const picture = page.locator("locklearn-quiz-view .picture");
  await main(page).getByRole("button", { name: "Review" }).click();
  await quiz(page).getByRole("button", { name: "Start quiz" }).click();
  await expect(page.locator("locklearn-quiz-view").getByText("日本", { exact: true })).toBeVisible();
  await expect(picture).toHaveCount(0);
  await page.locator("locklearn-quiz-view button.option").first().click();
  await expect(picture).toHaveText("🗾");
});

test("a wrong choice is shown next to the right answer", async ({ page }) => {
  await main(page).getByRole("button", { name: "Review" }).click();
  await quiz(page).getByRole("button", { name: "Start quiz" }).click();
  await quiz(page).getByRole("button", { name: /river/ }).click();
  await expect(quiz(page).getByRole("listitem").filter({ hasText: "river" })).toContainText(
    "Your choice",
  );
  await expect(quiz(page).getByRole("listitem").filter({ hasText: "Japan" })).toContainText(
    "Correct answer",
  );
  await expect(quiz(page).getByRole("heading", { name: "Not correct" })).toBeVisible();
});

test("a targeted review sends its filter, and empty filters cannot be chosen", async ({ page }) => {
  await intercept(page);
  await main(page).getByRole("button", { name: "Review" }).click();
  await expect(quiz(page).getByRole("radio", { name: "Difficult (0)" })).toBeDisabled();
  await quiz(page).getByRole("radio", { name: "To work on (1)" }).check();
  await quiz(page).getByRole("button", { name: "Start quiz" }).click();
  await expect(quiz(page).getByText("日本", { exact: true })).toBeVisible();
  expect(await sent(page, "locklearn/session/start")).toMatchObject([
    { settings: { review_focus: "to_work_on", quiz_format: "mixed" } },
  ]);
});

test("an unfinished quiz can be ended, and another Track does not offer it", async ({ page }) => {
  await intercept(page, UNFINISHED);
  await reloadHome(page);
  await expect(page.getByRole("button", { name: "End this session" })).toBeVisible();
  await main(page).getByRole("button", { name: "Review" }).click();
  await expect(quiz(page).getByRole("button", { name: "Resume quiz" })).toBeVisible();
  await expect(quiz(page).getByRole("button", { name: "Start quiz" })).toHaveCount(0);

  await quiz(page).getByRole("combobox").selectOption({ index: 1 });
  await expect(quiz(page).getByRole("button", { name: "Resume quiz" })).toHaveCount(0);
  await expect(quiz(page).getByRole("button", { name: "Start quiz" })).toBeVisible();

  await quiz(page).getByRole("combobox").selectOption({ index: 0 });
  await quiz(page).getByRole("button", { name: "End this quiz" }).click();
  await expect(quiz(page).getByRole("button", { name: "Resume quiz" })).toHaveCount(0);
  await expect(quiz(page).getByRole("button", { name: "Start quiz" })).toBeVisible();
  expect(await sent(page, "locklearn/session/complete")).toHaveLength(1);
});

test("Home can end an unfinished session", async ({ page }) => {
  await intercept(page, UNFINISHED);
  await reloadHome(page);
  await page.getByRole("button", { name: "End this session" }).click();
  await expect(page.getByRole("button", { name: "End this session" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Start the review" })).toBeVisible();
});

test("without a card to review there is no button that does nothing", async ({ page }) => {
  await intercept(
    page,
    `if (message.type === "locklearn/session/availability") result.available_now = 0;`,
  );
  await main(page).getByRole("button", { name: "Review" }).click();
  await expect(quiz(page).getByText("No quiz due right now")).toBeVisible();
  await expect(quiz(page).getByRole("button", { name: "Start quiz" })).toHaveCount(0);
  await expect(quiz(page).getByRole("radio")).toHaveCount(0);
});

test("the last answer fills the progress bar", async ({ page }) => {
  await main(page).getByRole("button", { name: "Review" }).click();
  await quiz(page).getByRole("button", { name: "Start quiz" }).click();
  const bar = quiz(page).getByRole("progressbar", { name: "Quiz progress" });
  await expect(bar).toHaveAttribute("aria-valuenow", "0");
  await quiz(page).getByRole("button", { name: /Japan/ }).click();
  await expect(quiz(page).getByRole("heading", { name: "Correct" })).toBeVisible();
  expect(await bar.getAttribute("aria-valuenow")).toBe(await bar.getAttribute("aria-valuemax"));
});

test("a typed reading names its script and Enter checks it", async ({ page }) => {
  await intercept(page, TYPED_READING);
  await main(page).getByRole("button", { name: "Review" }).click();
  await quiz(page).getByRole("radio", { name: "Type the answer" }).check();
  await quiz(page).getByRole("button", { name: "Start quiz" }).click();
  await expect(quiz(page).getByRole("heading", { name: "Type the reading (Hiragana)" })).toBeVisible();
  const field = quiz(page).getByLabel("Your answer");
  await expect(field).toHaveAttribute("lang", "ja");
  await field.press("Enter");
  expect(await sent(page, "locklearn/quiz/evaluate")).toEqual([]);
  await field.fill("えき");
  await field.press("Enter");
  await expect(quiz(page).getByRole("heading", { name: "Correct" })).toBeVisible();
  expect(await sent(page, "locklearn/quiz/evaluate")).toHaveLength(1);
});

test("on a phone the menu steps aside during a session and comes back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await main(page).getByRole("button", { name: "Learn" }).click();
  await page.getByRole("button", { name: "Continue now" }).click();
  await expect(page.getByRole("progressbar", { name: "Session progress" })).toBeVisible();
  await expect(main(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Leave the session" }).click();
  await expect(main(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue now" })).toBeVisible();

  // The browser Back button removes the view: the menu must come back too.
  await page.getByRole("button", { name: "Continue now" }).click();
  await expect(main(page)).toHaveCount(0);
  await page.goBack();
  await expect(main(page)).toBeVisible();
});

test("an exam keeps languages in its questions and its corrections", async ({ page }) => {
  await main(page).getByRole("button", { name: "Review" }).click();
  await page.getByRole("button", { name: "Exam", exact: true }).click();
  await page.getByRole("button", { name: "Start exam" }).click();
  const exam = page.locator("locklearn-exam-view");
  await expect(exam.getByText("日本", { exact: true })).toHaveAttribute("lang", "ja");
  await exam.getByRole("button", { name: "river" }).click();
  await exam.getByRole("button", { name: "Finish and see score" }).click();
  await expect(exam.getByRole("heading", { name: "0 right answers out of 1" })).toBeVisible();
  await expect(exam.getByText("日本", { exact: true })).toHaveAttribute("lang", "ja");
  await expect(exam.getByText("Japan", { exact: true })).toHaveAttribute("lang", "en");
});
