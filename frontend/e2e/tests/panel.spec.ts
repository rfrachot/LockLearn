import { expect, test, type Page } from "@playwright/test";

const main = (page: Page) => page.getByRole("navigation", { name: "Main navigation" });

async function openMain(page: Page, name: string): Promise<void> {
  await main(page).getByRole("button", { name, exact: true }).click();
}

async function openExam(page: Page): Promise<void> {
  await openMain(page, "Review");
  await page.getByRole("button", { name: "Exam", exact: true }).click();
}

async function openManagement(page: Page, name: string): Promise<void> {
  await page.getByRole("button", { name: "Manage", exact: true }).click();
  // The entries are slotted: they belong to the sheet element, not to its dialog.
  await page.locator("ll-sheet").getByRole("button", { name, exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/");
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
});

test("core shell routes through Home, Learn, Quiz, Stats and Profiles", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Japanese Core", exact: true })).toBeVisible();

  await openMain(page, "Learn");
  await page.getByRole("button", { name: "Continue now" }).click();
  await expect(page.locator('[lang="ja"] ruby').first()).toBeVisible();
  await expect(page.locator('[lang="ja"] rt').first()).toContainText("に");

  await openMain(page, "Review");
  await expect(page.getByRole("button", { name: "Start quiz" })).toBeVisible();
  await page.getByRole("button", { name: "Start quiz" }).click();
  await expect(page.locator("locklearn-quiz-view .prompt")).toContainText("日本");
  await page.getByRole("button", { name: /1\. Japan/ }).click();
  await expect(page.getByText("Correct", { exact: true })).toBeVisible();

  await openMain(page, "Progress");
  await expect(page.getByRole("heading", { name: "Progress", exact: true })).toBeVisible();
  await expect(page.getByText("80%")).toBeVisible();

  await openManagement(page, "Profiles");
  await expect(page.getByRole("heading", { name: "Profiles" })).toBeVisible();
});

