import { expect, test, type Locator, type Page } from "@playwright/test";

interface DrawHarnessState {
  strokes: number[][][];
  strokeEvents: number;
  changeEvents: number;
}

function harness(page: Page): Promise<DrawHarnessState> {
  return page.evaluate(
    () => (window as unknown as { drawHarness: DrawHarnessState }).drawHarness,
  );
}

async function open(page: Page, query = ""): Promise<Locator> {
  await page.goto(`/e2e/draw.html${query}`);
  const pad = page.locator("locklearn-draw-surface .pad");
  await expect(pad).toBeVisible();
  return pad;
}

async function drawWithMouse(
  page: Page,
  pad: Locator,
  from: [number, number],
  to: [number, number],
): Promise<void> {
  const box = await pad.boundingBox();
  if (box === null) throw new Error("drawing pad has no box");
  const at = (point: [number, number]): [number, number] => [
    box.x + point[0] * box.width,
    box.y + point[1] * box.height,
  ];
  await page.mouse.move(...at(from));
  await page.mouse.down();
  await page.mouse.move(...at([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]), { steps: 6 });
  await page.mouse.move(...at(to), { steps: 6 });
  await page.mouse.up();
}

/** Dispatch one synthetic pointer stroke, to simulate a stylus or a finger. */
async function drawWithPointer(
  pad: Locator,
  pointerType: "pen" | "touch",
  pointerId: number,
  phases: ("down" | "move" | "up")[] = ["down", "move", "up"],
): Promise<void> {
  await pad.evaluate(
    (element, options) => {
      const rect = element.getBoundingClientRect();
      const fire = (type: string, x: number, y: number) =>
        element.dispatchEvent(
          new PointerEvent(type, {
            pointerId: options.pointerId,
            pointerType: options.pointerType,
            clientX: rect.left + x * rect.width,
            clientY: rect.top + y * rect.height,
            pressure: type === "pointerup" ? 0 : 0.6,
            button: 0,
            bubbles: true,
            cancelable: true,
          }),
        );
      if (options.phases.includes("down")) fire("pointerdown", 0.3, 0.3);
      if (options.phases.includes("move")) {
        fire("pointermove", 0.5, 0.4);
        fire("pointermove", 0.7, 0.5);
      }
      if (options.phases.includes("up")) fire("pointerup", 0.7, 0.5);
    },
    { pointerType, pointerId, phases },
  );
}

test("reports a mouse stroke in unit coordinates", async ({ page }) => {
  const pad = await open(page);
  await drawWithMouse(page, pad, [0.2, 0.5], [0.8, 0.5]);

  const state = await harness(page);
  expect(state.strokeEvents).toBe(1);
  const stroke = state.strokes[0];
  expect(stroke[0][0]).toBeCloseTo(0.2, 1);
  expect(stroke[0][1]).toBeCloseTo(0.5, 1);
  expect(stroke[stroke.length - 1][0]).toBeCloseTo(0.8, 1);
  expect(stroke.every((point) => point.length === 2)).toBe(true);
  await expect(page.locator("locklearn-draw-surface .status")).toHaveText("1 stroke drawn");
});

test("undoes and clears strokes with buttons and the keyboard", async ({ page }) => {
  const pad = await open(page);
  const status = page.locator("locklearn-draw-surface .status");
  await expect(page.getByRole("button", { name: "Undo last stroke" })).toBeDisabled();

  await drawWithMouse(page, pad, [0.2, 0.5], [0.8, 0.5]);
  await drawWithMouse(page, pad, [0.5, 0.2], [0.5, 0.8]);
  await drawWithMouse(page, pad, [0.2, 0.2], [0.4, 0.4]);
  await expect(status).toHaveText("3 strokes drawn");

  await page.getByRole("button", { name: "Undo last stroke" }).click();
  await expect(status).toHaveText("2 strokes drawn");
  await pad.focus();
  await page.keyboard.press("Backspace");
  await expect(status).toHaveText("1 stroke drawn");
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(status).toHaveText("0 strokes drawn");

  const state = await harness(page);
  expect(state.strokes).toEqual([]);
  expect(state.changeEvents).toBe(3);
});

