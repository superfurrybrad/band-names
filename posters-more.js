"use strict";
/* More posters made to look like other things, and the wear and tear a poster picks up
   on a wall. Both only affect bands made since they were added (art 6 and later). */
const PASSES = ["Access some areas", "Access: car park only", "Guest of Gary", "Crew (unpaid)", "Not valid near the stage", "Access all areas except this one", "Friend of the drummer", "Toilet pass"];
const PET_HABITS = ["Usually found near", "Scared of", "May be with", "Last fed by", "Doesn't get on with"];

Object.assign(OBJECTS, {
  // Backstage laminate on a lanyard.
  pass(c, kit) {
    const { paper, ink, second, on } = surface(c), { p } = c, mid = { x: 88, w: 224 };
    const strap = (x, turn) => path(`M${x} -20L${200 + turn} 78`, "none", `stroke="${p.k}" stroke-width="26"`) + path(`M${x} -20L${200 + turn} 78`, "none", `stroke="${p.a}" stroke-width="20"`) + path(`M${x} -20L${200 + turn} 78`, "none", `stroke="${p.l}" stroke-width="3" stroke-dasharray="10 9"`);
    return kit.bg(c) + `<g transform="rotate(${n1(between(c, -5, 5))} 200 60)">` + strap(96, -6) + strap(304, 6) + rect(188, 64, 24, 40, "#c9ccd2", `rx="5" stroke="${p.k}" stroke-width="3"`) +
      rect(70, 98, 272, 484, p.k, 'rx="18" opacity=".35"') + rect(64, 90, 272, 484, "#fff", 'rx="18" opacity=".55"') + rect(72, 98, 256, 468, paper, 'rx="12"') + rect(168, 106, 64, 12, p.k, 'rx="6"') +
      rect(72, 126, 256, 34, p.k) + words(c, pick(PASSES, c.r), { ...mid, y: 127, h: 32, max: 20, maxLines: 1 }, p.l, { weight: 700 }) +
      kit.title(on, { ...mid, y: 168, h: 92 }) + `<defs><clipPath id="${c.id}pic"><rect x="88" y="268" width="224" height="128"/></clipPath></defs>` +
      rect(88, 268, 224, 128, p.bg2) + `<g clip-path="url(#${c.id}pic)">${at(200, 332, 0.58, drawArt(c.icon, p, 16, p.l) + drawArt(c.icon, p, 5))}</g>` +
      albumLine(c, { ...mid, y: 402, h: 48, max: 23 }, second) + words(c, c.b.date, { ...mid, y: 452, h: 28, max: 18, maxLines: 1 }, ink, { weight: 700 }) +
      words(c, c.b.venue, { ...mid, y: 480, h: 34, max: 15 }, ink) + words(c, `Support: ${c.b.support}`, { ...mid, y: 514, h: 20, max: 14, maxLines: 1 }, ink) + words(c, c.b.smallPrint, { ...mid, y: 535, h: 20, max: 13, maxLines: 1 }, ink) +
      path("M80 330L230 98H290L80 420z", "#fff", 'opacity=".1"') + "</g>";
  },

  // Bag of crisps, flavoured with the album.
  crisps(c, kit) {
    const { p } = c, zig = (y, d) => times(17, i => `L${n1(24 + i * 22)} ${y + (i % 2 ? d : 0)}`);
    const bag = `M24 26${zig(26, -9)}L376 26C366 70 368 130 372 300S366 520 376 572${times(17, i => `L${n1(376 - i * 22)} ${572 + (i % 2 ? 9 : 0)}`)}L24 572C34 520 32 460 28 300S34 80 24 26z`;
    const crimp = y => `<g stroke="${p.k}" opacity=".3" stroke-width="2">${path(times(58, i => `M${26 + i * 6} ${y}v24`))}</g>`;
    const table = [p.bg2, p.b, p.c, p.a].find(x => x !== p.bg && x !== p.foot) || p.bg2;
    return rect(0, 0, 400, 600, table) + path(bag, p.k, 'opacity=".35" transform="translate(7 9)"') + `<defs><clipPath id="${c.id}bag"><path d="${bag}"/></clipPath></defs>` +
      `<g clip-path="url(#${c.id}bag)">${kit.bg(c)}${c.b.genre === "psych" ? rect(0, 0, 400, 200, p.bg) : ""}${at(200, 308, 0.84, kit.hero(c, c.icon), between(c, -8, 8))}${rect(0, 428, 400, 172, p.foot)}${crimp(22)}${crimp(550)}` +
      path("M44 40C58 160 40 300 60 560L78 560C64 330 74 190 60 40z", "#fff", 'opacity=".22"') + path("M350 40C338 200 356 330 338 560L352 560C366 330 352 200 362 40z", "#000", 'opacity=".16"') + "</g>" +
      kit.title(c, { x: 56, y: 58, w: 288, h: 132 }) + at(320, 398, 1, circle(0, 0, 33, p.k) + circle(0, 0, 29, p.l) + words(c, `${18 + c.b.seed % 9}g of air`, { x: -23, y: -22, w: 46, h: 44, max: 16 }, p.k, { weight: 700 }), 12) +
      albumLine(c, { x: 58, y: 432, w: 284, h: 34, max: 25, maxLines: 1 }, p.album) + words(c, "flavour", { x: 58, y: 463, w: 284, h: 16, max: 14, maxLines: 1 }, p.on) +
      words(c, `Best before ${midDate(c.b)}`, { x: 58, y: 481, w: 284, h: 20, max: 15, maxLines: 1 }, p.on, { weight: 700 }) + words(c, c.b.venue, { x: 58, y: 500, w: 284, h: 18, max: 14, maxLines: 1 }, p.on) +
      words(c, `May contain ${c.b.support}`, { x: 58, y: 517, w: 284, h: 16, max: 12.5, maxLines: 1 }, p.on) + words(c, c.b.smallPrint, { x: 58, y: 532, w: 284, h: 16, max: 12, maxLines: 1 }, p.on);
  },

  // Lost pet notice, photocopied. (The background underneath holds the colours synthwave lettering uses.)
  missing(c, kit) {
    const { ink, second, paper, on } = surface(c), { p } = c, col = { x: 44, w: 312 }, turn = between(c, -2, 2);
    const wall = [p.b, p.a, p.bg2].find(x => x !== paper) || p.k;
    return kit.bg(c) + rect(0, 0, 400, 600, wall) + speckle(c, 70, p.k, 2) + `<g transform="rotate(${n1(turn)} 200 300)">${rect(31, 27, 346, 554, "#000", 'opacity=".35"')}${rect(24, 20, 352, 556, paper)}` +
      stretched("MISSING", "Anton", 44, 38, 312, 78, ink) + `<defs><clipPath id="${c.id}pic"><rect x="76" y="128" width="248" height="164"/></clipPath></defs>` + rect(72, 124, 256, 172, ink) + rect(76, 128, 248, 164, p.bg2) +
      `<g clip-path="url(#${c.id}pic)">${at(200, 210, 0.74, drawArt(c.icon, p, 16, p.l) + drawArt(c.icon, p, 5), between(c, -6, 6))}</g>` +
      kit.title(on, { ...col, y: 302, h: 92 }) + albumLine(c, { ...col, y: 396, h: 44, max: 24 }, second) +
      words(c, `Last seen ${midDate(c.b)}`, { ...col, y: 442, h: 28, max: 20, maxLines: 1 }, ink, { weight: 700 }) + words(c, c.b.venue, { ...col, y: 470, h: 24, max: 17, maxLines: 1 }, ink) +
      words(c, `${pick(PET_HABITS, c.r)} ${c.b.support}`, { ...col, y: 498, h: 22, max: 15, maxLines: 1 }, ink) + words(c, c.b.smallPrint, { ...col, y: 520, h: 20, max: 13, maxLines: 1 }, ink) +
      words(c, "Reward: they'll stop", { ...col, y: 543, h: 24, max: 17, maxLines: 1 }, second, { weight: 700 }) +
      [[30, 24, -40], [370, 24, 40]].map(([x, y, t]) => at(x, y, 1, rect(-36, -12, 72, 24, "#d9c58d", 'opacity=".85"'), t)).join("") + "</g>";
  },

  // Well-thumbed paperback in three flat bands.
  paperback(c, kit) {
    const { paper, ink, on } = surface(c), { p } = c, band = [p.b, p.a, p.c, p.bg2].find(x => x !== paper && contrast(x, paper) > 1.6) || p.k;
    const type = contrast(p.l, band) > contrast(p.k, band) ? p.l : p.k, col = { x: 58, w: 318 };
    return kit.bg(c) + rect(0, 0, 400, 600, band) + `<g>${at(217, 128, 0.94, drawArt(c.icon, p, 18, type) + drawArt(c.icon, p, 5))}</g>` +
      rect(0, 246, 400, 166, paper) + rect(0, 246, 400, 5, p.k) + rect(0, 407, 400, 5, p.k) + kit.title(on, { ...col, y: 258, h: 142 }) +
      albumLine(c, { ...col, y: 420, h: 54, max: 30 }, type) + words(c, c.b.date, { ...col, y: 478, h: 28, max: 20, maxLines: 1 }, type, { weight: 700 }) + words(c, c.b.venue, { ...col, y: 506, h: 24, max: 17, maxLines: 1 }, type, { weight: 700 }) +
      words(c, `Support: ${c.b.support}`, { ...col, y: 532, h: 22, max: 15, maxLines: 1 }, type) + words(c, c.b.smallPrint, { ...col, y: 556, h: 20, max: 13, maxLines: 1 }, type) +
      rect(0, 0, 36, 600, p.k) + `<g transform="rotate(-90)">${words(c, c.b.name, { x: -400, y: 4, w: 386, h: 28, max: 20, maxLines: 1, anchor: "end" }, p.l, { weight: 700 })}</g>` +
      `<g stroke="#fff" fill="none">${path("M44 0Q47 300 43 600", "none", 'opacity=".5" stroke-width="1.5"')}${path("M50 0Q46 200 52 600", "none", 'opacity=".25"')}</g>` + at(352, 40, 1, circle(0, 0, 27, "#ffe24a") + words(c, `${10 + c.b.seed % 80}p`, { x: -20, y: -16, w: 40, h: 32, max: 22, maxLines: 1 }, "#1b1b22", { weight: 700 }), 14);
  },

  // Two inks, badly lined up.
  misprint(c, kit) {
    const { p } = c, paper = "#f4f6f3", strong = x => contrast(x, paper) >= 5, dark = [p.k, p.foot, p.ink, p.on].find(strong) || "#1b1b22";
    const grey = x => new Set(x.slice(1).match(/../g)).size === 1;
    const spot = [p.a, p.c, p.b].find(x => x !== dark && !grey(x) && contrast(x, paper) > 1.25 && contrast(x, dark) > 2.4) || "#ff8a5c";
    const dx = between(c, 7, 13) * (c.style < 0.5 ? 1 : -1), dy = between(c, 4, 9), font = blockFont(c), upper = font !== "Pirata One", name = { x: 24, y: 24, w: 352, h: 168, font: `'${font}'`, upper, lead: 0.98 };
    const dots = times(15, row => times(20, i => circle(i * 21 + (row % 2 ? 10 : 0), 196 + row * 17, 1 + row * 0.62, spot)));
    const slip = c.b.art >= 8 ? 0.38 : 1; // the name slips less than the picture, so it can be read
    const mark = (x, y) => `<g stroke="${dark}" fill="none">${path(`M${x - 9} ${y}h18M${x} ${y - 9}v18`)}<circle cx="${x}" cy="${y}" r="5"/></g>`;
    return rect(0, 0, 400, 600, paper) + dots + block(c.b.name, { ...name, fill: spot, attrs: `transform="translate(${n1(dx * slip)} ${n1(dy * slip)})"` }) + block(c.b.name, { ...name, fill: dark }) +
      at(200 + dx, 314 + dy, 1, drawArt(c.icon, p, 14, spot)) + at(200, 314, 1, drawArt(c.icon, { a: spot, b: spot, c: spot, l: paper, k: dark }, 6)) +
      rect(0, 436, 400, 164, paper) + rect(24, 440, 352, 3, dark) + albumLine(c, { x: 24, y: 448, w: 352, h: 48, anchor: "start" }, dark) + details(c.b, { font: kit.body, fill: dark, y: 496, anchor: "start" }) +
      mark(386, 14) + mark(14, 14) + mark(386, 586) + [spot, dark].map((x, i) => rect(320 + i * 18, 8, 16, 12, x)).join("");
  }
});

