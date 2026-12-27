/** Registration of the service worker and detection of a new release. */
const ACTIVATE_MESSAGE = "locklearn-activate-update";

/**
 * Calls `onReady` when a new version is installed and waits. The argument
 * activates it and reloads the page: call it only when the user agrees.
 */
export async function watchForUpdates(
  scriptUrl: string,
  scope: string,
  onReady: (activate: () => void) => void,
): Promise<void> {
  // Absent on a plain HTTP address: the app works, without installation.
  const container = globalThis.navigator?.serviceWorker;
  if (container === undefined) return;
  const registration = await container.register(scriptUrl, { scope, updateViaCache: "none" });

  const announce = (worker: ServiceWorker) =>
    onReady(() => {
      container.addEventListener("controllerchange", () => globalThis.location.reload(), {
        once: true,
      });
      worker.postMessage(ACTIVATE_MESSAGE);
    });
  // Without a controller this is the first installation, not an update.
  const inspect = (worker: ServiceWorker | null) => {
    if (worker?.state === "installed" && container.controller !== null) announce(worker);
  };

  inspect(registration.waiting);
  registration.addEventListener("updatefound", () => {
    const worker = registration.installing;
    worker?.addEventListener("statechange", () => inspect(worker));
  });
  // An installed app can stay open for days: look again when it comes back.
  globalThis.document.addEventListener("visibilitychange", () => {
    if (globalThis.document.visibilityState === "visible") {
      registration.update().catch(() => undefined);
    }
  });
}
