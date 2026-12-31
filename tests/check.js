"use strict";
/* Checks the page in a real browser. Needs Node and Playwright: node tests/check.js
   Most important check: bands saved by older versions must keep the same poster.
   saved-bands.json holds bands from each version and what their posters should be, so never
   update what it expects to make a failure go away. Add new bands when "art" goes up in app.js. */
const { chromium } = require("playwright");
const fs = require("fs"), http = require("http"), path = require("path");
const root = path.join(__dirname, ".."), saved = JSON.parse(fs.readFileSync(path.join(__dirname, "saved-bands.json"), "utf8"));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
let updated = false; // acts out an update to the site: new styling and new version numbers
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
  if (!file.startsWith(root) || !fs.existsSync(file)) return res.writeHead(404).end();
  const headers = { "content-type": types[path.extname(file)] || "text/plain", "cache-control": "max-age=600" }; // as GitHub Pages does
  let body = fs.readFileSync(file);
  if (updated && file.endsWith("style.css")) body += "\n:root { --updated: yes; }";
  if (updated && file.endsWith("index.html")) body = String(body).replace(/\?v=\d+/g, "?v=next");
  res.writeHead(200, headers).end(body);
});

let failed = 0;
const check = (name, problems) => {
  const list = [].concat(problems).filter(Boolean);
  if (list.length) failed++;
  console.log(list.length ? "FAIL" : "ok  ", name, list.length ? `(${list.length}) ${JSON.stringify(list.slice(0, 3))}` : "");
};

