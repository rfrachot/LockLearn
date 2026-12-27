const h = "locklearn-shell-", p = "locklearn-activate-update";
function f(n, s, c) {
  const i = new URL(n.url);
  return n.method !== "GET" || i.origin !== c ? "other" : n.mode === "navigate" ? i.pathname.startsWith(s.page) ? "page" : "other" : s.assets.includes(i.pathname + i.search) || i.pathname.startsWith(s.fonts) ? "asset" : "other";
}
function u(n, s) {
  const c = h + s.version;
  async function i(t) {
    const e = () => caches.match(s.page, { cacheName: c, ignoreVary: !0 });
    try {
      const a = await fetch(t);
      return a.status < 500 ? a : await e() ?? a;
    } catch (a) {
      const o = await e();
      if (o === void 0) throw a;
      return o;
    }
  }
  async function d(t) {
    const e = await caches.open(c), a = await e.match(t, { ignoreVary: !0 });
    if (a !== void 0) return a;
    const o = await fetch(t);
    return o.ok && await e.put(t, o.clone()), o;
  }
  n.addEventListener("install", (t) => {
    t.waitUntil(
      caches.open(c).then((e) => e.addAll([s.page, ...s.assets]))
    );
  }), n.addEventListener("activate", (t) => {
    t.waitUntil(
      caches.keys().then(
        (e) => Promise.all(
          e.filter((a) => a.startsWith(h) && a !== c).map((a) => caches.delete(a))
        )
      )
    );
  }), n.addEventListener("message", (t) => {
    t.data === p && n.skipWaiting();
  }), n.addEventListener("fetch", (t) => {
    const e = f(t.request, s, n.location.origin);
    e === "page" ? t.respondWith(i(t.request)) : e === "asset" && t.respondWith(d(t.request));
  });
}
const r = globalThis;
r.__LOCKLEARN_SHELL__ !== void 0 && u(r, r.__LOCKLEARN_SHELL__);
