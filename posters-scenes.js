"use strict";
/* Posters and record sleeves made from the pictures in photos/scenes, for bands made since art 9.
   Every picture belongs to a few genres. Saved bands find their picture by its place in VIEWS, so once this is live,
   adding, moving or removing a line changes saved posters: put new pictures in a new list, for a higher "art". */

// at: which part to keep when the sides are cut off (0 left, 1 right). low: the name goes underneath, not on top.
// pale: needs dark lettering. busy: needs a panel behind the words. shape: width against height, if not square.
// loud: too much going on for outlined letters. whole: never cropped, on this colour of paper. person: never sliced up. card: "dark" if letters cut from it need dark paper.
const VIEWS = {
  tower: { for: ["doom", "punk"], at: 0.5, low: true },
  chapel: { for: ["doom"], at: 0.49 },
  spiral: { for: ["doom", "jazz", "punk"], at: 0.45, low: true },
  stairs: { for: ["jazz", "doom", "synth"], at: 0.4, low: true, loud: true },
  forest: { for: ["folk", "doom"], at: 0.45 },
  desert: { for: ["folk", "psych"], at: 0.6, card: "dark" },
  highway: { for: ["folk", "punk"], at: 0.5, card: "dark" },
  moon: { for: ["synth", "psych", "folk"], at: 0.5 },
  shop: { for: ["synth", "punk", "jazz"], at: 0.5, shape: 0.666, card: "dark" },
  glass: { for: ["synth", "euro"], at: 0.5, low: true },
  pool: { for: ["punk", "boyband", "synth"], at: 0.4, pale: true },
  torn: { for: ["punk"], at: 0.5, busy: true },
  swirl: { for: ["psych"], at: 0.5, busy: true },
  jelly: { for: ["psych", "euro", "boyband"], at: 0.72, low: true },
  sax: { for: ["jazz"], at: 0.7 },
  shapes: { for: ["jazz", "folk"], at: 0.5, pale: true, whole: "#f3efe5" },
  clouds: { for: ["boyband", "psych"], at: 0.45, pale: true },
  bubbles: { for: ["euro", "boyband", "psych"], at: 0.5, pale: true },
  disco: { for: ["euro", "boyband"], at: 0.5, loud: true },
  ball: { for: ["euro", "boyband"], at: 0.5, loud: true },
  melt: { for: ["synth", "boyband", "psych"], at: 0.45, pale: true, low: true },
  tape: { for: ["boyband", "synth", "psych"], at: 0.5, pale: true },
  mirage: { for: ["psych", "jazz"], at: 0.4, low: true, card: "dark", loud: true },
  peak: { for: ["doom", "folk"], at: 0.5 },
  crag: { for: ["doom"], at: 0.5, low: true },
  grid: { for: ["synth", "euro"], at: 0.5 },
  window: { for: ["boyband", "euro", "folk"], at: 0.48, pale: true },
  mandala: { for: ["psych"], at: 0.5, busy: true },
  singer: { for: ["punk"], at: 0.9, low: true, person: true },
  street: { for: ["synth", "jazz", "punk"], at: 0.3 },
  ramen: { for: ["synth", "jazz", "folk"], at: 0.35 },
  lounge: { for: ["jazz"], at: 0.5, low: true },
  telly: { for: ["punk"], at: 0.5, pale: true, whole: "#eaeaea" },
  profile: { for: ["jazz", "synth", "euro"], at: 0.9, low: true, person: true },
  alley: { for: ["synth", "punk", "doom"], at: 0.5, loud: true },
  noir: { for: ["jazz", "doom", "synth"], at: 0.5 },
  orbs: { for: ["euro", "psych", "boyband"], at: 0.5, pale: true },
  drive: { for: ["synth", "euro"], at: 0.4, loud: true },
  sunset: { for: ["synth", "euro"], at: 0.5 },
  cabin: { for: ["folk"], at: 0.5, pale: true, whole: "#f3f1e5" }
};
const viewsFor = genre => Object.keys(VIEWS).filter(v => VIEWS[v].for.includes(genre));
const viewOf = (b, skip = 0) => { const list = viewsFor(b.genre); return list[((b.seed ^ (b.seed >>> 9)) + skip) % list.length]; };
// Letters cut out of a mostly blank picture can't be read, so those bands get their next picture.
const cutView = b => { let i = 0; while (VIEWS[viewOf(b, i)].whole) i++; return viewOf(b, i); };