// A date in the middle of a line, so "First dry evening" loses its capital. Days and months keep theirs.
// Bands from before art 7 keep the capital, so their posters don't change.
const midDate = b => !(b.art >= 7) ? b.date : b.date.replace(/^First/, "the first").replace(/^(Whenever|Next|Last|Every|The|Tonight|When|Whichever|Half|Two)\b/, w => w.toLowerCase());
const OLDER_LAYOUTS = ALL_LAYOUTS.slice(); // what bands before art 6 could be given
ALL_LAYOUTS.push("pass", "crisps", "missing", "paperback", "misprint");
const ART_6_LAYOUTS = ALL_LAYOUTS.slice(); // and what art 6 and 7 could

/* ---------- Wear and tear ---------- */
const STICKERS = ["Cancelled", "Sold out (nearly)", "New date, same band", "Moved to the car park", "Extra date added by mistake", "Now with drummer", "Free entry, £5 to leave", "Last few hundred tickets", "Back by Keith's demand", "Postponed (dentist)", "Both nights sold out of crisps", "Matinee"];
const SCRIBBLES = ["saw them. left early", "my dad's in this", "Gary woz ere", "drummer wanted. any", "they still owe me £20", "that's my van", "ring Sheila x", "is this tonight??", "good but loud", "not the real ones"];
// Where a sticker can go without hiding the words: x, y. Layouts not listed don't get one.
const STICKER_SPOTS = { hero: [292, 402], scene: [292, 402], pattern: [200, 380], giant: [200, 388], portrait: [310, 282], low: [300, 250], ticket: [290, 284], sleeve: [236, 300], cassette: [200, 398], tee: [300, 402], misprint: [306, 408], paperback: [300, 222], missing: [300, 270], pass: [284, 366] };

