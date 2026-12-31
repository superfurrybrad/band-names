"use strict";
/* Keeps a copy of the page so it opens without signal. With signal, the newest files are
   always fetched first, so edits show up without changing anything here. New files used by
   the page need adding to FILES.
   Browsers hold on to files for 10 minutes, so after an update they can mix a new page with
   old styling. "no-cache" makes them ask the site whether each file has changed. */
const CACHE = "stupid-band-names";
const FONTS = ["abril-fatface", "anton", "bungee", "caprasimo", "caveat-brush", "im-fell-english", "lilita-one", "mr-dafoe", "pacifico", "permanent-marker", "pirata-one", "racing-sans-one", "righteous", "russo-one", "shrikhand", "sofia-sans-semi-condensed", "spicy-rice",
  "texturina", "vollkorn", "oxanium", "special-elite", "gluten", "jost", "fredoka", "exo-2"];
const FILES = ["./", "style.css", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "patterns/carpet.svg", "patterns/wallpaper.svg",
  ...["data", "stories", "art", "art-combos", "poster-tools", "posters-classic", "posters", "posters-more", "posters-new", "posters-real", "posters-scenes", "festival", "bandpage", "music", "app"].map(f => `${f}.js`),
  ...FONTS.map(f => `fonts/${f}.woff2`),
  // The steel pictures in photos/metal and scenes in photos/scenes are kept once seen. Without them a poster uses a drawing.
  ...["brick", "cat", "coffee", "grain", "raccoon", "rocket", "stars"].map(f => `photos/${f}.webp`)];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: "no-cache" })))));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const settled = /\.(woff2|png|webp)$/.test(e.request.url); // fonts, icons and photographs don't change
      const fresh = await fetch(e.request.mode === "navigate" ? e.request.url : e.request, settled ? {} : { cache: "no-cache" });
      if (fresh.ok) e.waitUntil(cache.put(e.request.url.split("?")[0], fresh.clone()));
      return fresh;
    } catch (error) {
      const kept = await cache.match(e.request, { ignoreSearch: true });
      if (kept) return kept;
      if (e.request.url.endsWith(".webp")) return new Response(null, { status: 204 }); // nothing here: the poster copes
      throw error;
    }
  })());
});
