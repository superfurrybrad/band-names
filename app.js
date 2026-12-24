"use strict";

/* ---------- Band generator ---------- */
function fill(pattern, words, used) {
  const usedHere = new Set();
  return pattern.replace(/\{(=?)(\w+)\}/g, (_, reuse, key) => {
    if (reuse) return used[key];
    // Never repeat a word from the name, or within the same title.
    const options = words[key].filter(w => w !== used[key] && !usedHere.has(w));
    const word = pick(options);
    usedHere.add(word);
    return word;
  });
}

const READY_MADE_CHANCE = 1 / 3;

function makeName(genre, headliner = false) {
  const words = GENRES[genre];
  // A ready-made name won't headline again while it's in the past bands list.
  const readyMade = words.readyMade.filter(n => !headliner || !past.some(p => p.name === n));
  if (readyMade.length && Math.random() < READY_MADE_CHANCE) {
    const name = pick(readyMade);
    return { name, used: {} };
  }
  const used = {};
  const name = pick(words.names).replace(/\{(\w+)\}/g, (_, key) => (used[key] = pick(words[key])));
  return { name, used };
}

// Song titles for the set list poster, borrowed from the album title patterns.
function makeSongs(genre) {
  const patterns = GENRES[genre].albums.filter(p => !p.includes("{="));
  const songs = new Set();
  for (let i = 0; i < 40 && songs.size < 6; i++) songs.add(fill(pick(patterns), GENRES[genre], {}));
  return [...songs];
}

// Picks something that hasn't come up in the last few bands.
function fresh(list, recent) {
  const left = list.filter(x => !recent.includes(x));
  return pick(left.length ? left : list);
}

function makeBand(previousGenre) {
  const genre = pick(Object.keys(GENRES).filter(g => g !== previousGenre));
  let made = makeName(genre, true);
  for (let i = 0; i < 20 && past.some(p => p.name === made.name); i++) made = makeName(genre, true);
  const { name, used } = made;
  const albums = GENRES[genre].albums.filter(p =>
    [...p.matchAll(/\{=(\w+)\}/g)].every(m => m[1] in used));
  let support = pick(GIG.supports);
  if (Math.random() < 0.5) {
    do support = makeName(genre).name; while (support === name);
  }
  const lately = past.slice(0, 7), seen = key => lately.map(b => b[key]);
  const plans = lately.filter(b => b.art >= 2).map(posterPlan);
  const mix = (list, key) => fresh(Math.random() < 0.6 ? SCENES[genre][list] : GIG[list], seen(key));
  const band = {
    genre, name, support, art: 4, songs: makeSongs(genre),
    layout: fresh(ALL_LAYOUTS, plans.map(p => p.layout)),
    album: fill(pick(albums), GENRES[genre], used),
    venue: mix("venues", "venue"), date: fresh(GIG.dates, seen("date")), smallPrint: mix("smallPrint", "smallPrint")
  };
  // The seed decides the picture and colours, so try a few to avoid a picture from the last few posters.
  for (let i = 0; i < 8; i++) {
    band.seed = Math.floor(Math.random() * 2 ** 31);
    if (!plans.some(p => p.plain === posterPlan(band).plain)) break;
  }
  band.id = `${Date.now()}-${band.seed}`;
  band.story = makeStory(band);
  return band;
}

let posterCount = 0;
function posterSVG(band) {
  const id = `p${posterCount++}`; // keeps gradient names unique when several posters are on the page
  const draw = band.art >= 2 ? drawPoster(band, id) : CLASSIC_STYLES[band.genre].draw(band, seeded(band.seed), id);
  return `<svg viewBox="0 0 400 600" aria-hidden="true">${draw}</svg>`;
}
const themeFor = band => band.art >= 2 ? posterTheme(band) : CLASSIC_STYLES[band.genre].theme;

/* ---------- Favourites and past bands, kept in this browser's localStorage ---------- */
const STORE = "stupid-band-names:favourites";
const PAST_STORE = "stupid-band-names:past";
const PAST_LIMIT = 100;
let favourites = [];
let past = []; // newest first
let canSave = true;

