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

// own = { name, genre } for a band somebody has named themselves.
function makeBand(previousGenre, own = {}) {
  const genre = own.genre || pick(Object.keys(GENRES).filter(g => g !== previousGenre));
  let made = own.name ? { name: own.name, used: {} } : makeName(genre, true);
  for (let i = 0; i < 20 && !own.name && past.some(p => p.name === made.name); i++) made = makeName(genre, true);
  const { name, used } = made;
  const albums = GENRES[genre].albums.filter(p =>
    [...p.matchAll(/\{=(\w+)\}/g)].every(m => m[1] in used));
  let support = fresh(Math.random() < 0.5 ? SCENES[genre].supports : GIG.supports, past.slice(0, 40).map(b => b.support));
  if (Math.random() < 0.4) {
    do support = makeName(genre).name; while (support === name);
  }
  const lately = past.slice(0, 7), seen = key => lately.map(b => b[key]);
  const plans = lately.filter(b => b.art >= 2).map(posterPlan);
  const mix = (list, key) => fresh(Math.random() < 0.6 ? SCENES[genre][list] : GIG[list], seen(key));
  const band = {
    genre, name, support, art: 9, songs: makeSongs(genre),
    layout: fresh([...layoutsFor(genre), ...SCENE_LAYOUTS, ...SCENE_LAYOUTS, ...SCENE_LAYOUTS], plans.map(p => p.layout)), // extra goes, so the pictures turn up often
    album: fill(pick(albums), GENRES[genre], used),
    venue: mix("venues", "venue"), date: fresh(GIG.dates, seen("date")), smallPrint: mix("smallPrint", "smallPrint")
  };
  // The seed decides the picture and colours, so try a few to avoid a picture from the last few posters.
  const views = lately.filter(b => b.art >= 9).map(b => viewOf(b));
  for (let i = 0; i < 12; i++) {
    band.seed = Math.floor(Math.random() * 2 ** 31);
    if (!plans.some(p => p.plain === posterPlan(band).plain) && !views.includes(viewOf(band))) break;
  }
  band.id = `${Date.now()}-${band.seed}`;
  band.story = makeStory(band, past.slice(0, 40).map(b => JSON.stringify(b.story)));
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

function isBand(b) {
  return b && typeof b.id === "string" && Number.isFinite(b.seed) && Object.hasOwn(GENRES, b.genre) &&
    ["name", "album", "venue", "date", "support", "smallPrint"].every(k => typeof b[k] === "string") &&
    (b.layout === undefined || layoutsFor(b.genre).includes(b.layout)) && (b.story === undefined || isStory(b.story)) &&
    (b.songs === undefined || (Array.isArray(b.songs) && b.songs.every(s => typeof s === "string")));
}
function load(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved.filter(isBand).map(withStory) : [];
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
let current, onPoster; // the band chosen, and the band whose poster is up

function show(band) {
  stopTune();
  current = band;
  const [bg, ink, accent, , font] = themeFor(band);
  const root = document.documentElement.style;
  root.setProperty("--bg", bg);
  root.setProperty("--text", ink);
  root.setProperty("--accent", accent);
  root.setProperty("--font", font);
  const label = GENRES[band.genre].label;
  const poster = $("poster");
  withFonts([band], () => {
    if (current !== band) return;
    if (onPoster !== band) pasteOver(); // the old poster stays up until the new one is ready
    onPoster = band;
    poster.innerHTML = posterSVG(band);
    poster.classList.remove("slap");
    void poster.offsetWidth; // restart the animation
    poster.classList.add("slap");
  });
  poster.setAttribute("aria-label", `Gig poster for ${band.name}. Tap for another band.`);
  $("genre").textContent = `Play ${band.genre === "euro" ? label : label.toLowerCase()}`;
  $("announce").textContent = `${band.name}. ${label}. Debut album: ${band.album}. ${band.date}, ${band.venue}. Support: ${band.support}. ${band.smallPrint}`;
  updateHeart();
}

function updateHeart() {
  $("heart").setAttribute("aria-pressed", favourites.some(f => f.id === current.id));
  $("fav-count").textContent = favourites.length;
}

/* ---------- Notes ----------
   A message with one button, such as Undo. It moves into whichever page is open and goes away
   by itself, but not while somebody is on its button. */
let noteTimer, noteDone;
const placeNote = () => ([...document.querySelectorAll("dialog[open]")].pop() || document.querySelector("main")).append($("note"));
function hideNote() {
  clearTimeout(noteTimer);
  $("note").hidden = true;
  noteDone?.();
  noteDone = null;
}
function showNote(text, action, act, seconds, done) {
  hideNote();
  placeNote();
  const [message, button] = $("note").children;
  $("note").hidden = false;
  message.textContent = text;
  button.textContent = action;
  button.onclick = () => { hideNote(); act(); };
  noteDone = done;
  const wait = () => { noteTimer = setTimeout(() => (button.matches(":focus-visible, :hover") ? wait() : hideNote()), seconds * 1000); };
  wait();
}

/* ---------- The wall ----------
   Each new poster goes up over the last few, which stay put underneath. */
// Across, down (in poster widths) and tilt. The later ones only show on wide screens.
const WALL = [[-0.09, -0.07, -5], [0.1, 0.08, 4], [0.09, -0.09, 6], [-0.1, 0.07, -3], [-1.04, 0.03, -3], [1.05, -0.04, 4], [-2.08, -0.05, 3], [2.09, 0.04, -3], [-3.1, 0.06, -4], [3.12, -0.03, 2]];
let pasted = 0;
const wallSpots = () => (innerWidth > 700 ? WALL.length : 4);

function pasteOnWall(svg, move) {
  const spot = pasted++ % wallSpots(), [x, y, turn] = WALL[spot], sheet = document.createElement("div");
  $("wall").querySelector(`[data-spot="${spot}"]`)?.remove();
  sheet.className = "sheet";
  sheet.dataset.spot = spot;
  sheet.append(svg);
  $("wall").append(sheet);
  if (move) void sheet.offsetWidth; // so it slides out from under the new poster
  sheet.style.transform = `translate(${x * 100}%, ${y * 100}%) rotate(${turn}deg)`;
}
function pasteOver() {
  const svg = $("poster").firstElementChild;
  if (svg) pasteOnWall(svg, true);
}
// On opening the page, put the last few bands back up.
function dressWall() {
  const last = past.slice(1, 1 + wallSpots()).reverse();
  withFonts(last, () => {
    if (pasted) return; // somebody has already moved on
    const holder = document.createElement("div");
    last.forEach(b => { holder.innerHTML = posterSVG(b); pasteOnWall(holder.firstChild); });
    pasted = 0;
  });
}

/* ---------- Favourites and past bands ---------- */
// Posters in the lists are drawn as they scroll into view.
const drawWhenSeen = window.IntersectionObserver ? new IntersectionObserver(seen => {
  seen.filter(s => s.isIntersecting).forEach(({ target }) => { drawWhenSeen.unobserve(target); drawThumb(target); });
}, { rootMargin: "300px" }) : { observe: drawThumb };
function drawThumb(slot) {
  const band = [...favourites, ...past].find(b => b.id === slot.dataset.id);
  if (band) withFonts([band], () => { slot.querySelector("div").innerHTML = posterSVG(band); });
}
const bandButton = b => `<button type="button" class="show" data-id="${esc(b.id)}"><div></div><span class="sr-only">${esc(b.name)}, ${esc(GENRES[b.genre].label)}</span></button>`;
function renderBands(list, html) {
  list.innerHTML = html;
  list.querySelectorAll(".show").forEach(slot => drawWhenSeen.observe(slot));
}
const renderPast = () => renderBands($("past-list"), past.map(b => `<li>${bandButton(b)}</li>`).join(""));

const FESTIVAL_NEEDS = 3, HEART_ICON = $("heart").innerHTML;
function renderFavourites() {
  const short = FESTIVAL_NEEDS - favourites.length;
  $("fav-warning").hidden = canSave;
  $("fav-empty").hidden = favourites.length > 0;
  $("open-festival").disabled = short > 0;
  $("festival-hint").hidden = $("festival-stubs").hidden = short <= 0;
  $("festival-hint").textContent = `Save ${FESTIVAL_NEEDS} bands to unlock. You've saved ${favourites.length || "none"}${favourites.length ? " so far" : " yet"}.`;
  $("festival-stubs").innerHTML = Array.from({ length: FESTIVAL_NEEDS }, (_, i) => `<li${i < favourites.length ? ' class="got"' : ""}>${HEART_ICON}</li>`).join("");
  renderBands($("fav-list"), favourites.map(f => `<li>${bandButton(f)}
    <button type="button" class="remove mat" data-id="${esc(f.id)}" aria-label="Remove ${esc(f.name)}">${HEART_ICON}</button></li>`).join(""));
}

function openFavourites() {
  renderFavourites();
  $("favs").showModal();
  $("favs").scrollTop = 0;
}

function nextBand(own) {
  const band = makeBand(current && current.genre, own);
  past = [band, ...past].slice(0, PAST_LIMIT);
  save(PAST_STORE, past);
  show(band);
}
$("next").addEventListener("click", () => nextBand());
/* The poster tips in 3D as a finger drags across it (or a mouse passes over), with the light moving
   on its surface. A tap still brings the next band, a drag doesn't. */
const TILT = { from: null, dragged: false };
function tiltPoster(x, y) { // -1 to 1 each way from the middle, or nothing to hang flat again
  const poster = $("poster"), flat = x === undefined;
  poster.classList.toggle("tilted", !flat);
  for (const [name, value] of Object.entries(flat ? {} : { "--turn": `${(x * 24).toFixed(1)}deg`, "--tip": `${(-y * 16).toFixed(1)}deg`, "--shine-x": `${50 - x * 55}%`, "--shine-y": `${45 - y * 50}%`, "--drop-x": `${(-x * 22).toFixed(1)}px`, "--drop-y": `${(12 - y * 12).toFixed(1)}px` })) poster.style.setProperty(name, value);
}
const steady = matchMedia("(prefers-reduced-motion: reduce)");
$("poster").addEventListener("pointerdown", e => { TILT.from = [e.clientX, e.clientY]; TILT.dragged = false; });
addEventListener("pointermove", e => {
  if (steady.matches || !(TILT.from || (e.pointerType === "mouse" && e.target.closest?.("#poster")))) return;
  const box = $("hung").getBoundingClientRect(), held = TILT.from, clamp = v => Math.max(-1, Math.min(1, v));
  if (held && Math.hypot(e.clientX - held[0], e.clientY - held[1]) > 12) TILT.dragged = true;
  if (held && !TILT.dragged) return;
  if (held) tiltPoster(clamp((e.clientX - held[0]) / box.width * 1.7), clamp((e.clientY - held[1]) / box.height * 1.7));
  else tiltPoster(clamp((e.clientX - box.left) / box.width * 2 - 1) * 0.45, clamp((e.clientY - box.top) / box.height * 2 - 1) * 0.45);
});
for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => { if (TILT.from) { TILT.from = null; tiltPoster(); } });
$("poster").addEventListener("pointerleave", () => { if (!TILT.from) tiltPoster(); });
$("poster").addEventListener("click", e => {
  if (TILT.dragged && e.detail) return void (TILT.dragged = false); // that was a drag
  nextBand();
});

$("heart").addEventListener("click", () => {
  const had = favourites.some(f => f.id === current.id);
  favourites = had ? favourites.filter(f => f.id !== current.id) : [current, ...favourites];
  save(STORE, favourites);
  updateHeart();
  if (!canSave && !had) openFavourites(); // shows the "can't save" warning
  else if (!had && favourites.length === FESTIVAL_NEEDS) showNote("Festival unlocked.", "Make a festival poster", openFestival, 12);
});

/* ---------- Name your own ---------- */
// Tidies up a typed name: no hidden characters or half an emoji, single spaces, 40 letters.
const cleanName = text => [...text.replace(/[\p{Cc}\p{Cs}\p{Co}\p{Cn}\u200b\u2028-\u202e\u2060-\u2069\ufeff]/gu, " ").replace(/\s+/g, " ").trim()].slice(0, 40).join("").trim();
$("own-genres").innerHTML = [["", "Surprise me"], ...Object.entries(GENRES).map(([key, g]) => [key, g.label])]
  .map(([key, label], i) => `<label><input type="radio" name="genre" value="${key}"${i ? "" : " checked"}><span class="ticket">${esc(label)}</span></label>`).join("");
$("open-own").addEventListener("click", () => {
  $("own-error").textContent = "";
  $("own").showModal();
  $("own").scrollTop = 0;
  $("own-name").focus();
  $("own-name").select();
});
$("own-form").addEventListener("submit", e => {
  e.preventDefault();
  const name = cleanName($("own-name").value);
  if (!name || !measure(name, { font: "sans-serif" })) {
    $("own-error").textContent = "Type a band name first.";
    $("own-name").focus();
    return;
  }
  $("own").close();
  nextBand({ name, genre: new FormData(e.target).get("genre") });
  $("next").focus({ preventScroll: true });
});

/* ---------- Hear the band ---------- */
$("play").addEventListener("click", () => {
  const button = $("play");
  if (button.getAttribute("aria-pressed") === "true") return stopTune();
  button.setAttribute("aria-pressed", "true");
  try {
    startTune(current, () => button.setAttribute("aria-pressed", "false"));
  } catch {
    button.setAttribute("aria-pressed", "false"); // this browser can't make sound
  }
});
document.addEventListener("visibilitychange", () => { if (document.hidden) stopTune(); });

/* ---------- Meet the band ---------- */
$("open-story").addEventListener("click", () => {
  $("story-title").textContent = current.name;
  $("story-photo").innerHTML = storyPhoto(current);
  $("story-page").innerHTML = storyPage(current);
  const band = current, pictures = band.art >= 9 ? sleevePictures(band) : [];
  if (pictures.some(p => !readyFonts.has(p))) Promise.all(pictures.map(loadFont)).then(() => { // records with pictures on
    if (current === band) document.querySelectorAll("#story-page .records > li > svg").forEach((svg, i) => { svg.outerHTML = sleeveArt(band, posterPlan(band), withStory(band).story.records[i][1], i); });
  });
  $("story").showModal();
  $("story").scrollTop = 0;
});
$("story-page").addEventListener("click", e => {
  const button = e.target.closest(".buy");
  if (!button) return;
  button.previousElementSibling.textContent = missedIt(current);
  button.textContent = "Try again";
});

/* ---------- Share ----------
   The picture is made first and shared with a second tap, because phones only allow
   sharing straight after a tap. */
let shareFile = null, shareLink = "", shareTurn = 0;

$("open-share").addEventListener("click", () => sharePoster(current.name, () => posterPicture(current)));
async function sharePoster(name, draw) {
  const turn = ++shareTurn;
  shareFile = null;
  $("share-image").hidden = $("send-image").hidden = $("save-image").hidden = true;
  $("share-status").hidden = false;
  $("share-status").textContent = "Making the picture…";
  $("share").showModal();
  $("share").scrollTop = 0;
  try {
    const picture = await draw();
    if (turn !== shareTurn) return;
    const fileName = (name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "band") + ".png";
    shareFile = new File([picture], fileName, { type: "image/png" });
    URL.revokeObjectURL(shareLink);
    shareLink = URL.createObjectURL(picture);
    $("share-image").src = $("save-image").href = shareLink;
    $("share-image").alt = `Poster for ${name}`;
    $("save-image").download = fileName;
    $("share-image").hidden = $("save-image").hidden = false;
    $("send-image").hidden = !(navigator.canShare && navigator.canShare({ files: [shareFile] }));
    $("share-status").textContent = "You can also press and hold the poster to save it.";
  } catch {
    if (turn === shareTurn) $("share-status").textContent = location.protocol === "file:"
      ? "Sharing only works on the website, not from a copy opened as a file."
      : "The picture couldn't be made. Check your connection, then close this and try again.";
  }
}
$("send-image").addEventListener("click", () => {
  navigator.share({ files: [shareFile] }).catch(e => {
    if (e.name !== "AbortError") $("share-status").textContent = "Your phone wouldn't share it. Save the image instead.";
  });
});
$("share").addEventListener("close", () => { shareTurn++; });

/* ---------- Festival ---------- */
let festival;
function newFestival() {
  let next;
  do next = makeFestival(favourites); while (festival && next.name === festival.name);
  festival = next;
  $("festival-title").textContent = festival.name;
  $("festival-poster").setAttribute("aria-label", `${festival.name}, ${festival.place}. ${festival.bands.map(b => b.name).join(", ")}`);
  withFontNames(festivalFonts(festival), () => { if (festival === next) $("festival-poster").innerHTML = festivalSVG(next); });
}
function openFestival() {
  if (favourites.length < FESTIVAL_NEEDS) return openFavourites();
  newFestival();
  $("festival").showModal();
  $("festival").scrollTop = 0;
}
$("open-festival").addEventListener("click", openFestival);
$("festival-again").addEventListener("click", newFestival);
$("festival-share").addEventListener("click", () => sharePoster(festival.name, () => sheetPicture(festivalSVG(festival))));

$("open-favs").addEventListener("click", openFavourites);
document.querySelectorAll(".close").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(page => page.addEventListener("close", placeNote));

let removed = []; // favourites that Undo would put back, with where they were
function undoRemove(gone) {
  gone.reverse().forEach(([band, index]) => { if (!favourites.some(f => f.id === band.id)) favourites.splice(index, 0, band); });
  save(STORE, favourites);
  updateHeart();
  if (!$("favs").open) return;
  renderFavourites();
  $("fav-list").querySelector(`.remove[data-id="${CSS.escape(gone[0][0].id)}"]`)?.focus();
}

$("fav-list").addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button) return;
  const index = favourites.findIndex(f => f.id === button.dataset.id);
  if (button.classList.contains("remove")) {
    if (index < 0) return;
    const gone = [...removed, [favourites.splice(index, 1)[0], index]];
    save(STORE, favourites);
    renderFavourites();
    updateHeart();
    const left = document.querySelectorAll(".remove");
    (left[Math.min(index, left.length - 1)] || $("favs").querySelector(".close")).focus();
    showNote(gone.length > 1 ? `${gone.length} bands removed.` : `${gone[0][0].name} removed.`, "Undo", () => undoRemove(gone), 6, () => { removed = []; });
    removed = gone;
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
$("clear-past").addEventListener("click", () => {
  const cleared = past;
  past = [current]; // the band on screen stays
  save(PAST_STORE, past);
  renderPast();
  $("past").scrollTop = 0;
  $("past").querySelector(".close").focus();
  if (cleared.length > 1) showNote("Past bands cleared.", "Undo", () => {
    past = [...past, ...cleared.filter(b => !past.some(p => p.id === b.id))].slice(0, PAST_LIMIT);
    save(PAST_STORE, past);
    if ($("past").open) renderPast();
  }, 6);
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
if (favourites.length) save(STORE, favourites); // keeps any story parts that were just added
nextBand();
setTimeout(dressWall, 50); // the new poster comes first

// Lets the page open without signal once it's been visited.
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