// A picture filling a box, keeping the part that matters. Whatever sticks out needs clipping.
function shot(view, x, y, w, h, at0 = VIEWS[view].at) {
  const shape = VIEWS[view].shape || 1, tall = Math.max(h, w / shape), wide = tall * shape;
  return picture(`scenes/${view}`, n1(x - (wide - w) * at0), n1(y - (tall - h) * 0.6), n1(wide), n1(tall));
}
// The picture, or with no signal a drawing on the band's own colours.
const shotOr = (c, view, x, y, w, h, at0) => shot(view, x, y, w, h, at0) || rect(x, y, w, h, c.p.bg) + at(x + w / 2, y + h / 2, Math.min(w, h) / 270, flat(c, c.icon, 6, 18));

/* ---------- Lettering ---------- */
const displayFont = c => `'${c.font}', ${KITS[c.b.genre].body}`;

// Polished letters: sky above a hard horizon, a sunset below, standing out from the sheet.
function chromeName(c, box) {
  const [sky, dusk, sun, side, rim] = { synth: ["#5f8fd8", "#d61f86", "#ffb347", "#3d1459", "#ff9ccb"], euro: ["#4fb6e8", "#6a28c9", "#54f0d0", "#1b1050", "#c9fff3"], boyband: ["#8fc7f5", "#e83e94", "#ffd1a6", "#5d1b5e", "#ffe3f1"], psych: ["#f7b733", "#d1355c", "#ffd86b", "#43124a", "#ffe9b0"] }[c.b.genre] || ["#8b97a8", "#3c4350", "#c7cdd6", "#14161b", "#eef1f5"];
  const script = ["Mr Dafoe", "Pacifico"].includes(c.font), o = { font: displayFont(c), lead: script ? 1.1 : 1.12, max: 104, ...box, x: box.x + 10, w: box.w - 24, h: box.h - 8 }, layer = (dx, dy, fill, attrs) => `<g transform="translate(${dx} ${dy})">${block(c.b.name, { ...o, fill, attrs })}</g>`;
  const edge = (colour, width) => `stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"`, id = `${c.id}chrome`;
  const star = (x, y, r) => path(`M${x} ${y - r}Q${x} ${y} ${x + r * 0.7} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r * 0.7} ${y}Q${x} ${y} ${x} ${y - r}z`, "#ffffff") + glow(c, `glint${Math.round(x)}`, x, y, r * 0.8, "#ffffff", 0.8);
  const { size, widest, lines, step } = fit(c.b.name, o), mid = o.x + o.w / 2, half = Math.min(o.w, size * widest) / 2, top = o.y + (o.h - step * lines.length) / 2;
  return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop offset=".2" stop-color="${sky}"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".56" stop-color="${mixed(dusk, "#000000", 0.45)}"/><stop offset=".62" stop-color="${dusk}"/><stop offset=".86" stop-color="${sun}"/></linearGradient></defs>` +
    times(4, i => layer(5 - i, 5 - i, side, edge(side, 11))) + layer(0, 0, rim, edge(rim, 7)) + layer(0, 0, side, edge(side, 3.6)) + layer(0, 0, `url(#${id})`, "") + star(n1(mid - half + size * 0.12), n1(top + step * 0.3), 19) + star(n1(mid + half * 0.72), n1(top + step * (lines.length - 0.24)), 13);
}
// Old ink that has flaked off in places.
function wornName(c, box, fill, more = {}) {
  const flakes = Array.from({ length: 170 }, () => { const x = between(c, box.x, box.x + box.w), y = between(c, box.y, box.y + box.h), s = c.r() ** 4 * 5 + 0.5; return `M${n1(x)} ${n1(y)}l${n1(s)} ${n1(-s * 0.6)}l${n1(s * 0.8)} ${n1(s)}l${n1(-s)} ${n1(s * 0.7)}z`; }).join("");
  return `<defs><mask id="${c.id}worn" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="600">${rect(0, 0, 400, 600, "#ffffff") + path(flakes, "#000000")}</mask></defs><g mask="url(#${c.id}worn)">` + block(c.b.name, { font: displayFont(c), lead: 1.02, max: 104, ...box, fill, ...more }) + "</g>";
}
const hollowName = (c, box, fill) => block(c.b.name, { font: `'${blockFont(c)}', ${KITS[c.b.genre].body}`, lead: 1.06, max: 100, ...box, fill: luminance(fill) > 0.4 ? "#00000066" : "#ffffff66", attrs: `stroke="${fill}" stroke-width="2.6" stroke-linejoin="round"` });
const LETTERING = { doom: ["worn", "worn", "plain"], folk: ["worn", "plain"], synth: ["chrome", "hollow", "chrome"], punk: ["worn"], psych: ["chrome", "worn"], jazz: ["plain", "hollow", "plain"], boyband: ["chrome", "chrome", "plain"], euro: ["chrome", "hollow", "chrome"] };
function sceneName(c, box, fill) {
  const drawn = pick(LETTERING[c.b.genre], c.r), how = drawn === "hollow" && VIEWS[viewOf(c.b)].loud ? "plain" : drawn;
  return how === "chrome" ? chromeName(c, box) : how === "worn" ? wornName(c, box, fill, box.anchor ? { anchor: box.anchor } : {}) : how === "hollow" ? hollowName(c, box, fill) : bigName(c, box, fill);
}
const CREAM = "#f4ead2", INK = "#17181d";