test("keyboard navigation exposes visible focus without polling", async ({ page }) => {
  await page.keyboard.press("Tab");
  const focused = main(page).getByRole("button", { name: "Home" });
  await expect(focused).toBeFocused();

  const outlineStyle = await focused.evaluate((element) => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
  expect(outlineStyle.style).not.toBe("none");
  expect(outlineStyle.width).not.toBe("0px");

  await page.waitForTimeout(250);
  await expect(page.getByRole("heading", { name: "E2E Profile" })).toBeVisible();
});


test("Learn and Quiz explain readiness before a session starts", async ({ page }) => {
  await openMain(page, "Learn");
  await expect(
    page.getByText("Nothing to learn right now", { exact: true }),
  ).toBeVisible();
  // Short by default: the figures come on demand.
  await expect(page.getByText("Cards already started", { exact: true })).toBeHidden();
  await page.locator("summary").filter({ hasText: "Details and explanations" }).click();
  await expect(page.getByText("Cards already started", { exact: true })).toBeVisible();
  await expect(page.getByText("Cards left to discover in this Track", { exact: true })).toBeVisible();
  await expect(page.getByText("New cards still allowed today", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue now" })).toBeVisible();

  await openMain(page, "Review");
  await expect(page.getByRole("heading", { name: "1 card is ready to review" })).toBeVisible();
});

test("Exam exposes closed-book setup options before starting", async ({ page }) => {
  await openExam(page);
  await expect(page.getByRole("heading", { name: "Exam" })).toBeVisible();
  await expect(page.getByText("Answers are final. Corrections and score appear only at the end.")).toBeVisible();
  await page.locator("summary").filter({ hasText: "More options" }).click();
  await expect(page.getByText("Content types", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Direction")).toBeVisible();
  await expect(page.getByLabel("Pack (optional id)")).toBeVisible();
  await expect(page.getByLabel("Level (optional level tag)")).toBeVisible();
  await expect(page.getByLabel("Tags (comma-separated)")).toBeVisible();
  await expect(page.getByLabel("Options per MCQ")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start exam" })).toBeVisible();
});

test("Undo of an already-known introduction uses the canonical reversal", async ({ page }) => {
  await openMain(page, "Learn");
  await page.getByRole("button", { name: "Continue now" }).click();
  await page.evaluate(() => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: {
        callWS: (message: Record<string, unknown>) => Promise<unknown>;
      };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    const calls: string[] = [];
    hass.callWS = async (message) => {
      calls.push(String(message.type));
      return original(message);
    };
    Object.assign(window, { __LOCKLEARN_E2E_CALLS__: calls });
  });

  await page.getByRole("button", { name: "I already know this card" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("The already-known mark was undone.")).toBeVisible();
  const calls = await page.evaluate(() =>
    (window as unknown as { __LOCKLEARN_E2E_CALLS__: string[] }).__LOCKLEARN_E2E_CALLS__,
  );
  expect(calls).toContain("locklearn/cards/learn_instead");
  expect(calls).not.toContain("locklearn/progress/undo_last");
});

test("Save and leave keeps the selected Profile when refresh returns late", async ({ page }) => {
  await openManagement(page, "Tracks");
  await page.evaluate(() => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: {
        callWS: (message: Record<string, unknown>) => Promise<unknown>;
      };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    let saved = false;
    hass.callWS = async (message) => {
      if (message.type === "locklearn/tracks/update") saved = true;
      if (saved && message.type === "locklearn/profiles/list") {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      return original(message);
    };
  });
  const name = page.locator("locklearn-management-view form.track-form").first().locator('input[name="name"]');
  await name.fill("Japanese Core edited");
  await page.getByRole("combobox").first().selectOption("profile-other");
  await page.getByRole("dialog", { name: "Unsaved changes" })
    .getByRole("button", { name: "Save and leave" }).click();
  await expect(page.getByRole("combobox").first()).toHaveValue("profile-other");
  await page.waitForTimeout(350);
  await expect(page.getByRole("combobox").first()).toHaveValue("profile-other");
});

test("Discard restores saved Track details and plan values", async ({ page }) => {
  await openManagement(page, "Tracks");
  const details = page.locator('locklearn-management-view form[data-save-scope="track-ja:details"]');
  const name = details.locator('input[name="name"]');
  await name.fill("Unsaved name");
  await details.getByRole("button", { name: "Discard changes" }).click();
  await expect(name).toHaveValue("Japanese Core");
  await expect(details.getByRole("button", { name: "Save changes" })).toBeHidden();

  await page.locator("summary").filter({ hasText: "Learning pace & goal" }).first().click();
  const plan = page.locator('locklearn-management-view form[data-save-scope="track-ja:plan"]');
  const newPerDay = plan.locator('input[name="new"]');
  const savedValue = await newPerDay.inputValue();
  await newPerDay.fill("5");
  await plan.getByRole("button", { name: "Discard changes" }).click();
  await expect(newPerDay).toHaveValue(savedValue);
  await expect(plan.getByRole("button", { name: "Save changes" })).toBeHidden();
});

test("multi-Track cards keep advanced settings and plans attached to each Track", async ({ page }) => {
  await openManagement(page, "Tracks");
  await expect(page.getByRole("heading", { name: "Japanese Core" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "French Core" })).toBeVisible();

  const advanced = page.locator("summary").filter({ hasText: "Fine tuning" });
  const plans = page.locator("summary").filter({ hasText: "Learning pace & goal" });
  await expect(advanced).toHaveCount(2);
  await expect(plans).toHaveCount(2);

  const japaneseCard = page
    .getByRole("heading", { name: "Japanese Core" })
    .locator("xpath=ancestor::article[1]");
  const cardBox = await japaneseCard.boundingBox();
  const sectionBox = await japaneseCard.locator("details").first().boundingBox();
  expect(cardBox).not.toBeNull();
  expect(sectionBox).not.toBeNull();
  expect((sectionBox?.width ?? 0) / (cardBox?.width ?? 1)).toBeGreaterThan(0.8);

  await advanced.first().click();
  await plans.nth(1).click();
  await expect(japaneseCard.getByText("Main Track", { exact: true })).toBeVisible();
  const frenchCard = page
    .getByRole("heading", { name: "French Core" })
    .locator("xpath=ancestor::article[1]");
  await expect(frenchCard.getByRole("spinbutton", { name: /New cards per day/ })).toBeVisible();
});

test("Companion targets render as separate readable cards", async ({ page }) => {
  await openManagement(page, "Settings");
  await expect(page.getByRole("heading", { name: "Pixel 9 Pro" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Galaxy Tab" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Test notification" })).toHaveCount(2);
  await expect(page.locator("form.target-card summary").filter({ hasText: "More options" })).toHaveCount(2);
});

test("management cards do not overflow a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openManagement(page, "Tracks");
  await page.locator("summary").filter({ hasText: "Fine tuning" }).first().click();

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("the header never widens the page", async ({ page }) => {
  for (const width of [390, 760, 1100]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(
        () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        { message: `${width}px` },
      )
      .toBeLessThanOrEqual(0);
  }
});

test("every route keeps its URL and highlights its destination", async ({ page }) => {
  const destinations: Record<string, string | null> = {
    "": "Home",
    "/learn": "Learn",
    "/quiz": "Review",
    "/exam": "Review",
    "/play": "Play",
    "/stats": "Progress",
    "/profiles": null,
    "/tracks": null,
    "/packs": null,
    "/sources": null,
    "/settings": null,
  };
  const current = main(page).locator("[aria-current]");
  for (const [path, destination] of Object.entries(destinations)) {
    await page.evaluate((url) => {
      history.pushState({}, "", url);
      dispatchEvent(new PopStateEvent("popstate"));
    }, `/locklearn${path}`);
    if (destination === null) await expect(current, path).toHaveCount(0);
    else await expect(current, path).toHaveText(destination);
    expect(new URL(page.url()).pathname).toBe(`/locklearn${path}`);
  }
});

test("the phone layout keeps five destinations at the bottom", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const buttons = main(page).getByRole("button");
  await expect(buttons).toHaveText(["Home", "Learn", "Review", "Play", "Progress"]);
  await expect
    .poll(async () => {
      const box = await main(page).boundingBox();
      return box === null ? 0 : Math.round(box.y + box.height);
    })
    .toBe(844);
  await openMain(page, "Play");
  await page.getByRole("button", { name: "Go to Writing" }).click();
  await expect(page.locator("locklearn-draw-view")).toBeVisible();
});

test("an unsaved form is still protected from the Manage menu", async ({ page }) => {
  await openManagement(page, "Tracks");
  await page.locator('locklearn-management-view input[name="name"]').first().fill("Edited");
  await openManagement(page, "Packs");
  await expect(page.getByRole("dialog", { name: "Unsaved changes" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Manage" })).toBeHidden();
});

test("the Home Assistant menu can be opened when its sidebar is hidden", async ({ page }) => {
  const button = page.getByRole("button", { name: "Open the Home Assistant menu" });
  await expect(button).toHaveCount(0);
  await page.evaluate(() => {
    Object.assign(document.querySelector("locklearn-panel")!, { narrow: true });
    document.body.addEventListener("hass-toggle-menu", () => (document.title = "menu opened"));
  });
  await button.click();
  await expect(page).toHaveTitle("menu opened");
});

test("keyboard alone reaches a management screen", async ({ page }) => {
  await page.getByRole("button", { name: "Manage", exact: true }).focus();
  await page.keyboard.press("Enter");
  const packs = page.locator("ll-sheet").getByRole("button", { name: "Packs" });
  for (let step = 0; step < 6; step += 1) {
    if (await packs.evaluate((element) => element.matches(":focus"))) break;
    await page.keyboard.press("Tab");
  }
  await expect(packs).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Packs" }).first()).toBeVisible();
});

// Lit sets a select's value before its options exist: without a selected option
// the browser silently shows, and submits, the first one.
test("saving a Track keeps its languages", async ({ page }) => {
  await openManagement(page, "Tracks");
  const details = page.locator('form[data-save-scope="track-ja:details"]');
  // The first option for the source is French.
  await page.evaluate(() => {
    const hass = (window as unknown as {
      __LOCKLEARN_E2E_HASS__: { callWS: (message: Record<string, unknown>) => Promise<unknown> };
    }).__LOCKLEARN_E2E_HASS__;
    const original = hass.callWS.bind(hass);
    hass.callWS = async (message) => {
      if (message.type === "locklearn/tracks/update") {
        Object.assign(window, { __LOCKLEARN_E2E_UPDATE__: message });
      }
      return original(message);
    };
  });
  await expect(details.locator('select[name="source"]')).toHaveValue("ja");
  await details.locator('input[name="name"]').fill("Renamed");
  await details.getByRole("button", { name: "Save changes" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { __LOCKLEARN_E2E_UPDATE__?: unknown }).__LOCKLEARN_E2E_UPDATE__,
      ),
    )
    .toMatchObject({ name: "Renamed", source_language: "ja", target_language: "en" });
});

test("the exam setup shows the values it will use", async ({ page }) => {
  await openExam(page);
  await expect(page.getByLabel("Number of questions")).toHaveValue("20");
  await expect(page.getByLabel("Options per MCQ")).toHaveValue("4");
});

// French labels are longer than English ones: they must stay on one line and fit.
for (const width of [960, 1100, 1400]) {
  test(`the French top navigation fits at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => {
      const panel = document.querySelector("locklearn-panel")! as HTMLElement & { hass: object };
      panel.hass = { ...panel.hass, locale: { language: "fr" } };
    });
    const buttons = page
      .getByRole("navigation", { name: "Navigation principale" })
      .getByRole("button");
    await expect(buttons).toHaveCount(5);
    await expect
      .poll(() =>
        buttons.evaluateAll((items) =>
          items.map((item) => {
            const range = document.createRange();
            range.selectNodeContents(item);
            const text = [...item.childNodes].filter((node) => node.textContent?.trim());
            range.selectNodeContents(text.at(-1)!);
            return range.getClientRects().length;
          }),
        ),
      )
      .toEqual([1, 1, 1, 1, 1]);
    const overflow = await page.evaluate(() => {
      const header = document.querySelector("locklearn-panel")!.shadowRoot!.querySelector("header")!;
      return header.scrollWidth - header.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByRole("button", { name: "Gérer" })).toBeInViewport({ ratio: 1 });
  });
}
