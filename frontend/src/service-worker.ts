import { ACTIVATE_MESSAGE, CACHE_PREFIX, classify, type ShellConfig } from "./shell-cache";

/**
 * Service worker of the standalone app (ADR-0060). It keeps the app shell only:
 * the entry page, the two scripts and the fonts. It never touches WebSocket
 * traffic, authentication or any other Home Assistant address.
 *
 * The backend writes `__LOCKLEARN_SHELL__` in front of this script, so that the
 * script changes with every release and the browser sees the update.
 */
interface WorkerEvent extends Event {
  waitUntil(promise: Promise<unknown>): void;
}
interface WorkerFetchEvent extends WorkerEvent {
  request: Request;
  respondWith(response: Promise<Response>): void;
}
interface WorkerScope {
  __LOCKLEARN_SHELL__?: ShellConfig;
  location: Location;
  skipWaiting(): Promise<void>;
  addEventListener(type: "install" | "activate", listener: (event: WorkerEvent) => void): void;
  addEventListener(type: "fetch", listener: (event: WorkerFetchEvent) => void): void;
  addEventListener(type: "message", listener: (event: MessageEvent) => void): void;
}

function start(worker: WorkerScope, shell: ShellConfig): void {
  const cacheName = CACHE_PREFIX + shell.version;

  /** The server first, so that a release is seen at once; the kept page otherwise. */
  async function page(request: Request): Promise<Response> {
    const kept = () => caches.match(shell.page, { cacheName, ignoreVary: true });
    try {
      const response = await fetch(request);
      // A proxy answers 5xx while Home Assistant restarts.
      return response.status < 500 ? response : ((await kept()) ?? response);
    } catch (error) {
      const response = await kept();
      if (response === undefined) throw error;
      return response;
    }
  }

  /** The address of a shell file contains the hash of its content. */
  async function asset(request: Request): Promise<Response> {
    const cache = await caches.open(cacheName);
    // The address alone identifies the content, whatever a proxy adds to `Vary`.
    const kept = await cache.match(request, { ignoreVary: true });
    if (kept !== undefined) return kept;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  }

  worker.addEventListener("install", (event) => {
    event.waitUntil(
      caches.open(cacheName).then((cache) => cache.addAll([shell.page, ...shell.assets])),
    );
  });
  worker.addEventListener("activate", (event) => {
    event.waitUntil(
      caches
        .keys()
        .then((names) =>
          Promise.all(
            names
              .filter((name) => name.startsWith(CACHE_PREFIX) && name !== cacheName)
              .map((name) => caches.delete(name)),
          ),
        ),
    );
  });
  // A new version waits until the user agrees to reload.
  worker.addEventListener("message", (event) => {
    if (event.data === ACTIVATE_MESSAGE) void worker.skipWaiting();
  });
  worker.addEventListener("fetch", (event) => {
    const kind = classify(event.request, shell, worker.location.origin);
    if (kind === "page") event.respondWith(page(event.request));
    else if (kind === "asset") event.respondWith(asset(event.request));
  });
}

const worker = globalThis as unknown as WorkerScope;
if (worker.__LOCKLEARN_SHELL__ !== undefined) start(worker, worker.__LOCKLEARN_SHELL__);
