const CACHE = "exam-prep-v4";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const STAMP = "x-cached-at";
const SKIP = [/^\/api\/auth/, /^\/auth\//, /^\/login/, /^\/signup/, /^\/forgot/, /^\/api\/ai\//, /^\/api\/v1\/app-version/];

const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") || /\.(?:png|jpe?g|svg|webp|gif|ico|woff2?|mp3|ogg|wav)$/i.test(url.pathname);
const keyOf = (request) => new Request(request.url + (request.headers.get("RSC") ? "#rsc" : ""));

const stamped = (response) => {
  const headers = new Headers(response.headers);
  headers.set(STAMP, String(Date.now()));
  return new Response(response.clone().body, { status: response.status, statusText: response.statusText, headers });
};
const fresh = (response) => Date.now() - Number(response.headers.get(STAMP) || 0) < MAX_AGE_MS;
const cacheable = (response) => response.status === 200 && response.type === "basic";

async function store(cache, key, response) {
  if (!response.redirected) return cache.put(key, stamped(response));
  const target = new URL(response.url);
  if (target.origin !== self.location.origin || SKIP.some((pattern) => pattern.test(target.pathname))) return cache.delete(key);
  await cache.put(new Request(target.href), stamped(response));
  await cache.put(key, stamped(Response.redirect(target.href, 302)));
}

const fetchFollowing = (request) =>
  request.mode === "navigate"
    ? fetch(request.url, { credentials: "same-origin", redirect: "follow", headers: { Accept: request.headers.get("Accept") || "text/html" } })
    : fetch(request);

const asNavigationResult = (response) => (response.redirected ? Response.redirect(response.url, 302) : response);

async function staticFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (cacheable(response)) await cache.put(request, response.clone());
  return response;
}

// A page cached before a deploy names JS/CSS files the server no longer has: opening it breaks the page.
async function filesAlive(page) {
  const files = new Set((await page.clone().text()).match(/static\/(?:chunks|css)\/[^"'\\?\s<>]+\.(?:js|css)/g));
  const alive = await Promise.all(
    [...files].map((file) =>
      staticFirst(new Request(`${self.location.origin}/_next/${file}`)).then(
        (response) => response.status !== 404,
        () => true, // offline: keep serving the cached page
      ),
    ),
  );
  return alive.every(Boolean);
}

async function staleWhileRevalidate(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  const key = keyOf(request);
  const hit = await cache.match(key);
  const refresh = fetchFollowing(request).then(async (response) => {
    if (cacheable(response)) await store(cache, key, response.clone());
    return asNavigationResult(response);
  });
  if (hit && fresh(hit) && (await filesAlive(hit))) {
    event.waitUntil(refresh.catch(() => undefined));
    return hit;
  }
  try {
    return await refresh;
  } catch (error) {
    if (hit) return hit;
    throw error;
  }
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "clear") event.waitUntil(caches.delete(CACHE));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.method !== "GET") {
    event.waitUntil(caches.delete(CACHE));
    return;
  }
  if (SKIP.some((pattern) => pattern.test(url.pathname))) return;
  if (isStatic(url)) {
    event.respondWith(staticFirst(request));
    return;
  }
  const isPage = request.mode === "navigate" || request.headers.get("RSC") || url.pathname.startsWith("/api/v1/");
  if (isPage) event.respondWith(staleWhileRevalidate(event));
});
