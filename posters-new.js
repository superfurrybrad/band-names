"use strict";
/* Poster designs for bands made since art 8. They share the rotation with
   the originals in posters.js and posters-more.js. Each one places its own words. */

// A colour from the list that can be read on this background, or failing that black or white.
const readable = (bg, ...colours) => colours.find(x => contrast(x, bg) >= 4.5) || (contrast("#ffffff", bg) > contrast("#17181d", bg) ? "#ffffff" : "#17181d");
const hexOnly = (list, not) => list.find(x => x !== not && contrast(x, not) > 1.5) || list[0];
const clipped = (c, name, shape, inside) => `<defs><clipPath id="${c.id}${name}">${shape}</clipPath></defs><g clip-path="url(#${c.id}${name})">${inside}</g>`;
const flat = (c, icon, outline = 5, edge = 16, edgeColour = c.p.l) => drawArt(icon, c.p, edge, edgeColour) + drawArt(icon, c.p, outline);
const storyOf = c => withStory(c.b).story;
const shortName = name => name.replace(/ \(.*\)$/, "");

// A darker (or, above 1, lighter) version of a colour, for the sides of solid things.
const shade = (hex, by) => "#" + [1, 3, 5].map(i => Math.round(Math.min(255, by > 1 ? 255 - (255 - parseInt(hex.slice(i, i + 2), 16)) * (2 - by) : parseInt(hex.slice(i, i + 2), 16) * by)).toString(16).padStart(2, "0")).join("");
// Makes a flat drawing solid: its silhouette is repeated backwards, then the drawing goes on the front.
const solid = (c, name, side, front, depth, dx, dy) => `<defs><g id="${c.id}${name}">${side}</g></defs>` + times(depth, i => `<use href="#${c.id}${name}" transform="translate(${n1((depth - i) * dx)} ${n1((depth - i) * dy)})"/>`) + front;

// More of the same sort of character: the band's picture and others from the genre, all dressed up.
function troupe(c, n) {
  const icons = [c.plain, c.extra, ...KITS[c.b.genre].icons.filter(i => i !== c.plain && i !== c.extra)];
  return Array.from({ length: n }, (_, i) => i ? makeCombo({ ...c.b, art: 5, seed: Math.floor(c.r() * 2 ** 31) }, icons[i % icons.length], [], KITS[c.b.genre].icons) : c.icon);
}

// Words bent round a circle. over = across the top, otherwise along the bottom.
function onArc(c, text, name, cx, cy, radius, over, sweep, max, font, fill) {
  const size = Math.min(max, radius * sweep / measure(text, { font })), r = over ? radius : radius + size * 0.72;
  return `<defs><path id="${c.id}${name}" d="M${cx} ${n1(over ? cy + r : cy - r)}A${n1(r)} ${n1(r)} 0 0 ${over ? 1 : 0} ${cx} ${n1(over ? cy - r : cy + r)}A${n1(r)} ${n1(r)} 0 0 ${over ? 1 : 0} ${cx} ${n1(over ? cy + r : cy - r)}"/></defs>` +
    `<text font-family="${font}" font-size="${size.toFixed(2)}" fill="${fill}" text-anchor="middle"><textPath href="#${c.id}${name}" startOffset="50%">${esc(text)}</textPath></text>`;
}

// The band name in its genre's lettering, kept inside its box and readable on any background.
function nameIn(kit, c, box) {
  const { x, y, w, h } = box;
  if (c.b.genre === "jazz") return kit.title({ ...c, align: "middle" }, box);
  if (c.font === "Mr Dafoe") return kit.title(c, { ...box, y: y + h * 0.05, h: h * 0.82 }); // its tails hang low
  if (c.b.genre === "punk") return `<g transform="translate(${n1(x + w / 2 - 200)} 0)">${kit.title(c, { ...box, x: 200 - w / 2 })}</g>`;
  if (c.b.genre === "psych") { // an edge first, so wavy letters stand out from a wavy background
    const plain = kit.title({ ...c, layout: "" }, box);
    return plain.replace("<g ", `<g ${outlined(c.p.bg, 11)} `).replaceAll('fill="none"/>', 'fill="none" stroke="none"/>') + plain;
  }
  return kit.title(c, box);
}

