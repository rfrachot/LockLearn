import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const APP = "/locklearn_app/";
type Message = Record<string, unknown> & { id: number; type: string };

/** A Home Assistant WebSocket answered by the fake `hass` of the panel harness. */
async function fakeHomeAssistant(context: BrowserContext, page: Page): Promise<string[]> {
  const harness = await context.newPage();
  await harness.goto("/e2e/");
  await harness.waitForFunction(() => "__LOCKLEARN_E2E_HASS__" in window);
  const received: string[] = [];
  await page.routeWebSocket("**/api/websocket", (socket) => {
    socket.onMessage(async (raw) => {
      const message = JSON.parse(String(raw)) as Message;
      received.push(message.type);
      const reply = (value: object) => socket.send(JSON.stringify(value));
      if (message.type === "auth") return reply({ type: "auth_ok" });
      if (message.type === "ping") return reply({ id: message.id, type: "pong" });
      if (message.type === "frontend/get_user_data") {
        const value = { language: "en" };
        return reply({ id: message.id, type: "result", success: true, result: { value } });
      }
      const result = await harness.evaluate(
        (command) =>
          (
            window as unknown as {
              __LOCKLEARN_E2E_HASS__: { callWS(message: unknown): Promise<unknown> };
            }
          ).__LOCKLEARN_E2E_HASS__.callWS(command),
        message,
      );
      reply({ id: message.id, type: "result", success: true, result });
    });
    socket.send(JSON.stringify({ type: "auth_required" }));
  });
  return received;
}

const signIn = (page: Page) => page.getByRole("button", { name: "Sign in with Home Assistant" });
const home = (page: Page) => page.getByRole("heading", { name: "E2E Profile" });
const stored = (page: Page) => page.evaluate(() => JSON.stringify({ ...localStorage }));

let problems: string[] = [];
test.beforeEach(({ page }) => {
  problems = [];
  // The policy of the page forbids inline scripts and other origins.
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text())) problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
});
test.afterEach(() => expect(problems).toEqual([]));

test("signs in with Home Assistant and shows the panel", async ({ context, page }) => {
  await fakeHomeAssistant(context, page);
  await page.goto(APP);
  await signIn(page).click();
  await expect(home(page)).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
  expect(await stored(page)).not.toContain("e2e-");

  // Not kept on this device: the next opening asks again.
  await page.reload();
  await expect(signIn(page)).toBeVisible();
});

test("stays signed in only when asked, then signs out completely", async ({ context, page }) => {
  await fakeHomeAssistant(context, page);
  await page.goto(APP);
  await page.getByRole("checkbox", { name: "Stay signed in on this device" }).check();
  await signIn(page).click();
  await expect(home(page)).toBeVisible();
  expect(await stored(page)).toContain("e2e-refresh");
  expect(await stored(page)).not.toContain("e2e-access");

  await page.reload();
  await expect(home(page)).toBeVisible();

  const revoked = page.waitForRequest("**/auth/revoke");
  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await page.getByRole("button", { name: "Sign out of this device" }).click();
  expect((await revoked).postData()).toBe("token=e2e-refresh");
  await expect(page.getByText("You are signed out.")).toBeVisible();
  expect(await stored(page)).toBe("{}");
});

test("navigation stays inside the app", async ({ context, page }) => {
  await fakeHomeAssistant(context, page);
  await page.goto(APP);
  await page.getByRole("checkbox").check();
  await signIn(page).click();
  await page.getByRole("button", { name: "Progress", exact: true }).click();
  await expect(page).toHaveURL(/\/locklearn_app\/stats$/);
  await page.reload();
  await expect(page.locator("locklearn-stats-view")).toBeVisible();
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/locklearn_app\/$/);
  await expect(page.getByRole("button", { name: "Open the Home Assistant menu" })).toHaveCount(0);
});

test("a return that this browser did not ask for is refused", async ({ page }) => {
  let exchanged = false;
  page.on("request", (request) => (exchanged ||= request.url().endsWith("/auth/token")));
  await page.goto(`${APP}?code=foreign&state=forged`);
  await expect(page.getByText("The sign-in did not succeed.")).toBeVisible();
  expect(exchanged).toBe(false);
  expect(new URL(page.url()).search).toBe("");
});

test("a session revoked in Home Assistant leads back to the sign-in", async ({ page }) => {
  await page.goto(APP);
  await page.evaluate(() => localStorage.setItem("locklearn:refresh-token", "revoked"));
  await page.reload();
  await expect(signIn(page)).toBeVisible();
  expect(await stored(page)).toBe("{}");
});

test("the installed shell opens without network and says so", async ({ context, page }) => {
  await page.goto(APP);
  await page.evaluate(async () => {
    localStorage.setItem("locklearn:refresh-token", "kept");
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.goto(`${APP}learn`);
  await expect(page.getByRole("heading", { name: "Home Assistant does not answer" })).toBeVisible();
  expect(await stored(page)).toContain("kept");
});

test("a new version waits for consent, then replaces the old one", async ({ context, page, baseURL }) => {
  await fakeHomeAssistant(context, page);
  await page.goto(APP);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.getByRole("checkbox").check();
  await signIn(page).click();
  await expect(home(page)).toBeVisible();
  await expect(page.getByText("A new version of LockLearn is ready.")).toHaveCount(0);

  await context.addCookies([{ name: "ll-release", value: "2", url: baseURL ?? "" }]);
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.getRegistration())?.update();
  });
  await expect(page.getByText("A new version of LockLearn is ready.")).toBeVisible();
  const caches = () => page.evaluate(() => window.caches.keys());
  expect((await caches()).sort()).toEqual(["locklearn-shell-1", "locklearn-shell-2"]);

  await Promise.all([
    page.waitForEvent("load"),
    page.getByRole("button", { name: "Reload", exact: true }).click(),
  ]);
  await expect(home(page)).toBeVisible();
  await expect(page.getByText("A new version of LockLearn is ready.")).toHaveCount(0);
  await expect.poll(caches).toEqual(["locklearn-shell-2"]);
});