test("ignores a resting palm while a stylus is in use", async ({ page }) => {
  const pad = await open(page);
  await drawWithPointer(pad, "pen", 11);
  await drawWithPointer(pad, "touch", 12);

  const state = await harness(page);
  expect(state.strokeEvents).toBe(1);
  expect(state.strokes).toHaveLength(1);
});

test("lets a stylus take over from a palm that landed first", async ({ page }) => {
  const pad = await open(page);
  await drawWithPointer(pad, "touch", 31, ["down", "move"]);
  await drawWithPointer(pad, "pen", 32);
  expect((await harness(page)).strokeEvents).toBe(1);

  await drawWithPointer(pad, "touch", 31, ["up"]);
  const state = await harness(page);
  expect(state.strokeEvents).toBe(1);
  expect(state.strokes).toHaveLength(1);
});

test("keeps working after being moved in the page during a stroke", async ({ page }) => {
  const pad = await open(page);
  await drawWithPointer(pad, "touch", 41, ["down", "move"]);
  await page.evaluate(() => {
    const surface = document.querySelector("locklearn-draw-surface");
    if (surface === null) throw new Error("no drawing surface");
    const holder = document.createElement("div");
    document.body.append(holder);
    holder.append(surface);
    surface.style.setProperty("--ll-draw-max-size", "200px");
  });

  // The interrupted stroke is dropped and the next pointer may draw.
  await drawWithPointer(pad, "touch", 42);
  expect((await harness(page)).strokeEvents).toBe(1);

  // The ink bitmap follows the new size of the surface.
  await expect
    .poll(() =>
      page
        .locator("locklearn-draw-surface canvas")
        .evaluate(
          (canvas: HTMLCanvasElement) =>
            canvas.width - Math.round(canvas.clientWidth * window.devicePixelRatio),
        ),
    )
    .toBe(0);
  const width = await page
    .locator("locklearn-draw-surface canvas")
    .evaluate((canvas: HTMLCanvasElement) => canvas.clientWidth);
  expect(width).toBeLessThanOrEqual(200);
});

test("ends the stroke when the pointer capture is lost", async ({ page }) => {
  const pad = await open(page);
  await drawWithPointer(pad, "touch", 51, ["down", "move"]);
  await pad.evaluate((element) =>
    element.dispatchEvent(
      new PointerEvent("lostpointercapture", { pointerId: 51, pointerType: "touch" }),
    ),
  );
  expect((await harness(page)).strokeEvents).toBe(1);

  // A late pointerup for the same pointer adds nothing, and drawing goes on.
  await drawWithPointer(pad, "touch", 51, ["up"]);
  expect((await harness(page)).strokeEvents).toBe(1);
  await drawWithPointer(pad, "touch", 52);
  expect((await harness(page)).strokeEvents).toBe(2);
});

test("lets only one finger draw at a time", async ({ page }) => {
  const pad = await open(page);
  await drawWithPointer(pad, "touch", 21, ["down", "move"]);
  await drawWithPointer(pad, "touch", 22);
  await drawWithPointer(pad, "touch", 21, ["up"]);

  const state = await harness(page);
  expect(state.strokeEvents).toBe(1);
});

test("shows the guide from the model and hides it on request", async ({ page }) => {
  await open(page);
  const surface = page.locator("locklearn-draw-surface");
  await expect(surface.locator("polyline.ghost")).toHaveCount(2);
  await expect(surface.locator("text.number")).toHaveText(["1", "2"]);
  await expect(surface.locator("circle.start")).toHaveCount(1);
  // Numbers and the start mark sit above the ink, so drawn strokes do not hide them.
  await expect(surface.locator("canvas ~ svg text.number")).toHaveCount(2);
  await expect(surface.locator("canvas ~ svg circle.start")).toHaveCount(1);
  await expect(surface.locator("canvas ~ svg polyline.ghost")).toHaveCount(0);

  await open(page, "?guide=none");
  await expect(surface.locator("polyline.ghost")).toHaveCount(0);
  await expect(surface.locator("text.number")).toHaveCount(0);
});

test("does not draw when disabled", async ({ page }) => {
  const pad = await open(page, "?disabled=1");
  await drawWithMouse(page, pad, [0.2, 0.5], [0.8, 0.5]);

  expect((await harness(page)).strokeEvents).toBe(0);
});