(async () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8"), files = [...html.matchAll(/(?:src|href)="([\w-]+\.(?:js|css))(\?v=\d+)?"/g)];
  check("files share one version number", new Set(files.map(f => f[2])).size === 1 && files[0][2] ? [] : files.map(f => f[1] + f[2]));
  const kept = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  check("files are all kept for no signal", files.map(f => f[1]).filter(f => !kept.includes(`"${f.replace(".js", "")}"`)));

  await new Promise(done => server.listen(0, done));
  const browser = await chromium.launch(), url = `http://localhost:${server.address().port}/`, errors = [];
  const phone = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true }), page = await phone.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => m.type() === "error" && errors.push(m.text()));
  await page.goto(url);
  await page.waitForSelector("#poster svg");
  await page.evaluate(() => Promise.all(Object.keys(POSTER_FONTS).map(loadFont)));

  check("saved bands keep their posters", await page.evaluate(list => list.filter(({ band, expect }) => {
    if (!isBand(band) || /NaN|undefined/.test(posterSVG(band))) return true;
    if (!band.art) return themeFor(band).join() !== expect.theme;
    const q = posterPlan(band), now = { layout: q.layout, font: q.font, colours: q.p.bg + q.p.a, picture: JSON.stringify(q.icon), fonts: posterFonts(band).join() };
    return JSON.stringify(now) !== JSON.stringify(expect);
  }).map(x => `${x.band.name} (art ${x.band.art})`), saved));

  // Once with drawings standing in for the photographs, as with no signal, then with them.
  const drawAll = () => page.evaluate(() => {
    const bad = [];
    for (const genre in GENRES) for (const layout of layoutsFor(genre)) for (const name of [undefined, "<b>&\"'", "constructor", "🦆"]) {
      const band = { ...makeBand("", { genre, name }), layout }, svg = posterSVG(band);
      const parsed = new DOMParser().parseFromString(svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'), "image/svg+xml");
      const missing = [...svg.matchAll(/url\(#([^)]+)\)/g)].some(m => !parsed.getElementById(m[1]));
      if (!isBand(band) || missing || parsed.querySelector("parsererror, b") || /NaN|undefined|Infinity/.test(svg.replace(/data:[^"]+/g, ""))) bad.push(`${genre} ${layout} ${name}`);
    }
    return bad;
  });
  check("every genre and layout draws", await drawAll());
  await page.evaluate(() => Promise.all([...PHOTO_SUBJECTS, "brick", "grain", ...Object.keys(ART).map(i => `metal/${i}`), ...Object.keys(VIEWS).map(v => `scenes/${v}`)].map(p => loadFont(`photo:${p}`))));
  check("every photograph arrives", await page.evaluate(() => [...PHOTO_SUBJECTS, "brick", "grain", ...Object.keys(ART).map(i => `metal/${i}`), ...Object.keys(VIEWS).map(v => `scenes/${v}`)].filter(p => !PHOTOS[p])));
  check("every genre and layout draws with photographs", await drawAll());
  check("photographs are in saved pictures", await page.evaluate(async () => {
    const band = { ...makeBand("", { genre: "jazz" }), layout: "gallery", seed: 5 }, shot = async () => {
      const file = await posterPicture(band, 200), bitmap = await createImageBitmap(file.blob || file), pen = new OffscreenCanvas(200, 300).getContext("2d");
      pen.drawImage(bitmap, 0, 0);
      return pen.getImageData(40, 80, 120, 80).data.join();
    }, kept = { ...PHOTOS }, whole = await shot();
    for (const k in PHOTOS) delete PHOTOS[k];
    const without = await shot();
    Object.assign(PHOTOS, kept);
    return [whole === without && "the photograph made no difference"];
  }));

  check("posters ask for every font they use", await page.evaluate(() => {
    const bad = new Set();
    for (const genre in GENRES) for (const layout of SCENE_LAYOUTS) for (let i = 0; i < 12; i++) {
      const band = { ...makeBand("", { genre }), layout }, asked = posterFonts(band);
      for (const [, font] of posterSVG(band).matchAll(/font-family="'([^']+)'/g)) if (POSTER_FONTS[font] && !asked.includes(font)) bad.add(`${genre} ${layout} ${font}`);
    }
    return [...bad];
  }));

  check("record covers get their pictures", await page.evaluate(async () => {
    const bad = [], covers = () => document.querySelectorAll("#story-page .records > li > svg").length;
    for (const genre in GENRES) {
      show({ ...makeBand("", { genre }), layout: "gallery" });
      for (const p of sleevePictures(current).slice(1)) { // one has already arrived
        delete PHOTOS[p.slice(6)];
        delete fontLoads[p];
        readyFonts.delete(p);
      }
      document.getElementById("open-story").click();
      const before = covers(), wanted = sleevePictures(current).length;
      for (let i = 0; i < 60 && document.querySelectorAll("#story-page .records image").length < wanted; i++) await new Promise(done => setTimeout(done, 50));
      if (document.querySelectorAll("#story-page .records image").length !== wanted || covers() !== before) bad.push(genre);
      document.querySelector("#story .close").click();
    }
    return bad;
  }));

  check("200 bands have no unfinished jokes", await page.evaluate(() => {
    const bad = [];
    for (let i = 0; i < 200; i++) {
      nextBand();
      const text = JSON.stringify(current) + storyPage(current).replace(/data:[^"]+/g, ""); // not the pictures
      if (/undefined|null|NaN|\{=?\w+\}/.test(text) || !isBand(current)) bad.push(current.name);
    }
    return bad;
  }));

  check("festival posters draw", await page.evaluate(() => Array.from({ length: 60 }, (_, i) => festivalSVG(makeFestival(past.slice(i, i + 1 + i % 40), i))).filter(s => /NaN|undefined|Infinity/.test(s))));

  check("every genre plays, then stops", await page.evaluate(async () => {
    const bad = [];
    for (const genre in TUNES) {
      const ctx = new OfflineAudioContext(1, 22050 * 17, 22050), [length] = playTune(ctx, ctx.destination, { genre, seed: 7 });
      const wave = (await ctx.startRendering()).getChannelData(0), end = Math.ceil((length + 0.2) * 22050);
      if (length > 16 || !wave.some(v => Math.abs(v) > 0.1) || wave.some(v => !(Math.abs(v) < 9)) || wave.slice(end).some(v => Math.abs(v) > 0.02)) bad.push(genre);
    }
    return bad;
  }));

  check("dates read properly in the middle of a line", await page.evaluate(() => {
    const line = art => posterSVG({ ...makeBand("", { genre: "punk" }), art, layout: "missing", date: "First dry evening in June" });
    return [!/Last seen the first dry/.test(line(7)) && "new poster has a stray capital", !/Last seen First dry/.test(line(6)) && "saved poster changed"];
  }));

  const count = () => page.evaluate(() => [favourites.length, past.length, JSON.parse(localStorage.getItem(STORE) || "[]").length].join());
  await page.tap("#open-favs");
  const offers = [await page.isVisible("#open-festival") && await page.isDisabled("#open-festival") ? "" : "festival isn't offered with no favourites"];
  await page.tap("#favs .close");
  for (let i = 0; i < 3; i++) { await page.tap("#next"); await page.tap("#heart"); }
  await page.tap("#note button");
  await page.waitForSelector("#festival-poster svg");
  await page.tap("#festival .close");
  check("three favourites unlock the festival", offers);

  await page.tap("#open-favs");
  const order = await page.evaluate(() => favourites.map(f => f.id).join()), undone = [];
  await page.locator(".remove").nth(1).tap();
  await page.locator(".remove").nth(1).tap();
  if (await count() !== "1,100,1") undone.push("remove");
  await page.tap("#note button");
  if (await page.evaluate(() => favourites.map(f => f.id).join()) !== order || await count() !== "3,100,3") undone.push("undo remove");
  await page.tap("#favs .close");
  await page.tap("#open-past");
  await page.locator("#clear-past").tap();
  if (await count() !== "3,1,3") undone.push("clear");
  await page.tap("#past .close"); // Undo still works from the main page
  await page.tap("#next");
  await page.tap("#note button");
  if (await count() !== "3,100,3") undone.push("undo clear");
  check("Undo brings back removed bands", undone);

  const frame = await page.locator("#poster").boundingBox(), up = () => page.evaluate(() => current.id), first = await up(), tilt = [];
  await page.mouse.move(frame.x + 90, frame.y + 200);
  await page.mouse.down();
  await page.mouse.move(frame.x + 190, frame.y + 230, { steps: 4 });
  if (!/matrix3d/.test(await page.evaluate(() => getComputedStyle(document.getElementById("poster")).transform))) tilt.push("didn't tip");
  await page.mouse.up();
  if (await up() !== first) tilt.push("a drag changed the band");
  if (await page.locator("#poster.tilted").count()) tilt.push("stayed tipped");
  await page.tap("#poster");
  if (await up() === first) tilt.push("a tap did nothing");
  check("the poster tips in 3D when dragged, and still takes taps", tilt);

  await page.tap("#open-story");
  check("Close stays on screen on a long page", await page.evaluate(() => {
    const story = document.getElementById("story");
    story.scrollTop = story.scrollHeight;
    const { top, bottom } = story.querySelector(".close").getBoundingClientRect();
    return [story.scrollTop < 500 && "page didn't scroll", (top < 0 || bottom > innerHeight) && "Close is off screen"];
  }));
  await page.tap("#story .close");
  await page.evaluate(() => { favourites = []; save(STORE, favourites); updateHeart(); });

  await page.tap("#open-own");
  await page.fill("#own-name", "  Gary's   Regret ");
  await page.tap("#own-form [type=submit]");
  await page.tap("#heart");
  const before = await page.evaluate(() => posterSVG(current).replace(/\bp\d+(?=[a-z])/g, ""));
  await page.reload();
  await page.waitForSelector("#poster svg");
  check("a band you name survives a reload", await page.evaluate(async before => {
    await Promise.all([...Object.keys(POSTER_FONTS), ...posterFonts(favourites[0])].map(loadFont));
    return [favourites.length === 1 && favourites[0].name === "Gary's Regret" && posterSVG(favourites[0]).replace(/\bp\d+(?=[a-z])/g, "") === before ? "" : "changed"];
  }, before));

  for (const [width, height] of [[320, 568], [390, 664], [844, 390], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    check(`fits ${width} x ${height}`, await page.evaluate(() => [document.documentElement.scrollWidth > innerWidth && "wide", document.documentElement.scrollHeight > innerHeight && "tall", document.getElementById("next").getBoundingClientRect().bottom > innerHeight && "button hidden"]));
  }

  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  updated = true;
  await page.goto("about:blank");
  await page.goto(url);
  check("an update shows straight away", await page.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue("--updated").trim() !== "yes" && "old styling was used"]));
  await phone.setOffline(true);
  await page.reload();
  await page.waitForSelector("#poster svg");
  check("opens without signal", await page.evaluate(() => (favourites.length === 1 ? [] : ["favourites lost"])));
  check("no errors", errors);
  await browser.close();
  server.close();
  console.log(failed ? `\n${failed} failed` : "\nAll good");
  process.exitCode = failed ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
