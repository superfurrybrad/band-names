"use strict";
/* Keeps a copy of the page so it opens without signal. With signal, the newest files are
   always fetched first, so edits show up without changing anything here. New files used by
   the page need adding to FILES. */
const CACHE = "stupid-band-names";
const FONTS = ["abril-fatface", "anton", "bungee", "caveat-brush", "im-fell-english", "lilita-one", "mr-dafoe", "pacifico", "permanent-marker", "pirata-one", "racing-sans-one", "righteous", "russo-one", "saira-stencil-one", "shrikhand", "sofia-sans-semi-condensed", "spicy-rice"];
const FILES = ["./", "style.css", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png",
  ...["data", "stories", "art", "art-combos", "poster-tools", "posters-classic", "posters", "posters-more", "festival", "bandpage", "music", "app"].map(f => `${f}.js`),
  ...FONTS.map(f => `fonts/${f}.woff2`)];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok) e.waitUntil(cache.put(e.request, fresh.clone()));
      return fresh;
    } catch (error) {
      const kept = await cache.match(e.request, { ignoreSearch: true });
      if (kept) return kept;
      throw error;
    }
  })());
});