function wearFor(b, layout) {
  if (!(b.art >= 6)) return {};
  const r = seeded(b.seed ^ 0x7ea12b3), wear = { r }, side = b.art >= 8 && posterPlan(b).style < 0.5, spot = b.art >= 8 ? NEW_SPOTS[layout]?.(side, b) : STICKER_SPOTS[layout];
  const kinds = ["folds", "ring", "tear", "tape", ...(spot ? ["sticker", "sticker", "scribble"] : [])], roll = r();
  for (let n = roll < 0.12 ? 2 : roll < 0.55 ? 1 : 0; n > 0; n--) wear[pick(kinds, r)] = true;
  if (wear.sticker) delete wear.scribble;
  return { ...wear, spot, neat: b.art >= 8, text: wear.sticker ? pick(STICKERS, r) : wear.scribble ? pick(SCRIBBLES, r) : "" };
}

function addWear(b, layout, id, drawing) {
  const w = wearFor(b, layout), r = w.r, span = (lo, hi) => lo + r() * (hi - lo);
  if (!r) return drawing;
  let over = "";
  if (w.folds) {
    const crease = (x1, y1, x2, y2) => path(`M${x1} ${y1}L${x2} ${y2}`, "none", 'stroke="#000" stroke-width="5" opacity=".1"') + path(`M${x1} ${y1}L${x2} ${y2}`, "none", 'stroke="#fff" stroke-width="1.6" opacity=".55"');
    const ys = r() < 0.5 ? [300] : [200, 400], x = span(196, 204);
    over += rect(0, 0, x, 600, "#000", 'opacity=".05"') + crease(x, 0, 400 - x, 600) + ys.map(y => crease(0, y + span(-3, 3), 400, y + span(-3, 3)) + path(blob(x, y, 7, 5, 0.35, r() * 6), "#fff", 'opacity=".7"')).join("");
  }
  if (w.ring) {
    const x = span(60, 340), y = span(210, 470), a = span(0, 360);
    over += `<g transform="rotate(${n1(a)} ${n1(x)} ${n1(y)})" fill="none" stroke="#6b3f1a">${circle(x, y, 52, "none", 'stroke-width="6" opacity=".32" stroke-dasharray="270 57"')}${circle(x, y, 49, "none", 'stroke-width="2" opacity=".45"')}</g>` + circle(x + 74, y + 20, 5, "#6b3f1a", 'opacity=".3"') + circle(x + 82, y + 34, 2.5, "#6b3f1a", 'opacity=".3"');
  }
  if (w.tape) {
    over += [[14, 10, -45], [386, 10, 45]].map(([x, y, t]) => at(x, y, 1, rect(-52, -15, 104, 30, "#2b2d33", 'opacity=".93"') + path(times(9, i => `M${-46 + i * 11.5} -15v30`), "none", 'stroke="#fff" opacity=".08"'), t + span(-6, 6))).join("");
  }
  if (w.sticker) {
    const [x, y] = w.spot, colour = pick(["#ff5fa2", "#e8ff3a", "#ff7a2f", "#5dffb0"], r), long = w.text.length > 14, wide = long ? 168 : 184, high = long ? 60 : 46;
    over += at(w.neat ? x : x + (400 - 2 * x) * 0.18, y, w.neat ? 0.7 : 1, rect(-wide / 2 + 3, -high / 2 + 4, wide, high, "#000", 'opacity=".35"') + rect(-wide / 2, -high / 2, wide, high, colour) +
      block(w.text, { x: -wide / 2 + 9, y: -high / 2 + 4, w: wide - 18, h: high - 8, max: 31, maxLines: 2, font: "'Anton', sans-serif", fill: "#17181d" }), span(5, 11) * (r() < 0.8 ? -1 : 1));
  }
  if (w.scribble) {
    const [x, y] = w.spot, ink = { x: -90, y: -26, w: 180, h: 52, max: 25, maxLines: 2, font: "'Permanent Marker', cursive" };
    over += at(w.neat ? x : x + (400 - 2 * x) * 0.2, y, w.neat ? 0.76 : 1, block(w.text, { ...ink, fill: "#17181d", attrs: outlined("#fff", 5) }), span(-10, -4));
  }
  if (!w.tear) return drawing + over;
  // A corner has gone, leaving a rough white edge.
  const right = r() < 0.5, low = r() < 0.7, leg = span(36, 45), n = 7;
  const edge = grow => times(n + 1, i => { const t = i / n, j = i % n ? Math.sin(i * 9.7 + leg) * 4 : 0; return `L${n1((leg + grow) * t + j)} ${n1((leg + grow) * (1 - t) + j)}`; });
  const flip = `matrix(${right ? -1 : 1} 0 0 ${low ? -1 : 1} ${right ? 400 : 0} ${low ? 600 : 0})`;
  const cut = `<path clip-rule="evenodd" transform="${flip}" d="M0 0H400V600H0zM0 0${edge(0)}z"/>`;
  return `<defs><clipPath id="${id}torn">${cut}</clipPath></defs><g clip-path="url(#${id}torn)">${drawing}${over}<path transform="${flip}" d="M0 0${edge(9)}z" fill="#f6f6f2"/></g>`;
}