const isStory = s => s && ["start", "middle", "end"].every(k => typeof s[k] === "string") &&
  Array.isArray(s.members) && s.members.every(m => Array.isArray(m) && m.every(x => typeof x === "string"));
function isBand(b) {
  return b && typeof b.id === "string" && Number.isFinite(b.seed) && Object.hasOwn(GENRES, b.genre) &&
    ["name", "album", "venue", "date", "support", "smallPrint"].every(k => typeof b[k] === "string") &&
    (b.layout === undefined || ALL_LAYOUTS.includes(b.layout)) && (b.story === undefined || isStory(b.story)) &&
    (b.songs === undefined || (Array.isArray(b.songs) && b.songs.every(s => typeof s === "string")));
}
function load(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved.filter(isBand) : [];
  } catch (e) {
    if (!(e instanceof SyntaxError)) canSave = false;
    return [];
  }
}
function save(key, bands) {
  try {
    localStorage.setItem(key, JSON.stringify(bands));
    canSave = true;
  } catch {
    canSave = false;
  }
}

/* ---------- Page ---------- */
const $ = id => document.getElementById(id);
let current;

function show(band) {
  current = band;
  const [bg, ink, accent, onAccent, font] = themeFor(band);
  const root = document.documentElement.style;
  root.setProperty("--bg", bg);
  root.setProperty("--ink", ink);
  root.setProperty("--accent", accent);
  root.setProperty("--on-accent", onAccent);
  root.setProperty("--font", font);
  document.querySelector('meta[name="theme-color"]').content = bg;

  const label = GENRES[band.genre].label;
  const poster = $("poster");
  withFonts([band], () => {
    if (current === band) poster.innerHTML = posterSVG(band);
  });
  poster.setAttribute("aria-label", `Gig poster for ${band.name}. Tap for another band.`);
  poster.classList.remove("slap");
  void poster.offsetWidth; // restart the animation
  poster.classList.add("slap");
  $("genre").textContent = label;
  $("announce").textContent = `${band.name}. ${label}. Debut album: ${band.album}. ${band.date}, ${band.venue}. Support: ${band.support}. ${band.smallPrint}`;
  updateHeart();
}

function updateHeart() {
  $("heart").setAttribute("aria-pressed", favourites.some(f => f.id === current.id));
  $("fav-count").textContent = favourites.length;
}

const bandButton = b => `<button type="button" class="show" data-id="${esc(b.id)}">${posterSVG(b)}<span><strong>${esc(b.name)}</strong><em>${esc(b.album)}</em><small>${esc(GENRES[b.genre].label)}</small></span></button>`;

function renderPast() {
  withFonts(past, () => {
    $("past-list").innerHTML = past.map(b => `<li>${bandButton(b)}</li>`).join("");
  });
}

function renderFavourites() {
  $("fav-warning").hidden = canSave;
  $("fav-empty").hidden = favourites.length > 0;
  $("fav-list").innerHTML = favourites.map(f => `<li>${bandButton(f)}
    <button type="button" class="remove" data-id="${esc(f.id)}" aria-label="Remove ${esc(f.name)}">Remove</button></li>`).join("");
}

function openFavourites() {
  renderFavourites();
  $("favs").showModal();
  $("favs").scrollTop = 0;
}

function nextBand() {
  const band = makeBand(current && current.genre);
  past = [band, ...past].slice(0, PAST_LIMIT);
  save(PAST_STORE, past);
  show(band);
}
$("next").addEventListener("click", nextBand);
$("poster").addEventListener("click", nextBand);

$("heart").addEventListener("click", () => {
  const had = favourites.some(f => f.id === current.id);
  favourites = had ? favourites.filter(f => f.id !== current.id) : [current, ...favourites];
  save(STORE, favourites);
  updateHeart();
  if (!canSave && !had) openFavourites(); // shows the "can't save" warning
});