const NEW_DESIGNS = {
  /* ---------- Bolder takes on the originals ---------- */

  // A picture too big for the sheet, with the details in a round stamp.
  stamp(c, kit) {
    const { p } = c, left = c.style < 0.5, stamp = hexOnly([p.a, p.b, p.c, p.l], p.bg), ink = readable(stamp, p.k, p.foot), x = left ? 88 : 312;
    return kit.bg(c) + at(left ? 252 : 148, 402, 1.9, kit.hero(c, c.icon), between(c, -10, 10)) + nameIn(kit, c, { x: 18, y: 18, w: 364, h: 168 }) +
      at(x, 478, 0.86, path(star(28, 97, 88), p.k, 'opacity=".35" transform="translate(4 6)"') + path(star(28, 97, 88), stamp) + circle(0, 0, 78, "none", `stroke="${ink}" stroke-width="2"`) +
        words(c, c.b.date, { x: -62, y: -56, w: 124, h: 58, max: 21, maxLines: 3 }, ink, { weight: 800 }) + rect(-34, 4, 68, 2.5, ink) + words(c, c.b.venue, { x: -60, y: 10, w: 120, h: 46, max: 15, maxLines: 3 }, ink, { weight: 600 }), left ? -9 : 9) +
      rect(0, 562, 400, 38, p.foot) + words(c, `Support: ${c.b.support}. ${c.b.smallPrint}`, { x: 14, y: 563, w: 372, h: 36, max: 14 }, p.on) +
      at(200, 208, 1, rect(-170, -19, 340, 38, p.foot) + albumLine(c, { x: -160, y: -18, w: 320, h: 36, max: 25, maxLines: 1 }, p.album), -2);
  },

  // The genre's set piece, larger and cropped, with everything else up the side.
  spine(c, kit) {
    const { p } = c, left = c.style < 0.5, strip = 98, x0 = left ? strip : 0, mid = x0 + (400 - strip) / 2, col = { x: 16, w: 568, anchor: "start", maxLines: 1 };
    const name = nameIn(kit, c, { x: x0 + 12, y: 16, w: 400 - strip - 24, h: 178 });
    const set = (s, y) => `<g transform="translate(${n1(mid - 200 * s)} ${n1(y - 432 * s)}) scale(${s})">${kit.scene(c)}</g>`;
    // A boy band stands in rows, so there are always more of them behind.
    const picture = c.b.genre === "boyband" ? set(0.86, 430) + set(1.15, 556) : set(1.5, 560);
    return kit.bg(c) + picture + rect(0, 556, 400, 60, p.foot) +
      `<g transform="translate(${left ? 0 : 400 - strip} 600) rotate(-90)">${rect(0, 0, 600, strip, p.foot)}${albumLine(c, { ...col, y: 6, h: 42, max: 36 }, p.album)}` +
      words(c, `${c.b.date}. ${c.b.venue}`, { ...col, y: 47, h: 26, max: 18 }, p.on, { weight: 700 }) + words(c, `Support: ${c.b.support}. ${c.b.smallPrint}`, { ...col, y: 71, h: 20, max: 14 }, p.on) + "</g>" + name;
  },

  // A crowd, some of them holding signs.
  mob(c, kit) {
    const { p } = c, faces = troupe(c, 7), row = [];
    const sign = (x, y, w, h, text, turn, big) => at(x, y, 1, rect(-4, h / 2, 8, 130, "#7a5230", `stroke="${p.k}" stroke-width="2"`) + rect(-w / 2, -h / 2, w, h, "#fffdf6", `stroke="${p.k}" stroke-width="3"`) +
      (big ? albumLine(c, { x: -w / 2 + 8, y: -h / 2 + 4, w: w - 16, h: h - 8, max: 26, maxLines: 3 }, readable("#fffdf6", p.k, p.foot)) : words(c, text, { x: -w / 2 + 8, y: -h / 2 + 4, w: w - 16, h: h - 8, max: 21, maxLines: 3 }, "#1b1b22", { weight: 700 })), turn);
    const defs = faces.map((f, i) => `<g id="${c.id}f${i}">${flat(c, f, 7, 18)}</g>`).join("");
    for (let j = 0; j < 5; j++) {
      const s = 0.36 + j * 0.075, n = 8 - j, gap = 400 / (n - 0.6), y = 318 + j * 58;
      row.push(times(n, i => `<use href="#${c.id}f${(i * 3 + j * 2 + (j === 4 && i === 1 ? 7 - (i * 3 + j * 2) % 7 : 0)) % 7}" transform="translate(${n1((i + (j % 2 ? 0.05 : 0.45)) * gap)} ${n1(y + between(c, -7, 7))}) rotate(${n1(between(c, -9, 9))}) scale(${n1(s * 100) / 100})"/>`));
    }
    return `<defs>${defs}</defs>` + kit.bg(c) + nameIn(kit, c, { x: 18, y: 16, w: 364, h: 150 }) + row[0] + sign(116, 240, 158, 74, c.b.date, between(c, -9, -3)) + row[1] + sign(294, 288, 150, 84, "", between(c, 3, 8), true) + row[2] +
      sign(104, 384, 158, 70, c.b.venue, between(c, -5, 5)) + row[3] + row[4] + rect(0, 560, 400, 40, p.foot) + words(c, `Support: ${c.b.support}. ${c.b.smallPrint}`, { x: 14, y: 562, w: 372, h: 36, max: 14 }, p.on);
  },

  // Everything goes round the picture, like the label on a record.
  label(c, kit) {
    const { p } = c, ring = p.foot, font = `'${blockFont(c)}', ${kit.body}`, name = blockFont(c) === "Pirata One" ? c.b.name : c.b.name.toUpperCase().replaceAll("Π", "π"), disc = hexOnly([p.a, p.b, p.bg2, p.c], ring), corner = { w: 108, h: 74, maxLines: 4 };
    const plain = readable(p.bg, p.ink, p.k), tag = (x, y, text, more, anchor) => rect(x - 6, y - 5, 120, 84, p.bg, `rx="4" stroke="${plain}" stroke-width="1.5"`) + words(c, text, { x, y, ...corner, max: 17, anchor }, plain, more);
    return kit.bg(c) + tag(14, 12, c.b.date, { weight: 800 }, "start") + tag(278, 12, c.b.venue, { weight: 700 }, "end") + tag(14, 514, `With ${c.b.support}`, {}, "start") + tag(278, 514, c.b.smallPrint, { }, "end") +
      circle(204, 306, 194, "#000", 'opacity=".3"') + circle(200, 300, 194, ring) + circle(200, 300, 186, "none", `stroke="${p.album}" stroke-width="2"`) + circle(200, 300, 124, disc) +
      clipped(c, "disc", circle(200, 300, 124, "#fff"), at(200, 304, 1.14, kit.hero({ ...c, p: { ...p, bg: disc } }, c.icon), between(c, -8, 8))) + circle(200, 300, 124, "none", `stroke="${p.album}" stroke-width="3"`) +
      onArc(c, name, "top", 200, 300, 137, true, 3.5, 50, font, readable(ring, p.on)) + onArc(c, c.b.album, "low", 200, 300, 146, false, 2.1, 25, font, p.album);
  },

  // Right up against somebody's face.
  closeup(c, kit) {
    const { p } = c, seen = i => BODY[i]?.eyes && !["wizard", "eye", "mic", "snake", "tortoise", "hedgehog", "bird", "goose", "dolphin", "ladybird"].includes(i), base = [c.icon.base, c.plain, c.extra, ...kit.icons, "egg"].find(seen), g = GEAR[c.b.genre];
    const [ex, ey, gap] = FACE_ROOM[base]?.eyes || BODY[base].eyes, s = Math.min(4.1, Math.max(2.7, 64 / gap)), look = { base, clear: true, hat: BODY[base].top ? pick(g.hats, c.r) : null, glasses: c.r() < 0.45 ? pick(g.glasses, c.r) : null, mood: g.mood };
    const face = o => `<g transform="translate(200 206) rotate(${n1((c.style - 0.5) * 14)}) scale(${n1(s)}) translate(${-ex} ${-ey})">${o}</g>`, band = hexOnly([p.a, p.b, p.c, p.l], p.foot), ink = readable(band, p.k, p.foot);
    return kit.bg(c) + face(drawSubject(look, p, 9, p.l)[0] + drawSubject(look, p, 3)[0]) + kit.plate(c, 22, 362, 350, 112) + nameIn(kit, c, { x: 40, y: 371, w: 314, h: 94 }) +
      path("M0 496L34 490V550L0 558L16 526zM400 496L366 490V550L400 558L384 526z", p.k) + path("M24 482Q200 500 376 482V546Q200 564 24 546z", band, `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) +
      words(c, c.b.date, { x: 40, y: 491, w: 320, h: 28, max: 21, maxLines: 1 }, ink, { weight: 800 }) + words(c, c.b.venue, { x: 40, y: 517, w: 320, h: 26, max: 18, maxLines: 1 }, ink, { weight: 600 }) +
      rect(0, 0, 400, 34, p.foot) + albumLine(c, { x: 50, y: 1, w: 300, h: 32, max: 23, maxLines: 1 }, p.album) + rect(0, 563, 400, 37, p.foot) + words(c, `Support: ${c.b.support}. ${c.b.smallPrint}`, { x: 14, y: 564, w: 372, h: 34, max: 14 }, p.on);
  },

  // The whole band, in the style of a film poster.
  billing(c, kit) {
    const punk = c.b.genre === "punk", foot = punk ? "#f4f4f0" : c.p.foot, p = { ...c.p, foot, on: readable(foot, c.p.on), album: readable(foot, c.p.album, c.p.a, c.p.b) }, people = storyOf(c).members.slice(0, 5), cast = troupe(c, people.length), size = 400 / cast.length, s = [0, 1.5, 1.12, 0.9, 0.74, 0.64][cast.length];
    const order = cast.map((_, i) => i).sort((a, b) => Math.abs(b - (cast.length - 1) / 2) - Math.abs(a - (cast.length - 1) / 2)); // the middle ones stand in front
    const beam = (x, to) => path(`M${x} -10L${to - 70} 380H${to + 70}z`, "#ffffff", 'opacity=".16"');
    const credits = people.map(([name, plays]) => `${shortName(name)}: ${plays}`).join(". ") + `. With ${c.b.support}.`;
    return kit.bg(c) + beam(40, 260) + beam(360, 140) + order.map(i => { const lift = Math.abs(i - (cast.length - 1) / 2) * 14; return at(size * (i + 0.5), 372 - 103 * s - lift, s * 1.08, flat(c, cast[i]), between(c, -4, 4)); }).join("") +
      rect(0, 366, 400, 234, p.foot) + rect(0, 0, 400, 30, p.foot) + words(c, c.b.smallPrint, { x: 14, y: 1, w: 372, h: 28, max: 16, maxLines: 1 }, p.on) +
      nameIn(kit, { ...c, p: { ...p, bg: p.foot, ink: readable(p.foot, p.ink, p.album, p.on) } }, { x: 20, y: 374, w: 360, h: 92 }) + albumLine(c, { x: 24, y: 466, w: 352, h: 30, max: 23, maxLines: 1 }, p.album) +
      words(c, credits, { x: 26, y: 496, w: 348, h: 44, max: 13, maxLines: 3, lead: 1.12 }, p.on) + rect(26, 543, 348, 1.5, p.on, 'opacity=".5"') +
      words(c, c.b.date, { x: 20, y: 546, w: 360, h: 27, max: 21, maxLines: 1 }, p.on, { weight: 800 }) + words(c, c.b.venue, { x: 20, y: 571, w: 360, h: 22, max: 16, maxLines: 1 }, p.on, { weight: 600 });
  },

  // The back of the tour shirt, where the dates go.
  tourshirt(c, kit) {
    const { p } = c, { paper, ink, second, on } = surface(c), shirt = "M136 74L46 112L2 214L64 246L82 214V590H318V214L336 246L398 214L354 112L264 74Q200 96 136 74z";
    const tag = hexOnly([p.a, p.b, p.c], paper), line = (y, text, max, more, fill = ink) => words(c, text, { x: 98, y, w: 204, h: max * 1.5, max, maxLines: 1 }, fill, more);
    const songs = (c.b.songs || []).slice(0, 3);
    return kit.bg(c) + path("M200 78V44Q200 30 212 30T224 18T210 6", "none", `stroke="${p.k}" stroke-width="7" stroke-linecap="round"`) + path("M200 78V44Q200 30 212 30T224 18T210 6", "none", `stroke="#d8dbe0" stroke-width="3.5" stroke-linecap="round"`) +
      path(shirt, "#000", 'opacity=".3" transform="translate(6 7)"') + path(shirt, paper, `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) + path("M136 74Q200 96 264 74L268 80Q200 108 132 80zM82 214L90 168M318 214L310 168", "none", `stroke="${readable(paper, p.k, p.on)}" stroke-width="2" opacity=".55"`) +
      nameIn(kit, on, { x: 94, y: 112, w: 212, h: 96 }) + at(200, 272, 0.6, flat({ ...c, p }, c.icon, 6, 14, paper)) + albumLine(c, { x: 96, y: 336, w: 208, h: 42, max: 24 }, second) +
      rect(104, 382, 192, 2, ink) + words(c, c.b.date, { x: 96, y: 388, w: 208, h: 44, max: 19 }, ink, { weight: 800 }) + words(c, c.b.venue, { x: 96, y: 430, w: 208, h: 38, max: 16 }, ink, { weight: 600 }) +
      line(468, `with ${c.b.support}`, 14) + rect(104, 494, 192, 2, ink) + songs.map((s, i) => line(498 + i * 19, `${["Hull", "Crewe", "Goole"][i]}: ${pick(["cancelled", "moved", "nobody came", "van broke", "double booked", "went fine"], c.r)}`, 13)).join("") + line(560, c.b.smallPrint, 12) +
      at(c.style < 0.5 ? 58 : 342, 172, 1, path("M0-44L-30-20V44H30V-20z", tag, `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) + circle(0, -24, 5, p.k) + words(c, `£${12 + c.b.seed % 60}, or best offer`, { x: -25, y: -14, w: 50, h: 54, max: 16, maxLines: 4 }, readable(tag, p.k), { weight: 700 }), c.style < 0.5 ? -8 : 8);
  },

  /* ---------- New things to be printed on ---------- */

  // Chip shop menu.
  chips(c, kit) {
    const { p } = c, { second } = surface(c), board = p.foot, chalk = readable(board, p.on), stripe = hexOnly([p.a, p.b, p.c], p.l);
    const awning = times(10, i => path(`M${i * 40} 0h40v44a20 20 0 0 1-40 0z`, i % 2 ? p.l : stripe, `stroke="${p.k}" stroke-width="2"`));
    const money = ["80p", "£1.20", "£2.40", "£3", "£3.75", "£4.10", "£6", "free", "ask", "£9 (large)", "two for one", "£1 extra"];
    const extras = ["Scraps", "Mushy peas", "Pickled egg", "Curry sauce", "Battered sausage", "Wooden fork", "Bread and butter", "Gravy (northern)"];
    const item = (y, text, price, colour = chalk, max = 19) => {
      const o = { x: 28, y, w: 254, h: 30, max, maxLines: 1, anchor: "start" }, font = bodyFor(c.b), wide = fit(text, { ...o, font }), at0 = 34 + wide.widest * wide.size, cost = { x: 292, y, w: 82, h: 30, max: 17, maxLines: 1, anchor: "end" }, w = fit(price, { ...cost, font, weight: 700 });
      return words(c, text, o, colour) + words(c, price, cost, colour, { weight: 700 }) + path(`M${n1(at0 + 4)} ${y + 21}H${n1(368 - w.widest * w.size)}`, "none", `stroke="${colour}" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round" opacity=".7"`);
    };
    const songs = [...new Set(c.b.songs || [])].filter(s => s !== c.b.album).slice(0, 3), list = [...extras].sort(() => c.r() - 0.5).slice(0, 5 - songs.length);
    return kit.bg(c) + rect(0, 210, 400, 390, board) + rect(12, 220, 376, 368, "none", `stroke="${p.album}" stroke-width="2"`) + nameIn(kit, c, { x: 20, y: 74, w: 360, h: 126 }) + awning + rect(0, 0, 400, 7, p.k) +
      at(338, 236, 0.5, flat(c, c.icon, 7, 22), 8) + words(c, "Today's special", { x: 28, y: 230, w: 240, h: 24, max: 17, anchor: "start" }, chalk) + albumLine(c, { x: 28, y: 252, w: 256, h: 52, max: 30, anchor: "start" }, p.album) +
      songs.map((s, i) => item(310 + i * 29, s, pick(money, c.r))).join("") + list.map((s, i) => item(310 + (songs.length + i) * 29, s, pick(money, c.r))).join("") +
      rect(28, 462, 344, 2, p.album) + words(c, `Frying ${midDate(c.b)}`, { x: 28, y: 468, w: 344, h: 32, max: 22, maxLines: 1 }, chalk, { weight: 800 }) + words(c, c.b.venue, { x: 28, y: 499, w: 344, h: 26, max: 19, maxLines: 1 }, chalk, { weight: 600 }) +
      words(c, `All meals come with ${c.b.support}`, { x: 28, y: 527, w: 344, h: 22, max: 15, maxLines: 1 }, chalk) + words(c, c.b.smallPrint, { x: 28, y: 550, w: 344, h: 22, max: 14, maxLines: 1 }, chalk);
  },

  // Bingo card, half finished.
  bingo(c, kit) {
    const { p } = c, { paper, ink, second, on } = surface(c), dab = hexOnly([p.a, p.b, p.c], paper), used = new Set(), W = 66, H = 58, x0 = 35, y0 = 176, face = 5 + Math.floor(c.r() * 5);
    const cells = times(15, i => {
      const x = x0 + (i % 5) * W, y = y0 + Math.floor(i / 5) * H, col = i % 5;
      let n = col * 18 + 1 + Math.floor(c.r() * 18);
      while (used.has(n)) n = col * 18 + 1 + Math.floor(c.r() * 18);
      used.add(n);
      const box = rect(x, y, W, H, (i + Math.floor(i / 5)) % 2 ? paper : p.bg2, `stroke="${ink}" stroke-width="2"`), light = (i + Math.floor(i / 5)) % 2 ? ink : readable(p.bg2, p.k, p.on);
      if (i === face) return box + at(x + W / 2, y + H / 2, 0.25, flat(c, c.icon, 9, 26));
      const hit = c.r() < 0.34;
      return box + (hit ? path(blob(x + W / 2 + between(c, -4, 4), y + H / 2 + between(c, -3, 3), 25, 5, 0.05, c.r() * 6), dab) : "") + words(c, String(n), { x, y: y + 2, w: W, h: H - 4, max: 36 }, hit ? readable(dab, p.k, "#ffffff") : light, { weight: 800 });
    });
    return kit.bg(c) + rect(26, 26, 360, 560, "#000", 'opacity=".3"') + rect(20, 18, 360, 560, paper) + rect(27, 25, 346, 546, "none", `stroke="${second}" stroke-width="2"`) + nameIn(kit, on, { x: 36, y: 34, w: 328, h: 104 }) + words(c, "One number short since 1974", { x: 36, y: 142, w: 328, h: 26, max: 17, maxLines: 1 }, second, { weight: 700 }) + cells +
      albumLine(c, { x: 36, y: 358, w: 328, h: 60, max: 34 }, second) + words(c, `Eyes down: ${midDate(c.b)}`, { x: 36, y: 422, w: 328, h: 30, max: 22, maxLines: 1 }, ink, { weight: 800 }) + words(c, c.b.venue, { x: 36, y: 453, w: 328, h: 28, max: 19, maxLines: 1 }, ink, { weight: 600 }) +
      words(c, `Caller: ${c.b.support}`, { x: 36, y: 486, w: 328, h: 24, max: 17, maxLines: 1 }, ink) + words(c, c.b.smallPrint, { x: 36, y: 511, w: 328, h: 22, max: 15, maxLines: 1 }, ink) + words(c, `Card ${String(c.b.seed % 9000 + 1000)}. Top prize: ${pick(["a ham", "a different ham", "the raffle", "a lift home", "Keith's coat", "meat (assorted)"], c.r)}`, { x: 36, y: 540, w: 328, h: 24, max: 15, maxLines: 1 }, second, { weight: 700 });
  },

  // Front page of the parish newsletter, using the band's real story.
  newsletter(c, kit) {
    const { p } = c, paper = "#f7f5ee", ink = "#1d1b22", spot = readable(paper, p.b, p.a, p.foot, p.bg), s = storyOf(c), serif = bodyFor(c.b), o = { font: serif, fill: ink };
    const other = pick(["In other news, the hall roof is still a tarpaulin and the tarpaulin has a hole. Please stop leaving marrows on the piano.", "Lost: one glove, left. Found: one glove, also left. Yoga is cancelled until the ducks go.",
      "The cake stall raised £14 and a button. The button has been valued at £9.", "Would whoever borrowed the hall's only chair please bring it back before the seated yoga.", "Keith's marrow came second again. There was one entry."], c.r);
    let left = "";
    const column = (text, x, y, w, rows, size, last) => { // fills a column of print line by line, and trails off if there's more
      const out = [], all = text.split(" ");
      let line = "";
      while (all.length && out.length < rows) {
        const next = line ? `${line} ${all[0]}` : all[0];
        if (measure(next, o) * size <= w || !line) { line = next; all.shift(); } else { out.push(line); line = ""; }
      }
      if (line && out.length < rows) out.push(line);
      else if (line) all.unshift(line);
      left = all.join(" ");
      if (last && left) out[rows - 1] = out[rows - 1].replace(/[ ,.]*$/, "…");
      return `<g font-family="${serif}" font-size="${size}" fill="${ink}">${out.map((l, i) => `<text x="${x}" y="${n1(y + i * size * 1.28)}">${esc(l)}</text>`).join("")}</g>`;
    };
    const title = pick(["The Parish Pump", "Pew and A", "The Village Gossip", "Hall News", "The Weekly Hymn", "St Barry's Bugle"], c.r);
    return rect(0, 0, 400, 600, paper) + words(c, title, { x: 20, y: 14, w: 360, h: 46, max: 40, maxLines: 1 }, spot, { weight: 800 }) + rect(20, 62, 360, 3, ink) + words(c, `Issue ${100 + c.b.seed % 800}`, { x: 20, y: 67, w: 100, h: 18, max: 13, anchor: "start" }, ink) + words(c, "20p, honesty box", { x: 240, y: 67, w: 140, h: 18, max: 13, anchor: "end" }, ink) + rect(20, 87, 360, 1.5, ink) +
      block(c.b.name, { font: `'${blockFont(c)}', ${serif}`, x: 20, y: 94, w: 360, h: 112, fill: ink, lead: 1 }) + clipped(c, "pic", rect(20, 214, 206, 176, "#fff"), rect(20, 214, 206, 176, p.bg2) + rays(123, 300, 14, p.bg, c.style) + at(123, 308, 0.92, flat(c, c.icon))) + rect(20, 214, 206, 176, "none", `stroke="${ink}" stroke-width="2"`) +
      words(c, `Pictured: ${shortName(s.members[0][0])} (${s.members[0][1]})`, { x: 20, y: 393, w: 206, h: 18, max: 12, maxLines: 1, anchor: "start" }, ink) + column([s.start, s.middle, ...s.more, s.end, other].join(" "), 238, 226, 142, 12, 13) + column(left, 20, 430, 172, 8, 13, true) +
      rect(204, 420, 176, 162, spot) + rect(209, 425, 166, 152, "none", 'stroke="#fff" stroke-width="1.5"') + albumLine(c, { x: 216, y: 430, w: 152, h: 42, max: 21 }, "#ffffff") + words(c, c.b.date, { x: 216, y: 473, w: 152, h: 36, max: 16 }, "#ffffff", { weight: 800 }) + words(c, c.b.venue, { x: 216, y: 508, w: 152, h: 32, max: 14 }, "#ffffff", { weight: 600 }) + words(c, `With ${c.b.support}`, { x: 216, y: 541, w: 152, h: 28, max: 13 }, "#ffffff") +
      words(c, c.b.smallPrint, { x: 20, y: 566, w: 172, h: 24, max: 12, anchor: "start" }, spot, { weight: 700 });
  },

  // Bus timetable. The band is the last stop.
  bus(c, kit) {
    const { p } = c, { paper, ink, second, on } = surface(c), route = hexOnly([p.a, p.b, p.c], paper), x = 74, others = [...SCENES[c.b.genre].venues, ...GIG.venues].filter(v => v !== c.b.venue), h0 = 5 + Math.floor(c.r() * 3);
    const stops = Array.from({ length: 4 }, () => others.splice(Math.floor(c.r() * others.length), 1)[0]), late = ["on time", "early", "9 mins late", "didn't stop", "went past", "full", "driver's lunch", "lost"], n = 2 + c.b.seed % 97;
    const row = (y, time, name, note) => circle(x, y, 9, paper, `stroke="${ink}" stroke-width="4"`) + words(c, time, { x: 12, y: y - 11, w: 46, h: 22, max: 15, anchor: "end" }, ink, { weight: 700 }) + words(c, name, { x: 94, y: y - 13, w: 196, h: 26, max: 16, maxLines: 1, anchor: "start" }, ink) + words(c, note, { x: 294, y: y - 12, w: 90, h: 24, max: 13, maxLines: 1, anchor: "end" }, second);
    return kit.bg(c) + rect(0, 0, 400, 600, paper) + rect(0, 0, 400, 88, p.foot) + rect(16, 14, 84, 60, route, `rx="8" stroke="${p.l}" stroke-width="3"`) + words(c, String(n), { x: 20, y: 16, w: 76, h: 56, max: 46 }, readable(route, p.k), { weight: 800 }) +
      words(c, `towards ${c.b.album}`, { x: 114, y: 12, w: 272, h: 38, max: 22, maxLines: 1, anchor: "start" }, p.album, { weight: 700 }) + words(c, `Replacement service: ${c.b.support}`, { x: 114, y: 50, w: 272, h: 24, max: 15, maxLines: 1, anchor: "start" }, p.on) +
      rect(x - 5, 116, 10, 262, route) + stops.map((v, i) => row(116 + i * 46, `${h0 + Math.floor(i / 2)}.${["04", "39", "12", "58"][i]}`, v, late.splice(Math.floor(c.r() * late.length), 1)[0])).join("") + at(x, 304, 0.36, flat(c, c.icon, 9, 26)) +
      words(c, "All change for", { x: 118, y: 292, w: 266, h: 24, max: 16, anchor: "start" }, second, { weight: 700 }) + circle(x, 380, 18, route, `stroke="${ink}" stroke-width="5"`) + nameIn(kit, on, { x: 104, y: 320, w: 284, h: 122 }) + rect(16, 456, 368, 3, ink) +
      words(c, c.b.date, { x: 16, y: 464, w: 368, h: 34, max: 25, maxLines: 1 }, ink, { weight: 800 }) + words(c, c.b.venue, { x: 16, y: 499, w: 368, h: 30, max: 21, maxLines: 1 }, ink, { weight: 600 }) + words(c, c.b.smallPrint, { x: 16, y: 530, w: 368, h: 22, max: 15, maxLines: 1 }, ink) + rect(0, 562, 400, 38, route) + words(c, "No standing upstairs. No sitting downstairs.", { x: 16, y: 563, w: 368, h: 36, max: 16, maxLines: 1 }, readable(route, p.k), { weight: 700 });
  },

  // Seed packet. You plant the band.
  seeds(c, kit) {
    const { p } = c, { paper, ink, second, on } = surface(c), leaf = hexOnly([p.c, p.b, p.a], p.bg), soil = p.k === "#111" || luminance(p.k) < 0.02 ? "#3a2618" : p.k;
    const stem = (x, y, s, art, turn) => path(`M${x} 440Q${x + turn} ${(440 + y) / 2} ${x} ${y}`, "none", `stroke="${p.k}" stroke-width="11"`) + path(`M${x} 440Q${x + turn} ${(440 + y) / 2} ${x} ${y}`, "none", `stroke="${leaf}" stroke-width="6"`) + [1, -1].map(d => `<path transform="translate(${x + turn * 0.4} ${n1(y + (440 - y) * 0.72)}) scale(${d} 1)" d="M0 0C14-26 44-26 54-14C40 6 16 10 0 0z" fill="${leaf}" stroke="${p.k}" stroke-width="3"/>`).join("") + at(x, y, s, art, turn / 3);
    return rect(0, 0, 400, 600, hexOnly([p.b, p.a, p.bg2, p.c], p.bg)) + rect(32, 18, 348, 572, "#000", 'opacity=".3"') + clipped(c, "bag", rect(24, 10, 352, 572, "#fff"), kit.bg(c) + rect(24, 10, 352, 34, paper) + stem(200, 268, 1.02, kit.hero(c, c.icon), 18) + stem(84, 356, 0.36, flat(c, c.extra, 8, 20), -16) + stem(318, 350, 0.4, flat(c, c.plain, 8, 20), 14) +
        path(`M0 446${times(11, i => `Q${i * 40 + 10} ${424 + (i % 3) * 6} ${i * 40 + 40} 444`)}V600H0z`, soil)) +
      circle(200, 27, 9, hexOnly([p.b, p.a, p.bg2, p.c], p.bg), `stroke="${p.k}" stroke-width="2"`) + path("M24 44H376", "none", `stroke="${p.k}" stroke-width="2" stroke-dasharray="7 5"`) + nameIn(kit, c, { x: 40, y: 52, w: 320, h: 108 }) + rect(38, 456, 324, 116, paper) + albumLine(c, { x: 46, y: 460, w: 308, h: 28, max: 23, maxLines: 1 }, second) +
      words(c, `Sow: ${midDate(c.b)}`, { x: 46, y: 488, w: 308, h: 26, max: 18, maxLines: 1 }, ink, { weight: 800 }) + words(c, `Thrives in: ${c.b.venue}`, { x: 46, y: 512, w: 308, h: 22, max: 15, maxLines: 1 }, ink, { weight: 600 }) + words(c, `Keep away from ${c.b.support}`, { x: 46, y: 532, w: 308, h: 19, max: 14, maxLines: 1 }, ink) + words(c, c.b.smallPrint, { x: 46, y: 550, w: 308, h: 18, max: 13, maxLines: 1 }, ink);
  },

  // Police line-up.
  wanted(c, kit) {
    const { p } = c, { paper, ink, second, on } = surface(c), wall = "#dfe3e6", crimes = ["being this loud", "crimes against jazz", "borrowing a van", "playing the wrong wedding", "an unpaid tab", "impersonating a drummer", "leaving with the lights", "one long bass solo"];
    const chart = times(9, i => rect(0, 118 + i * 34, 400, i % 2 ? 1.5 : 3, "#7c868e", 'opacity=".7"') + words(c, `${7 - Math.floor(i / 2)}ft${i % 2 ? " 6" : ""}`, { x: i % 2 ? 340 : 8, y: 102 + i * 34, w: 52, h: 16, max: 13, anchor: i % 2 ? "end" : "start" }, "#4a525a"));
    return kit.bg(c) + rect(0, 0, 400, 600, wall) + chart + rect(0, 0, 400, 100, p.foot) + stretched("WANTED", "Anton", 22, 14, 356, 72, readable(p.foot, p.album, p.on)) +
      at(200, 236, 1.18, `<g opacity=".25" transform="translate(12 8)">${drawArt(c.icon, p, 16, "#1b1b22")}</g>` + flat(c, c.icon), between(c, -3, 3)) + rect(38, 336, 332, 118, "#000", 'opacity=".3"') + rect(34, 330, 332, 118, paper, `stroke="${ink}" stroke-width="4"`) + nameIn(kit, on, { x: 48, y: 338, w: 304, h: 84 }) +
      words(c, `No. ${String(c.b.seed % 1000000).padStart(6, "0")}`, { x: 48, y: 422, w: 304, h: 22, max: 16 }, second, { weight: 700 }) + rect(0, 460, 400, 140, p.foot) + words(c, `For ${pick(crimes, c.r)}, and for`, { x: 20, y: 466, w: 360, h: 20, max: 15, maxLines: 1 }, p.on) + albumLine(c, { x: 20, y: 484, w: 360, h: 34, max: 26, maxLines: 1 }, p.album) +
      words(c, `In court ${midDate(c.b)}`, { x: 20, y: 518, w: 360, h: 26, max: 19, maxLines: 1 }, p.on, { weight: 800 }) + words(c, c.b.venue, { x: 20, y: 542, w: 360, h: 22, max: 16, maxLines: 1 }, p.on, { weight: 600 }) + words(c, `Known to be with ${c.b.support}. ${c.b.smallPrint}`, { x: 20, y: 564, w: 360, h: 32, max: 13.5 }, p.on);
  },

  /* ---------- Solid things ---------- */

  // Cereal box, seen from one corner.
  cereal(c, kit) {
    const { p } = c, W = 272, H = 442, box = hexOnly([p.a, p.b, p.c, p.bg2], p.bg), bowl = hexOnly([p.b, p.c, p.a, p.l], p.bg), panel = p.foot, note = readable(bowl, p.k), T = 84;
    const face = (x, y, ax, ay, inside) => `<g transform="matrix(${ax} ${ay} 0 1 ${x} ${y})">${inside}</g>`, cx = 24 + W * 0.95, cy = 88 + W * 0.11, name = blockFont(c) === "Pirata One" ? c.b.name : c.b.name.toUpperCase().replaceAll("Π", "π");
    const loops = times(9, i => { const x = 46 + i * 22.5 + between(c, -4, 4), y = 318 + between(c, -9, 7); return circle(x, y, 9, "none", `stroke="${p.k}" stroke-width="12"`) + circle(x, y, 9, "none", `stroke="${[p.a, p.l, p.c][i % 3]}" stroke-width="7"`); });
    const front = clipped(c, "front", rect(0, 0, W, H, "#fff"), kit.bg(c) + at(136, 220, 0.92, flat(c, c.icon), between(c, -5, 5)) + loops + path("M22 322H250C246 384 204 398 136 398S26 384 22 322z", bowl, `stroke="${p.k}" stroke-width="5" stroke-linejoin="round"`) + rect(0, 366, W, 80, panel)) +
      nameIn(kit, c, { x: 14, y: 12, w: W - 28, h: 104 }) + albumLine(c, { x: 40, y: 330, w: 192, h: 34, max: 22 }, note) +
      words(c, `Best before ${midDate(c.b)}`, { x: 12, y: 370, w: W - 24, h: 26, max: 18, maxLines: 1 }, p.on, { weight: 800 }) + words(c, c.b.venue, { x: 12, y: 394, w: W - 24, h: 22, max: 16, maxLines: 1 }, p.on, { weight: 600 }) + words(c, `Free inside: ${c.b.support}`, { x: 12, y: 416, w: W - 24, h: 20, max: 14, maxLines: 1 }, p.on);
    const side = rect(0, 0, T, H, box) + `<g transform="translate(0 ${H - 96}) rotate(-90)">${block(name, { font: `'${blockFont(c)}', ${kit.body}`, x: 0, y: 8, w: H - 110, h: T - 16, max: 46, maxLines: 2, fill: readable(box, p.k, p.on) })}</g>` +
      rect(12, H - 82, T - 24, 66, "#fff") + path(times(15, i => `M${17 + i * 3.4} ${H - 76}v54h${n1(1 + ((c.b.seed >> i) % 3 + 3) % 3 * 0.8)}v-54z`), "#111") + rect(0, 0, T, H, "#000", 'opacity=".24"');
    const rx = cx + T * 0.74, ry = cy - T * 0.31, ground = 88 + H;
    return kit.bg(c) + path("M0 470L400 430V600H0z", p.foot) + path(`M24 ${ground}L${n1(cx)} ${n1(cy + H)}L${n1(rx)} ${n1(ry + H)}L400 ${n1(ry + H - 40)}V${n1(ry + H + 34)}L${n1(cx + 24)} 590H60z`, "#000", 'opacity=".4"') +
      path(`M24 88L${n1(cx)} ${n1(cy)}L${n1(rx)} ${n1(ry)}L${n1(24 + T * 0.74)} ${n1(88 - T * 0.31)}z`, shade(box, 1.35), `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) + path(`M${n1(24 + T * 0.37)} ${n1(88 - T * 0.155)}L${n1(cx + T * 0.37)} ${n1(cy - T * 0.155)}`, "none", `stroke="${p.k}" stroke-width="2"`) +
      face(n1(cx), n1(cy), 0.74, -0.31, side) + face(24, 88, 0.95, 0.11, front) + path(`M24 88L${n1(cx)} ${n1(cy)}V${n1(cy + H)}L24 ${ground}zM${n1(cx)} ${n1(cy)}L${n1(rx)} ${n1(ry)}V${n1(ry + H)}L${n1(cx)} ${n1(cy + H)}`, "none", `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) +
      words(c, c.b.smallPrint, { x: 20, y: 14, w: 360, h: 26, max: 17, maxLines: 1 }, readable(p.bg, p.ink, p.k), { weight: 700 }).replace("<text", `<text ${outlined(p.bg, 6)}`);
  },

  // The name as solid letters on a stage, with somebody stood on top.
  letters(c, kit) {
    const { p } = c, face = [p.ink, p.album, p.l, "#ffffff"].find(x => luminance(x) > 0.32), side = shade([p.a, p.b, p.c, p.bg2].find(x => x !== face && contrast(shade(x, 0.5), face) >= 3) || "#444444", 0.5), font = blockFont(c), upper = font !== "Pirata One", floor = upper ? 446 : 428;
    const o = { font: `'${font}'`, x: 26, w: 326, h: 214, upper, lead: 1.02, max: 150 }, { step, lines } = fit(c.b.name, o), high = step * lines.length, top = floor - high, turn = c.style < 0.5 ? -4 : 4, room = top - 12;
    const text = fill => block(c.b.name, { ...o, y: top, h: high + 0.5, fill, attrs: outlined(fill === face ? p.k : side, fill === face ? 2.5 : 5) }), s = Math.min(1.75, Math.max(0.66, room / 212)), y = top + 16 - 103 * s;
    return kit.bg(c) + path("M0 452L46 398H354L400 452z", shade(p.foot, 1.3)) + rect(0, 452, 400, 148, p.foot) + rect(0, 450, 400, 4, shade(p.foot, 1.6)) +
      at(200, y, s, solid(c, "toy", drawArt(c.icon, p, 12, side), flat(c, c.icon, 5, 12), 12, 1.5, 1.1), turn / 2) +
      `<g transform="translate(0 ${floor}) skewY(${turn}) translate(-200 0) translate(200 ${-floor + 4})">` + `<g opacity=".35" transform="translate(30 6)">${text("#000001")}</g>` + solid(c, "name", text(side), text(face), 20, 1.05, -0.8) + "</g>" +
      albumLine(c, { x: 22, y: 462, w: 356, h: 40, max: 30, maxLines: 1 }, p.album) + words(c, c.b.date, { x: 22, y: 500, w: 356, h: 30, max: 23, maxLines: 1 }, p.on, { weight: 800 }) + words(c, c.b.venue, { x: 22, y: 528, w: 356, h: 26, max: 19, maxLines: 1 }, p.on, { weight: 600 }) +
      words(c, `Support: ${c.b.support}. ${c.b.smallPrint}`, { x: 22, y: 553, w: 356, h: 36, max: 14.5 }, p.on);
  },

  // Action figure, still in its packet.
  figure(c, kit) {
    const { p } = c, { paper, ink, second } = surface(c), [who, plays] = storyOf(c).members[0], tray = hexOnly([p.bg2, p.b, p.a, p.c], p.bg), flash = hexOnly([p.a, p.b, p.c, p.l], tray), song = (c.b.songs || [])[0] || c.b.album;
    const bubble = (x, y, w, h, inside, r) => rect(x + 7, y + 9, w, h, "#000", `rx="${r}" opacity=".32"`) + rect(x, y, w, h, tray, `rx="${r}" stroke="${p.k}" stroke-width="3"`) + inside + rect(x + 2, y + 2, w - 4, h - 4, "#fff", `rx="${r - 2}" opacity=".13"`) + rect(x + 7, y + 7, w - 14, h - 14, "none", `rx="${r - 6}" stroke="#fff" stroke-width="3" opacity=".55"`) +
      path(`M${x + w * 0.16} ${y + 14}H${x + w * 0.34}L${x + 14} ${y + h * 0.52}V${y + h * 0.27}z`, "#fff", 'opacity=".42"') + path(`M${x + w * 0.44} ${y + 14}H${x + w * 0.5}L${x + 14} ${y + h * 0.75}V${y + h * 0.64}z`, "#fff", 'opacity=".32"') + path(`M${x + r} ${y + h - 11}H${x + w - r}`, "none", 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"');
    const toy = (icon, name, x, y, s, turn) => at(x, y, s, `<g transform="translate(20 16)" opacity=".28">${drawArt(icon, p, 10, "#000001")}</g>` + solid(c, name, drawArt(icon, p, 7, shade(tray, 0.45)), drawArt(icon, p, 5), 9, 1.3, 1.1), turn);
    return rect(0, 0, 400, 600, shade(p.foot, 0.8)) + times(8, i => times(6, j => circle(33 + j * 67, 40 + i * 74, 4, "#000", 'opacity=".35"'))) + rect(30, 20, 352, 572, "#000", 'rx="16" opacity=".4"') + clipped(c, "card", rect(24, 12, 352, 572, "#fff", 'rx="16"'), kit.bg(c) + rect(24, 446, 352, 140, paper)) +
      path("M160 34H240a9 9 0 0 1 0 18H215a16 16 0 0 1-30 0H160a9 9 0 0 1 0-18z", shade(p.foot, 0.8), `stroke="${p.k}" stroke-width="2"`) + nameIn(kit, c, { x: 40, y: 62, w: 320, h: 104 }) +
      bubble(42, 176, 214, 262, toy(c.icon, "main", 146, 304, 0.94, between(c, -4, 4)), 28) + bubble(270, 176, 92, 100, toy(c.extra, "one", 313, 224, 0.33, -12), 20) + bubble(270, 338, 92, 100, toy(c.plain, "two", 313, 386, 0.33, 10), 20) +
      at(314, 307, 1, path(star(18, 48, 40), flash, `stroke="${p.k}" stroke-width="2"`) + words(c, "Spare parts", { x: -34, y: -20, w: 68, h: 40, max: 17 }, readable(flash, p.k), { weight: 800 }), 8) +
      rect(52, 402, 194, 29, p.foot, 'rx="4"') + words(c, `${shortName(who)}, with ${plays}`, { x: 58, y: 403, w: 182, h: 27, max: 14 }, p.on, { weight: 700 }) +
      albumLine(c, { x: 38, y: 450, w: 324, h: 32, max: 25, maxLines: 1 }, second) + words(c, c.b.date, { x: 38, y: 481, w: 324, h: 28, max: 21, maxLines: 1 }, ink, { weight: 800 }) + words(c, c.b.venue, { x: 38, y: 508, w: 324, h: 24, max: 17, maxLines: 1 }, ink, { weight: 600 }) +
      words(c, `Press tummy for “${song}”`, { x: 38, y: 531, w: 324, h: 20, max: 14, maxLines: 1 }, second, { weight: 700 }) + words(c, `${c.b.support} sold separately. ${c.b.smallPrint}`, { x: 38, y: 550, w: 324, h: 28, max: 12.5 }, ink);
  },

  /* ---------- One genre each ---------- */

  // Doom: a woodcut, all lines and dread.
  woodcut(c, kit) {
    const { p } = c, paper = luminance(p.l) > 0.4 ? p.l : "#e9e2cf", ink = "#14110f", red = "#9c1f1a", w = { a: paper, b: "#b9ae97", c: "#8d8271", l: paper, k: ink };
    const lines = times(44, i => { const y = 180 + i * 5.6, wave = Math.sin(i / 5) * 3; return path(`M34 ${n1(y + wave)}Q${n1(between(c, 90, 310))} ${n1(y - 7)} 366 ${n1(y - wave)}`, "none", `stroke="${ink}" stroke-width="${n1(0.8 + i / 17)}"`); });
    const moon = 96 + c.style * 208, bat = (x, y, s) => at(x, y, s, path("M0 6C-8-6-16-8-30-8C-26 0-28 6-30 12C-20 6-12 8-8 16L0 10L8 16C12 8 20 6 30 12C28 6 26 0 30-8C16-8 8-6 0 6z", ink));
    const thorn = (x, y, dx, dy, n) => times(n, i => path(`M${n1(x + dx * i)} ${n1(y + dy * i)}l${dy ? "-6 -5" : "-5 -6"}M${n1(x + dx * i)} ${n1(y + dy * i)}l${dy ? "6 -5" : "-5 6"}`, "none", `stroke="${ink}" stroke-width="2.5" stroke-linecap="round"`));
    return rect(0, 0, 400, 600, paper) + rect(14, 14, 372, 572, "none", `stroke="${ink}" stroke-width="5"`) + rect(26, 26, 348, 548, "none", `stroke="${ink}" stroke-width="1.5"`) + thorn(20, 40, 0, 27, 20) + thorn(380, 40, 0, 27, 20) +
      clipped(c, "cut", rect(32, 176, 336, 252, "#fff"), rect(32, 176, 336, 252, paper) + lines + circle(moon, 236, 54, paper, `stroke="${ink}" stroke-width="4"`) + circle(moon + 14, 228, 40, red, 'opacity=".9"') + bat(80, 212, 0.9) + bat(312, 200, 0.7) + bat(250, 226, 0.5) + path(jagged(c, 410, 46, 16), ink) + at(200, 318, 1.12, drawArt(c.icon, p, 15, paper) + drawArt(c.icon, w, 6))) +
      rect(32, 176, 336, 252, "none", `stroke="${ink}" stroke-width="4"`) + block(c.b.name, { font: `'Pirata One', ${kit.body}`, x: 40, y: 34, w: 320, h: 136, fill: ink, lead: 0.98 }) + block(c.b.album, { font: `'Pirata One', ${kit.body}`, x: 40, y: 432, w: 320, h: 44, max: 32, fill: red }) +
      words(c, c.b.date, { x: 40, y: 476, w: 320, h: 28, max: 20, maxLines: 1 }, ink, { weight: 800 }) + words(c, c.b.venue, { x: 40, y: 503, w: 320, h: 24, max: 17, maxLines: 1 }, ink, { weight: 600 }) + words(c, `Support: ${c.b.support}`, { x: 40, y: 527, w: 320, h: 20, max: 14, maxLines: 1 }, ink) + words(c, c.b.smallPrint, { x: 40, y: 546, w: 320, h: 20, max: 13, maxLines: 1 }, ink);
  },

  // Punk: a photocopied zine, put together with scissors.
  zine(c, kit) {
    const { p } = c, spot = hexOnly([p.a, p.b, p.bg2, "#ff3b30"].filter(x => new Set(x.slice(1).match(/../g) || []).size > 1).concat("#ffe600"), "#f1f1ee"), grey = { a: "#cfcfcb", b: "#8d8d8a", c: "#5a5a58", l: "#ffffff", k: "#111111" };
    const strip = (x, y, w, h, text, turn, more = {}) => at(x + w / 2, y + h / 2, 1, path(roughRect(c, -w / 2 + 3, -h / 2 + 4, w, h, 4), "#000", 'opacity=".4"') + path(roughRect(c, -w / 2, -h / 2, w, h, 4), more.dark ? "#111" : "#fff", 'stroke="#111" stroke-width="1"') + words(c, text, { x: -w / 2 + 9, y: -h / 2 + 3, w: w - 18, h: h - 6, max: more.max || 18, maxLines: more.lines || 2 }, more.dark ? "#fff" : "#111", { weight: more.weight || 400 }), turn);
    const dots = times(17, i => times(20, j => circle(j * 21 + (i % 2 ? 10 : 0), 176 + i * 15, 1.6 + 4.6 * Math.abs(Math.sin(i / 5 + c.style * 3)), "#111")));
    return rect(0, 0, 400, 600, "#f1f1ee") + path(roughRect(c, -10, 168, 420, 270, 18, 14), spot) + `<g opacity=".28">${dots}</g>` + at(c.style < 0.5 ? 170 : 230, 304, 1.42, drawArt(c.icon, p, 20, "#fff") + drawArt(c.icon, grey, 6), between(c, -12, 12)) + speckle(c, 150, "#111", 2.4) +
      rect(0, 0, 400, 26, "#111") + words(c, `Issue ${1 + c.b.seed % 12} (last one). 10p or swap`, { x: 14, y: 1, w: 372, h: 24, max: 16, maxLines: 1 }, "#fff") + nameIn(kit, { ...c, p: { ...p, bg: "#f1f1ee", ink: "#111111" } }, { x: 18, y: 32, w: 364, h: 132 }) +
      at(200, 430, 1, path(roughRect(c, -178, -24, 356, 48, 5), "#111") + block(c.b.album, { font: "'Permanent Marker', cursive", x: -168, y: -22, w: 336, h: 44, max: 32, maxLines: 1, fill: "#fff" }), between(c, -4, 4)) +
      strip(22, 462, 232, 40, c.b.date, between(c, -4, 0), { max: 21, weight: 700 }) + strip(150, 502, 234, 38, c.b.venue, between(c, 0, 4), { max: 19 }) + strip(18, 538, 206, 34, `with ${c.b.support}`, between(c, -3, 3), { max: 16, dark: true }) + strip(222, 548, 166, 38, c.b.smallPrint, between(c, -3, 3), { max: 14 }) +
      [170, 430].map(y => path(`M6 ${y}v26`, "none", 'stroke="#9a9a9a" stroke-width="4" stroke-linecap="round"')).join("");
  },

  // Jazz: a sleeve cut out of coloured paper.
  cutpaper(c, kit) {
    const { p } = c, ground = p.bg, cols = [p.a, p.b, p.c, p.bg2, p.l].filter(x => x !== ground), left = c.style < 0.5, ink = readable(ground, p.ink, p.k, p.l), font = `'${c.font}', ${kit.body}`;
    const cut = (cx, cy, w, h, col) => { const j = () => between(c, 0.82, 1.18); return path(`M${n1(cx - w * j())} ${n1(cy - h * j())}L${n1(cx + w * j())} ${n1(cy - h * j())}L${n1(cx + w * j())} ${n1(cy + h * j())}L${n1(cx - w * j())} ${n1(cy + h * j())}z`, "#000", 'opacity=".22" transform="translate(3 4)"').replace(/^(<path d=")([^"]+)(.*)$/, (m, a, d, z) => m + `<path d="${d}" fill="${col}"/>`); };
    const leaf = (x, y, s, turn, col) => at(x, y, s, path("M0 60C-8 30-46 34-44 14C-20 20-14 12-12 4C-30 2-40-10-34-24C-16-20-8-18-6-26C-16-36-14-54 0-64C14-54 16-36 6-26C8-18 16-20 34-24C40-10 30 2 12 4C14 12 20 20 44 14C46 34 8 30 0 60z", col), turn);
    return rect(0, 0, 400, 600, ground) + cut(left ? 268 : 132, 160, 118, 134, cols[0]) + cut(left ? 120 : 280, 316, 104, 92, cols[1 % cols.length]) + cut(left ? 330 : 70, 366, 54, 62, cols[2 % cols.length]) + leaf(left ? 62 : 338, 200, 1.05, between(c, -30, 30), cols[3 % cols.length]) + leaf(left ? 352 : 48, 88, 0.72, between(c, -40, 40), cols[1 % cols.length]) +
      at(left ? 236 : 164, 268, 1.42, `<g transform="translate(6 8)" opacity=".25">${drawArt(c.icon, p, 6, "#000")}</g>` + drawArt(c.icon, p, 7, p.l) + drawArt(c.icon, p, 0), between(c, -10, 10)) +
      rect(0, 414, 400, 186, p.foot) + title({ ...c, p: { ...p, ink: readable(p.foot, p.album, p.on) } }, { x: 20, y: 420, w: 360, h: 82, anchor: left ? "start" : "end" }) + albumLine(c, { x: 20, y: 508, w: 212, h: 38, max: 21, anchor: "start" }, p.on) +
      words(c, c.b.smallPrint, { x: 20, y: 548, w: 212, h: 36, max: 13, anchor: "start" }, p.on) + words(c, c.b.date, { x: 246, y: 508, w: 134, h: 34, max: 16, anchor: "end" }, p.album, { weight: 700 }) + words(c, c.b.venue, { x: 246, y: 541, w: 134, h: 30, max: 13, anchor: "end" }, p.on, { weight: 600 }) + words(c, `with ${c.b.support}`, { x: 246, y: 571, w: 134, h: 20, max: 12, maxLines: 1, anchor: "end" }, p.on) +
      rect(14, 14, 74, 24, p.foot) + words(c, "Stereo-ish", { x: 16, y: 15, w: 70, h: 22, max: 14 }, p.on, { weight: 700 });
  },

  // Boy band: the cover of a teen magazine.
  magazine(c, kit) {
    const { p } = c, s = storyOf(c), mast = pick(["Swoon!", "Fringe", "Crush Hour", "Sigh", "Poster Pull-Out", "Dreamy"], c.r), who = s.members.map(m => shortName(m[0])), left = 14, bright = hexOnly([p.b, p.a, p.c], p.bg);
    const secrets = ["I iron my socks", "Mum still drives us", "My other car's a scooter", "I'm allergic to encores", "I've never met the drummer", "I miss my hamster", "It's not my real fringe", "I can't wink"].sort(() => c.r() - 0.5);
    const line = (x, y, w, big, small, anchor, col) => { const bar = readable(col, p.k, "#ffffff"); return rect(x, y, w, 62, col, 'rx="5"') + words(c, big, { x: x + 7, y: y + 4, w: w - 14, h: 38, max: 18, maxLines: 3, anchor }, bar, { weight: 700 }) + words(c, small, { x: x + 7, y: y + 41, w: w - 14, h: 18, max: 13, maxLines: 1, anchor }, bar); };
    const other = hexOnly([p.a, p.c, p.b].filter(x => x !== bright), p.bg);
    return kit.bg(c) + at(206, 296, 1.62, kit.hero(c, c.icon), between(c, -6, 6)) + stretched(mast.toUpperCase(), "Lilita One", 16, 26, 368, 82, "#ffffff").replace("<text ", `<text ${outlined(p.k, 9)} `) + stretched(mast.toUpperCase(), "Lilita One", 16, 26, 368, 82, bright) +
      rect(0, 0, 400, 20, p.k) + words(c, `${c.b.date}. £1.${10 + c.b.seed % 89}. Free sticker (used)`, { x: 10, y: 1, w: 380, h: 18, max: 13, maxLines: 1 }, "#fff", { weight: 600 }) +
      line(left, 124, 128, `“${secrets[0]}”`, who[0], "start", "#ffffff") + line(258, 138, 128, `“${secrets[1]}”`, who[1 % who.length], "end", other) + line(left, 322, 120, `Win a date with ${c.b.support}`, "No returns", "start", bright) +
      kit.plate(c, 20, 396, 360, 104) + nameIn(kit, c, { x: 34, y: 404, w: 332, h: 88 }) + rect(0, 510, 400, 90, p.foot) + albumLine(c, { x: 16, y: 513, w: 270, h: 30, max: 24, maxLines: 1, anchor: "start" }, p.album) + words(c, `Live: ${c.b.venue}`, { x: 16, y: 543, w: 270, h: 26, max: 18, maxLines: 1, anchor: "start" }, p.on, { weight: 700 }) + words(c, c.b.smallPrint, { x: 16, y: 569, w: 270, h: 22, max: 14, maxLines: 1, anchor: "start" }, p.on) +
      rect(300, 520, 86, 66, "#fff") + path(times(19, i => `M${n1(307 + i * 3.9)} 526v44h${n1(1 + ((c.b.seed >> i) % 3 + 3) % 3)}v-44z`), "#111") + words(c, String(c.b.seed).slice(0, 9), { x: 304, y: 570, w: 78, h: 15, max: 11 }, "#111");
  }
};

// Which designs each genre can have. The last few belong to one genre only.
const SPECIALS = { doom: "woodcut", punk: "zine", jazz: "cutpaper", boyband: "magazine" };
const NEW_FONTS = { wanted: ["Anton"], woodcut: ["Pirata One"], magazine: ["Lilita One"] };
// Where a sticker can go without hiding the name, a face or the details: x, y. side = which half the design leaves free.
const NEW_SPOTS = {
  stamp: side => [side ? 322 : 78, 536], spine: side => [side ? 249 : 151, 577], mob: () => [324, 538], label: () => [200, 540], closeup: () => [330, 62], billing: () => [322, 66],
  tourshirt: () => [338, 300], wanted: () => [334, 128], zine: () => [334, 200], cutpaper: () => [322, 34], misprint: () => [322, 416],
  hero: () => [334, 410], scene: () => [334, 410], pattern: () => [334, 408], giant: () => [334, 412], portrait: () => [330, 40], low: () => [334, 262], tee: () => [338, 300],
  ticket: () => [310, 262], sleeve: () => [310, 262], paperback: () => [324, 212], missing: () => [310, 262], pass: () => [318, 364], cassette: () => [310, 262]
};
ALL_LAYOUTS.push("stamp", "spine", "mob", "label", "closeup", "billing", "tourshirt", "chips", "bingo", "newsletter", "bus", "seeds", "wanted", "cereal", "letters", "figure", ...Object.values(SPECIALS));
const COMMON_LAYOUTS = ALL_LAYOUTS.filter(l => !Object.values(SPECIALS).includes(l));
const layoutsFor = (genre, art = 9) => [...COMMON_LAYOUTS, ...(art >= 9 ? SCENE_LAYOUTS : []), ...(SPECIALS[genre] ? [SPECIALS[genre]] : [])];