const cutFont = genre => ({ psych: "Shrikhand", boyband: "Lilita One", euro: "Russo One" })[genre] || "Anton";
Object.assign(REAL_PICTURES, {
  view: (b, plan) => [`photo:scenes/${viewOf(b)}`, blockFont(plan)],
  lp: (b, plan) => [`photo:scenes/${viewOf(b)}`, blockFont(plan)],
  cutout: b => [`photo:scenes/${cutView(b)}`, cutFont(b.genre)],
  porthole: b => [`photo:scenes/${viewOf(b)}`]
});
REAL_PICTURES.gallery = (b, plan) => [`photo:${gallerySubject(b, plan)}`];

Object.assign(NEW_DESIGNS, {
  // The picture, edge to edge, with words where it leaves room.
  view(c, kit) {
    const view = viewOf(c.b), v = VIEWS[view], ink = v.pale ? INK : "#ffffff", veil = v.pale ? mixed(v.whole || "#ffffff", "#ffffff", 0.2) : "#060509", shift = v.low ? 0 : 1;
    if (v.whole) return rect(0, 0, 400, 600, v.whole) + shotOr(c, view, 0, 84, 400, 400) + fade(c, "edge1", v.whole, [[0, 1], [1, 0]], 0, 83, 400, 20) + fade(c, "edge2", v.whole, [[0, 0], [1, 1]], 0, 465, 400, 20) + grain(c, 0.3) +
      sceneName(c, { x: 26, y: 14, w: 348, h: 88 }, ink) + print(c, c.b.album, { x: 26, y: 466, w: 348, h: 30, max: 22 }, "#a8391f", { weight: 700 }) + quietDetails(c, 26, 497, 348, ink, "middle");
    const back = `<g style="isolation:isolate">${shotOr(c, view, 0, 0, 400, 600)}`;
    if (v.busy) return back + grain(c, 0.3) + "</g>" + rect(0, 462, 400, 138, c.p.foot) + `<g transform="rotate(${n1(between(c, -3, 3))} 200 250)">${kit.plate(c, 26, 158, 348, 176)}${nameIn(kit, c, { x: 44, y: 170, w: 312, h: 152 })}</g>` +
      albumLine(c, { x: 22, y: 466, w: 356, h: 38, max: 28, maxLines: 1 }, c.p.album) + quietDetails(c, 22, 504, 356, c.p.on, "middle");
    const scrim = shift ? [[0, v.loud ? 0.8 : v.pale ? 0.72 : 0.6], [0.3, v.loud ? 0.45 : v.pale ? 0.3 : 0.18], [0.42, 0], [0.64, 0], [0.82, 0.82], [1, 0.94]] : [[0, 0.12], [0.36, 0], [0.54, 0.35], [0.72, 0.84], [1, 0.95]];
    return back + fade(c, "veil", veil, scrim) + grain(c, 0.35) + "</g>" + (shift ? sceneName(c, { x: 22, y: 20, w: 356, h: 146 }, v.pale ? ink : CREAM) + print(c, c.b.album, { x: 26, y: 464, w: 348, h: 34, max: 24 }, ink, { weight: c.b.genre === "punk" ? 400 : 600 }) : sceneName(c, { x: 22, y: 334, w: 356, h: 126 }, v.pale ? ink : CREAM) + print(c, c.b.album, { x: 26, y: 464, w: 348, h: 34, max: 24 }, ink, { weight: c.b.genre === "punk" ? 400 : 600 })) + quietDetails(c, 26, 500, 348, ink, "middle");
  },

  // An album launch: the record itself, half out of a sleeve that's been played to death.
  lp(c) {
    const view = viewOf(c.b), v = VIEWS[view], wall = c.p.foot, board = pick(["#efe5cd", "#e9dfca", "#f4efe2"], c.r), x = 18, y = 24, s = 330, inner = s - 20, low = v.low || (!v.pale && !v.busy && c.style < 0.3), ink = v.pale ? INK : CREAM;
    const vinyl = circle(230, y + s / 2, 163, mixed("#101013", "#ffffff", 0.12)) + circle(230, y + s / 2, 160, "#101013") + times(9, i => circle(228, y + s / 2, 152 - i * 11, "none", 'stroke="#ffffff" stroke-width=".8" opacity=".13"')) + path(`M228 ${y + s / 2}L384 ${y + s / 2 - 62}A168 168 0 0 1 388 ${y + s / 2 + 8}z`, "#ffffff", 'opacity=".13"');
    const badge = (bx, by) => { const col = v.busy ? CREAM : ink; return at(bx, by, 1, (v.busy ? rect(-32, -11, 64, 22, INK) : "") + path("M-31-10Q0-5 31-10V10Q0 5-31 10z", "none", `stroke="${col}" stroke-width="1.6"`) + print(c, "STEREO", { x: -25, y: -8, w: 50, h: 16, max: 13 }, col, { weight: 700 })); };
    const scuff = r0 => circle(x + s / 2, y + s / 2, r0, "none", `stroke="#ffffff" stroke-width="${n1(between(c, 1.5, 3))}" stroke-dasharray="${times(6, () => `${n1(between(c, 8, 90))} ${n1(between(c, 20, 110))} `)}" opacity=".3"`);
    const nameBox = v.busy ? { x: x + 40, y: y + 118, w: s - 80, h: 94 } : { x: x + 20, y: low ? y + s - 124 : y + 38, w: s - 40, h: 100 };
    return `<g style="isolation:isolate">${rect(0, 0, 400, 600, wall)}` + glow(c, "lamp", 200, 180, 330, mixed(wall, "#ffffff", 0.45), 0.8) + vinyl + rect(x + 5, y + 7, s, s, "#000000", 'opacity=".4"') + rect(x, y, s, s, board) +
      `<g style="isolation:isolate">${clipped(c, "face", rect(x + 10, y + 10, inner, inner, "#fff"), shotOr(c, view, x + 10, y + 10, inner, inner, 0.5) + (v.busy ? "" : fade(c, "shade", v.pale ? "#ffffff" : "#060509", low ? [[0, 0.25], [0.3, 0], [0.5, 0.1], [1, 0.75]] : [[0, 0.66], [0.44, 0.3], [0.6, 0]], x + 10, y + 10, inner, inner)))}</g>` +
      (v.busy ? rect(nameBox.x - 12, nameBox.y - 8, nameBox.w + 24, nameBox.h + 16, INK) : "") + sceneName(c, nameBox, v.busy ? CREAM : ink) + badge(low || v.busy ? x + s - 54 : x + 54, low || v.busy ? y + 32 : y + s - 32) + scuff(150) + scuff(147) + path(`M${x} ${y + 40}l5 3M${x + s} ${y + 210}l-7 4l7 3M${x + 70} ${y + s}l4-6l5 6M${x} ${y}l13 0l-13 12zM${x + s} ${y + s}l-15 0l15-11z`, mixed(board, "#6b5636", 0.35)) + grain(c, 0.35) + "</g>" +
      albumLine(c, { x: 22, y: 372, w: 356, h: 96, max: 50, maxLines: 2 }, c.p.album) + quietDetails(c, 22, 486, 356, c.p.on, "middle");
  },

  // Letters as big as the sheet allows, cut out so the picture shows through.
  cutout(c) {
    const view = cutView(c.b), v = VIEWS[view], paper = v.pale || v.card ? pick(["#1a1b20", luminance(c.p.foot) < 0.12 ? c.p.foot : "#1a1b20"], c.r) : v.busy ? "#111114" : pick([CREAM, "#ffffff", "#e9e4d8"], c.r), ink = v.pale || v.busy || v.card ? (contrast("#ffffff", paper) > 4.5 ? "#ffffff" : INK) : INK, font = cutFont(c.b.genre);
    const letters = c.b.name.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "").trim() || c.b.name; // emoji cut out as blobs
    const lines = letters.toUpperCase().replaceAll("Π", "π").split(/\s+/).filter(Boolean), least = i => (lines[i - 1]?.length ?? 99) < (lines[i + 1]?.length ?? 99) ? i - 1 : i;
    const join = i => lines.splice(i, 2, `${lines[i]} ${lines[i + 1]}`);
    for (let i; lines.length > 2 && (i = lines.findIndex(l => [...l].length < 4)) >= 0;) join(least(i)); // little words share a line
    while (lines.length > 4) { const i = lines.reduce((best, l, j) => (j < lines.length - 1 && (l + lines[j + 1]).length < (lines[best] + lines[best + 1]).length ? j : best), 0); join(i); }
    const x = 22, w = 356, gap = 11, full = 396, each = lines.map(l => Math.min((full - gap * (lines.length - 1)) / lines.length, lines.length > 1 && [...l].length < 4 ? 118 : full, Math.max(74, (w / Math.max(1, [...l].length)) * (lines.length > 1 ? 4 : 5.5)))), tall = each.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    let y = 50 + (full - tall) / 2;
    const top = y, words0 = lines.map((l, i) => { const out = stretched(l, font, x, y, w, each[i], "#ffffff"); y += each[i] + gap; return out; }).join("");
    return `<g style="isolation:isolate">${rect(0, 0, 400, 600, paper)}` + `<defs><mask id="${c.id}cut" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="470">${words0}</mask></defs>` + `<g transform="translate(3 4)"><g mask="url(#${c.id}cut)">${rect(0, 0, 400, 470, luminance(paper) > 0.4 ? INK : "#000000")}</g></g><g mask="url(#${c.id}cut)">${rect(0, 0, 400, 470, c.p.a)}${shotOr(c, view, x - 4, top - 4, w + 8, tall + 8)}</g>` + grain(c, 0.3) + "</g>" +
      print(c, c.b.album, { x, y: 456, w, h: 34, max: 25, anchor: "start" }, ink, { weight: c.b.genre === "punk" ? 400 : 700 }) + quietDetails(c, x, 496, w, ink);
  },

  // The picture through a cut shape on plain card.
  porthole(c) {
    const view = viewOf(c.b), v = VIEWS[view], card = pick([c.p.foot, c.p.bg, v.pale ? c.p.foot : CREAM], c.r), ink = readable(card, "#ffffff", INK), loud = readable(card, c.p.album, c.p.a, c.p.b, ink), how = v.person ? "arch" : pick(["rings", "strips", "arch", "tiles", "rings"], c.r), cx = 200, cy = 196, r0 = 172;
    const box = (inside, name, shape) => clipped(c, name, shape, inside), whole = shotOr(c, view, cx - r0, cy - r0, r0 * 2, r0 * 2, 0.5);
    const art = how === "rings" ? `<defs><g id="${c.id}whole">${whole}</g></defs>` + times(5, i => box(`<use href="#${c.id}whole" transform="rotate(${i * pick([24, -31, 45], () => c.style)} ${cx} ${cy})"/>`, `ring${i}`, circle(cx, cy, r0 - i * 33, "#fff")))
      : how === "strips" ? `<defs><g id="${c.id}whole">${shotOr(c, view, 20, 22, 360, 360, 0.5)}</g></defs>` + times(5, i => { const y = [0, 26, -10, 18, 4][i]; return `<g transform="translate(0 ${y})">${box(`<use href="#${c.id}whole" transform="translate(0 ${-y * 2})"/>`, `strip${i}`, rect(20 + i * 73.5, 30, 66, 324, "#fff"))}</g>`; })
      : how === "tiles" ? `<defs><g id="${c.id}whole">${shotOr(c, view, 32, 28, 336, 336, 0.5)}</g></defs>` + times(9, i => { const x = 32 + (i % 3) * 113, y = 28 + Math.floor(i / 3) * 113; return `<g transform="rotate(${[0, 90, 0, 0, 0, 180, 270, 0, 0][(i + Math.floor(c.style * 9)) % 9]} ${x + 55} ${y + 55})">${box(`<use href="#${c.id}whole"/>`, `tile${i}`, rect(x, y, 110, 110, "#fff"))}</g>`; })
      : box(shotOr(c, view, 60, 26, 280, 350, v.person ? v.at : 0.5), "arch", path("M60 376V166A140 140 0 0 1 340 166V376z", "#fff"));
    const plain = c.b.genre === "psych" || c.b.genre === "punk" ? 400 : 700;
    return `<g style="isolation:isolate">${rect(0, 0, 400, 600, card)}${art}${grain(c, 0.35)}</g>` + (c.style < 0.5 ? block(c.b.name, { font: displayFont(c), lead: 1.04, x: 22, y: 386, w: 356, h: 84, max: 64, maxLines: 2, fill: loud }) : bigName(c, { x: 22, y: 386, w: 356, h: 84, max: 64, maxLines: 2 }, loud, { weight: plain })) + print(c, c.b.album, { x: 22, y: 470, w: 356, h: 30, max: 21 }, ink, { weight: plain }) + quietDetails(c, 22, 500, 356, ink, "middle");
  }
});
Object.assign(NEW_SPOTS, { view: (side, b) => [318, VIEWS[viewOf(b)].busy ? 410 : 250], lp: () => [316, 350], cutout: () => [318, 26], porthole: side => [side ? 318 : 82, 28] });

/* ---------- Which bands get them ---------- */
const SCENE_LAYOUTS = ["view", "lp", "cutout", "porthole"];
ALL_LAYOUTS.push(...SCENE_LAYOUTS);

/* ---------- Record sleeves on the band page ---------- */
// Newer bands have a picture on some of their records, a different one each time.
const sleeveView = (b, i) => b.art >= 9 && (b.seed + i) % 3 !== 0 ? viewOf(b, i + 1) : "";
const sleevePictures = b => withStory(b).story.records.map((_, i) => sleeveView(b, i)).filter(Boolean).map(v => `photo:scenes/${v}`);