/* ---------- Meet the band ---------- */
$("open-story").addEventListener("click", () => {
  const story = current.story || makeStory(current);
  $("story-title").textContent = current.name;
  $("story-start").textContent = story.start;
  $("story-middle").textContent = story.middle;
  $("story-end").textContent = story.end;
  $("story-members").innerHTML = story.members.map(([name, plays]) => `<li><strong>${esc(name)}</strong> <span>${esc(plays)}</span></li>`).join("");
  $("story").showModal();
  $("story").scrollTop = 0;
});
$("close-story").addEventListener("click", () => $("story").close());

/* ---------- Share ----------
   The picture is made first and shared with a second tap, because phones only allow
   sharing straight after a tap. */
let shareFile = null, shareLink = "", shareTurn = 0;

$("open-share").addEventListener("click", async () => {
  const band = current, turn = ++shareTurn;
  shareFile = null;
  $("share-image").hidden = $("send-image").hidden = $("save-image").hidden = true;
  $("share-status").hidden = false;
  $("share-status").textContent = "Making the picture…";
  $("share").showModal();
  $("share").scrollTop = 0;
  try {
    const picture = await posterPicture(band);
    if (turn !== shareTurn) return;
    const fileName = (band.name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "band") + ".png";
    shareFile = new File([picture], fileName, { type: "image/png" });
    URL.revokeObjectURL(shareLink);
    shareLink = URL.createObjectURL(picture);
    $("share-image").src = $("save-image").href = shareLink;
    $("share-image").alt = `Gig poster for ${band.name}`;
    $("save-image").download = fileName;
    $("share-image").hidden = $("save-image").hidden = false;
    $("send-image").hidden = !(navigator.canShare && navigator.canShare({ files: [shareFile] }));
    $("share-status").textContent = "You can also press and hold the poster to save it.";
  } catch {
    if (turn === shareTurn) $("share-status").textContent = location.protocol === "file:"
      ? "Sharing only works on the website, not from a copy opened as a file."
      : "The picture couldn't be made. Check your connection, then close this and try again.";
  }
});
$("send-image").addEventListener("click", () => {
  navigator.share({ files: [shareFile] }).catch(e => {
    if (e.name !== "AbortError") $("share-status").textContent = "Your phone wouldn't share it. Save the image instead.";
  });
});
$("close-share").addEventListener("click", () => $("share").close());
$("share").addEventListener("close", () => { shareTurn++; });

$("open-favs").addEventListener("click", openFavourites);
$("close-favs").addEventListener("click", () => $("favs").close());

$("fav-list").addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button) return;
  const index = favourites.findIndex(f => f.id === button.dataset.id);
  if (button.classList.contains("remove")) {
    favourites.splice(index, 1);
    save(STORE, favourites);
    renderFavourites();
    updateHeart();
    const left = document.querySelectorAll(".remove");
    (left[Math.min(index, left.length - 1)] || $("close-favs")).focus();
  } else {
    $("favs").close();
    show(favourites[index]);
  }
});

$("open-past").addEventListener("click", () => {
  renderPast();
  $("past").showModal();
  $("past").scrollTop = 0;
});
$("close-past").addEventListener("click", () => $("past").close());
$("clear-past").addEventListener("click", () => {
  past = [current]; // the band on screen stays
  save(PAST_STORE, past);
  renderPast();
  $("past").scrollTop = 0;
  $("close-past").focus();
});
$("past-list").addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button) return;
  $("past").close();
  show(past.find(b => b.id === button.dataset.id));
});

// Keep up with changes made in another tab.
window.addEventListener("storage", e => {
  if (e.key === STORE || e.key === null) {
    favourites = load(STORE);
    updateHeart();
    if ($("favs").open) renderFavourites();
  }
  if (e.key === PAST_STORE || e.key === null) {
    past = load(PAST_STORE);
    if ($("past").open) renderPast();
  }
});

favourites = load(STORE);
past = load(PAST_STORE);
nextBand();
