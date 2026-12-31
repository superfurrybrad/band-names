"use strict";
/* Posters made from photographs, or drawn to look like them. The photos folder holds the pictures
   (photos/CREDITS.md says where they came from). photos/metal has a polished steel version of every
   illustration in art.js. Lettering is plainer here, so the picture does the work. */

// Name lettering, small print.
const REAL_TYPE = { doom: ["Texturina", "Texturina"], folk: ["Vollkorn", "Vollkorn"], synth: ["Oxanium", "Oxanium"], punk: ["Anton", "Special Elite"], psych: ["Abril Fatface", "Jost"], jazz: ["Jost", "Jost"], boyband: ["Jost", "Jost"], euro: ["Exo 2", "Exo 2"] };
const PHOTO_SUBJECTS = ["cat", "raccoon", "coffee", "rocket", "stars"];
const photoOf = b => PHOTO_SUBJECTS[(b.seed ^ (b.seed >>> 7)) % PHOTO_SUBJECTS.length] || "cat";
const seenAs = { cat: "cat", hamster: "raccoon", fox: "raccoon", teapot: "coffee", mug: "coffee", star: "stars" };
// Framed prints also show the pictures in photos/scenes, for bands made since art 9.
const gallerySubject = (b, plan) => (b.art >= 9 && !seenAs[plan.plain] ? `scenes/${viewOf(b)}` : subjectOf(b, plan));
const subjectOf = (b, plan) => seenAs[plan.plain] || photoOf(b);

// Which pictures each design needs. They load like fonts, so posters wait for them.
const REAL_PICTURES = {
  photo: (b, plan) => [`photo:${subjectOf(b, plan)}`], gallery: (b, plan) => [`photo:${subjectOf(b, plan)}`], metal: (b, plan) => [`photo:metal/${plan.plain}`],
  neon: () => ["photo:brick"], hills: () => [], gig: (b, plan) => [`photo:metal/${plan.plain}`]
};
const realNeeds = (b, plan) => REAL_PICTURES[plan.layout] ? [...REAL_TYPE[b.genre], "photo:grain", ...REAL_PICTURES[plan.layout](b, plan)] : [];

const picture = (name, x, y, w, h, more = "") => PHOTOS[name] ? `<image href="${PHOTOS[name]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${more}/>` : "";
const blend = mode => `style="mix-blend-mode:${mode}"`;
const grain = (c, strength = 0.5) => PHOTOS.grain ? `<defs><pattern id="${c.id}grain" width="150" height="150" patternUnits="userSpaceOnUse">${picture("grain", 0, 0, 150, 150)}</pattern></defs>` + rect(0, 0, 400, 600, `url(#${c.id}grain)`, `opacity="${strength}" ${blend("overlay")}`) : "";
// Darkens from one edge to the other: stops are [offset, strength].
const fade = (c, name, colour, stops, x = 0, y = 0, w = 400, h = 600, across = "x2=\"0\" y2=\"1\"") => `<defs><linearGradient id="${c.id}${name}" ${across}>${stops.map(([at0, a]) => `<stop offset="${at0}" stop-color="${colour}" stop-opacity="${a}"/>`).join("")}</linearGradient></defs>` + rect(x, y, w, h, `url(#${c.id}${name})`);
const glow = (c, name, x, y, r, colour, strength = 1, squash = 1) => `<defs><radialGradient id="${c.id}${name}"><stop stop-color="${colour}" stop-opacity="${strength}"/><stop offset=".35" stop-color="${colour}" stop-opacity="${n1(strength * 45) / 100}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${r}" ry="${n1(r * squash)}" fill="url(#${c.id}${name})"/>`;

const bigName = (c, box, fill, more = {}) => block(c.b.name, { font: `'${REAL_TYPE[c.b.genre][0]}', ${KITS[c.b.genre].body}`, weight: ["punk", "psych"].includes(c.b.genre) ? 400 : 700, lead: 1.04, max: 96, ...box, fill, ...more });
const print = (c, text, box, fill, more = {}) => block(text, { font: `'${REAL_TYPE[c.b.genre][1]}', ${KITS[c.b.genre].body}`, max: 17, maxLines: 1, lead: 1.15, ...box, fill, ...more });
// Date, venue, support and small print as one quiet block. Takes 92 of height.
const quietDetails = (c, x, y, w, fill, anchor = "start") => print(c, c.b.date, { x, y, w, h: 28, max: 21, anchor }, fill, { weight: 700 }) + print(c, c.b.venue, { x, y: y + 27, w, h: 24, max: 18, anchor }, fill) + print(c, `Support: ${c.b.support}`, { x, y: y + 51, w, h: 20, max: 14.5, anchor }, fill) + print(c, c.b.smallPrint, { x, y: y + 71, w, h: 19, max: 13.5, anchor }, fill);
const mixed = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// The photo as taken, in black and white, or printed in two inks.
function printed(c, name, x, y, w, h, look) {
  const dark = mixed([c.p.foot, c.p.k, c.p.bg].sort((a, b) => luminance(a) - luminance(b))[0], "#000000", 0.35), light = [c.p.a, c.p.b, c.p.bg, c.p.album, c.p.l].filter(l => luminance(l) > 0.28)[0] || "#f1e9da";
  const over = look === "taken" ? "" : rect(x, y, w, h, "#808080", blend("color")) + (look === "inks" ? rect(x, y, w, h, light, blend("multiply")) + rect(x, y, w, h, dark, blend("screen")) : "");
  return `<g style="isolation:isolate">${rect(x, y, w, h, "#1c1b1e")}${picture(name, x, y, w, h)}${over}</g>`;
}

Object.assign(NEW_DESIGNS, {
  // One photograph, all the way to the edges.
  photo(c) {
    const name = subjectOf(c.b, c), look = pick(["taken", "taken", "mono", "inks"], c.r), high = { cat: 0, raccoon: 0, coffee: 1, rocket: 0, stars: 0 }[name], left = c.style < 0.6, anchor = left ? "start" : "middle", white = "#ffffff";
    const missing = PHOTOS[name] ? "" : at(200, 300, 1.4, drawArt(c.icon, c.p, 5));
    if (name === "rocket" || name === "stars") return `<g style="isolation:isolate">${printed(c, name, 0, 0, 400, 600, look)}${missing}${fade(c, "low", "#05060a", [[0, 0], [0.62, name === "stars" ? 0.1 : 0], [0.84, 0.86], [1, 0.95]])}${name === "stars" ? glow(c, "mid", 200, 200, 230, "#05060a", 0.75, 0.6) : ""}${grain(c)}</g>` +
      bigName(c, name === "stars" ? { x: 28, y: 100, w: 344, h: 200 } : { x: 26, y: 22, w: 348, h: 138 }, white) + print(c, c.b.album, { x: 28, y: name === "stars" ? 304 : 160, w: 344, h: 34, max: 22 }, white) + quietDetails(c, 28, 492, 344, white, "middle");
    return `<g style="isolation:isolate">${printed(c, name, 0, 0, 400, 600, look)}${missing}${fade(c, "low", "#070608", high ? [[0, 0.1], [0.42, 0], [0.62, 0.72], [1, 0.95]] : [[0, 0.1], [0.4, 0], [0.64, 0.7], [1, 0.95]])}${grain(c)}</g>` +
      bigName(c, { x: 26, y: 340, w: 348, h: 112, anchor }, white) + print(c, c.b.album, { x: 26, y: 454, w: 348, h: 32, max: 22, anchor }, white) + quietDetails(c, 26, 496, 348, white, anchor);
  },

  // A print in a white border, as sold in museum shops.
  gallery(c) {
    const name = gallerySubject(c.b, c), look = pick(name.startsWith("scenes/") ? ["taken", "taken", "taken", "inks"] : ["mono", "inks", "mono", "taken"], c.r), paper = pick(["#f4f2ec", "#ffffff", "#ece7dc"], c.r), ink = "#1a1a1c", tall = c.style < 0.5, h = tall ? 372 : 300;
    const spot = [c.p.b, c.p.a, c.p.foot, c.p.bg].find(x => contrast(x, paper) >= 4.5) || ink;
    return rect(0, 0, 400, 600, paper) + (tall ? "" : bigName(c, { x: 30, y: 24, w: 340, h: 92, anchor: "start" }, ink)) + `<g style="isolation:isolate">${clipped(c, "print", rect(30, tall ? 30 : 128, 340, h, "#fff"), printed(c, name, 30, tall ? 30 : 128, 340, h, look) + (PHOTOS[name] ? "" : at(200, 240, 1.1, drawArt(c.icon, c.p, 5))) + grain(c, 0.45))}</g>` +
      (tall ? bigName(c, { x: 30, y: 414, w: 340, h: 62, max: 60, anchor: "start" }, ink) + print(c, c.b.album, { x: 30, y: 476, w: 340, h: 26, max: 18, anchor: "start" }, spot) : print(c, c.b.album, { x: 30, y: 438, w: 340, h: 34, max: 23, anchor: "start" }, spot)) + (tall ? `<g transform="translate(0 503) scale(1 .9)">` : `<g transform="translate(0 482)">`) + quietDetails(c, 30, 0, 340, ink) + "</g>";
  },

  // The band's picture in polished steel, in a photographer's studio.
  metal(c) {
    const { p } = c, wall = [p.bg, p.a, p.b, p.bg2, p.c].filter(x => luminance(x) > 0.04 && luminance(x) < 0.6)[c.style < 0.5 ? 0 : 1] || p.bg, lit = mixed(wall, "#ffffff", 0.34), dim = mixed(wall, "#000000", 0.62), name = `metal/${c.plain}`, size = 312, y = 184;
    const low = BOX[c.plain], tall = low ? (low[3] - low[1]) / Math.max(low[2] - low[0], low[3] - low[1]) : 1, foot = y + size / 2 + size * 0.45 * tall, white = readable(mixed(wall, "#000000", 0.35), "#ffffff");
    return rect(0, 0, 400, 600, dim) + glow(c, "lit", 200, 265, 390, lit, 1, 1.05) + fade(c, "floor", "#000000", [[0, 0], [0.12, 0.3], [1, 0.72]], 0, 452, 400, 148) +
      (PHOTOS[name] ? `<g transform="translate(0 ${n1(2 * foot - 4)}) scale(1 -1)" opacity=".2">${picture(name, 44, y, size, size)}</g>` + fade(c, "sink", mixed(dim, "#000000", 0.4), [[0, 0], [0.3, 0.75], [1, 1]], 0, foot, 400, 600 - foot) : "") +
      glow(c, "under", 200, foot, 150, "#000000", 0.8, 0.13) + (picture(name, 44, y, size, size) || at(200, 350, 1.5, drawArt(c.icon, p, 4))) + fade(c, "top", "#000000", [[0, 0.55], [0.36, 0]]) +
      bigName(c, { x: 24, y: 22, w: 352, h: 138 }, white) + print(c, c.b.album, { x: 24, y: 160, w: 352, h: 30, max: 21 }, white) + quietDetails(c, 24, 500, 352, "#ffffff", "middle");
  },

  // A neon sign on a real brick wall.
  neon(c) {
    const lamps = { doom: ["#ff3b2e", "#ff8a3c"], folk: ["#ffb23e", "#ff6a4d"], synth: ["#ff3fb4", "#3fe0ff"], punk: ["#ff3a3a", "#e9ff4a"], psych: ["#b06bff", "#ff8a2a"], jazz: ["#4aa8ff", "#ffc04a"], boyband: ["#ff6fae", "#7ce8ff"], euro: ["#38ffb0", "#ff4fd8"] }[c.b.genre], [one, two] = c.style < 0.5 ? lamps : [...lamps].reverse();
    const script = ["Mr Dafoe", "Pacifico"].includes(c.font), box = { font: `'${c.font}'`, x: script ? 56 : 34, y: 262, w: script ? 288 : 332, h: 134, lead: script ? 1.12 : 1.2, max: 104 }, lines = fill => block(c.b.name, { ...box, fill: "none", attrs: fill });
    const tube = (colour, draw) => `<g filter="url(#${c.id}blur)" opacity=".85">${draw(`stroke="${colour}" stroke-width="9" stroke-linejoin="round"`)}</g>` + `<g transform="translate(5 7)" opacity=".5">${draw('stroke="#000" stroke-width="4" stroke-linejoin="round"')}</g>` + draw(`stroke="${colour}" stroke-width="4.4" stroke-linejoin="round"`) + draw(`stroke="${mixed(colour, "#ffffff", 0.82)}" stroke-width="1.7" stroke-linejoin="round"`);
    const sign = look => { const wide = +look.match(/width="([\d.]+)"/)[1], colour = look.match(/stroke="([^"]+)"/)[1]; return at(200, 150, 1.02, drawArt(c.plain, c.p, wide, colour).replace(/fill="#[0-9a-fA-F]+"/g, 'fill="none"')); };
    return `<defs><filter id="${c.id}blur" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="9"/></filter></defs><g style="isolation:isolate">` + rect(0, 0, 400, 600, "#5b4038") + picture("brick", 0, 0, 600, 600, blend("multiply")) + rect(0, 0, 400, 600, "#0b0a12", 'opacity=".66"') +
      `<g ${blend("screen")}>${glow(c, "wash1", 200, 150, 260, one, 0.62)}${glow(c, "wash2", 200, 330, 300, two, 0.62, 0.62)}</g>` + `<g ${blend("multiply")}>${picture("brick", 0, 0, 600, 600, 'opacity=".6"')}</g>` + tube(one, sign) + tube(two, lines) +
      fade(c, "low", "#050408", [[0, 0.35], [0.2, 0], [0.62, 0], [0.76, 0.6], [1, 0.95]]) + grain(c, 0.4) + "</g>" +
      print(c, c.b.album, { x: 26, y: 436, w: 348, h: 36, max: 26 }, mixed(two, "#ffffff", 0.45), { weight: ["punk"].includes(c.b.genre) ? 400 : 600 }) + quietDetails(c, 26, 484, 348, "#ffffff", "middle");
  },

  // Misty hills at one end of the day, with something very small in the distance.
  hills(c) {
    const [top, low, near, sun] = pick([["#1d2b45", "#e8a07a", "#0a0f1a", "#ffe2b0"], ["#39485a", "#cdd5d6", "#10181c", "#f7f7ef"], ["#2a1020", "#d9573a", "#0d0508", "#ffc27a"], ["#0b1526", "#5f86a3", "#04080f", "#eef4f5"], ["#4a5f5a", "#e6dcb4", "#0f1a15", "#fff6d2"]], c.r), sx = between(c, 90, 310), sy = between(c, 250, 330);
    const ridge = (y, rough, bumps) => { // hills made of waves of different lengths, so no two are alike
      const waves = Array.from({ length: 5 }, (_, i) => [bumps * (1.9 ** i) / 400, rough / (1.75 ** i), c.r() * 7]);
      return x => y + waves.reduce((sum, [f, a, p]) => sum + a * Math.sin(x * f * 6.283 + p), 0) - Math.abs(Math.sin(x * waves[2][0] * 9 + 1)) * rough * 0.12;
    };
    const outline = line => "M-4 600" + times(136, i => `L${i * 3 - 2} ${n1(line(i * 3 - 2))}`) + "L406 600z", layers = 6;
    const range = times(layers, i => { const t = i / (layers - 1), line = ridge(330 + i * 26, 30 - i * 3, 0.9 + i * 0.35); return path(outline(line), mixed(mixed(low, top, 0.25), near, 0.12 + t * 0.66)) + fade(c, `mist${i}`, low, [[0, 0], [1, 0.5 - t * 0.32]], 0, 320 + i * 26, 400, 80); });
    const front = ridge(486, 12, 1.1), tree = (x, h) => { const y = front(x) + 5, w = h * 0.21; return path(`M${n1(x)} ${n1(y - h)}` + times(9, i => { const t = (i + 1) / 9; return `L${n1(x + w * t * (0.75 + c.r() * 0.5))} ${n1(y - h + h * 0.94 * t)}L${n1(x + w * t * 0.42)} ${n1(y - h + h * 0.94 * t - 2)}`; }) + `L${n1(x)} ${n1(y + 2)}` + Array.from({ length: 9 }, (_, i) => { const t = (9 - i) / 9; return `L${n1(x - w * t * 0.42)} ${n1(y - h + h * 0.94 * t - 2)}L${n1(x - w * t * (0.75 + c.r() * 0.5))} ${n1(y - h + h * 0.94 * t)}`; }).join("") + "z", near); };
    const side = sx < 200, lone = side ? 292 : 108, woods = times(17, i => { const x = side ? i * 13 - 8 : 408 - i * 13; return tree(x + between(c, -5, 5), between(c, 34, 92) * (1 - i / 26)); }), base = (BOX[c.plain] || [0, 0, 0, 100])[3];
    return `<g style="isolation:isolate">` + fade(c, "sky", top, [[0, 1], [1, 1]]) + fade(c, "dawn", low, [[0, 0], [0.55, 1], [1, 1]]) + glow(c, "halo", sx, sy, 250, sun, 0.85) + circle(n1(sx), n1(sy), 21, sun) + range + path(outline(front), near) + woods + at(lone, front(lone) + 3 - base * 0.26, 0.26, drawArt(c.plain, c.p, 3, near)) + fade(c, "ground", near, [[0, 0], [0.3, 1]], 0, 482, 400, 118) + fade(c, "head", mixed(top, "#000000", 0.25), [[0, 0.7], [0.3, 0.55], [0.5, 0]]) + grain(c, 0.42) + "</g>" +
      bigName(c, { x: 28, y: 24, w: 344, h: 146 }, "#ffffff", { weight: c.b.genre === "punk" || c.b.genre === "psych" ? 400 : 500 }) + print(c, c.b.album, { x: 28, y: 172, w: 344, h: 30, max: 21 }, "#ffffff", { weight: c.b.genre === "punk" ? 400 : 600 }) + quietDetails(c, 28, 504, 344, "#ffffff", "middle");
  },

  // From the back of the crowd.
  gig(c) {
    const light = { doom: ["#c5402c", "#ffb27a"], folk: ["#ffb35a", "#ffe0a8"], synth: ["#c03bff", "#48d6ff"], punk: ["#f4f4f4", "#ff4a3a"], psych: ["#ff7a2a", "#c04aff"], jazz: ["#3f7dff", "#ffc56a"], boyband: ["#ff6fb5", "#8fd4ff"], euro: ["#35e0ff", "#ff3fc0"] }[c.b.genre], n = 5, y0 = 172;
    const beams = times(n, i => { const x = 40 + i * 80, lean = between(c, -120, 120), w = between(c, 34, 70), col = light[i % 2]; return `<defs><linearGradient id="${c.id}beam${i}" x2="0" y2="1"><stop stop-color="${mixed(col, "#ffffff", 0.45)}" stop-opacity=".8"/><stop offset=".35" stop-color="${col}" stop-opacity=".34"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>` + path(`M${x - 4} ${y0}L${n1(x + lean - w)} 540H${n1(x + lean + w)}L${x + 4} ${y0}z`, `url(#${c.id}beam${i})`); });
    const lamps = times(n, i => glow(c, `lamp${i}`, 40 + i * 80, y0, 44, mixed(light[i % 2], "#ffffff", 0.6), 1) + circle(40 + i * 80, y0, 5.5, "#ffffff"));
    const person = (x, y, s, up) => { // from behind: head, neck, shoulders, and sometimes an arm in the air
      const tilt = between(c, -7, 7), hair = c.r(), arm = d => `M${d * 21} 44Q${d * between(c, 30, 40)} ${n1(between(c, 4, 18))} ${n1(d * between(c, 20, 34))} ${n1(between(c, -44, -26))}`;
      const fist = d => { const a = arm(d), [, hx, hy] = a.match(/ (-?[\d.]+) (-?[\d.]+)$/); return path(a, "none", 'stroke="#000" stroke-width="10" stroke-linecap="round"').replaceAll("#000", "currentColor") + `<ellipse cx="${hx}" cy="${n1(+hy - 5)}" rx="6.6" ry="8.6" fill="currentColor"/>`; };
      return at(x, y, s, `<ellipse rx="13.5" ry="17.5" fill="currentColor"/>` + (hair < 0.3 ? path("M-15-6C-19 14-17 26-13 32H13C17 26 19 14 15-6C12-22-12-22-15-6z", "currentColor") : hair < 0.42 ? `<circle cy="-19" r="7" fill="currentColor"/>` : hair < 0.52 ? path("M-15-5C-15-24 15-24 15-5L25-2L15 1z", "currentColor") : "") + path("M-6 12V24C-12 30-32 31-36 46L-42 130H42L36 46C32 31 12 30 6 24V12z", "currentColor") + (up > 0 ? fist(1) : "") + (up > 1 ? fist(-1) : ""), tilt);
    };
    const row = (y, s, gap, colour, soft) => `<g color="${colour}" ${soft ? `filter="url(#${c.id}soft)"` : ""}>${times(Math.ceil(400 / gap) + 2, i => { const chance = c.r(); return person(i * gap - gap / 2 + between(c, -7, 7), y + between(c, -9, 9), s * between(c, 0.93, 1.07), chance < 0.12 ? 2 : chance < 0.38 ? 1 : 0); })}</g>`;
    const haze = mixed(light[0], "#0a0710", 0.72);
    return `<defs><filter id="${c.id}soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter></defs><g style="isolation:isolate">` + rect(0, 0, 400, 600, "#08060c") + `<g ${blend("screen")}>${glow(c, "haze1", 130, 330, 300, light[0], 0.55, 0.7)}${glow(c, "haze2", 290, 370, 280, light[1], 0.45, 0.6)}${beams}</g>` + rect(0, y0 - 6, 400, 3, "#000") + lamps + (picture(`metal/${c.plain}`, 120, 254, 160, 160) || at(200, 340, 0.6, drawArt(c.plain, c.p, 4, "#0a070d"))) + glow(c, "murk", 200, 345, 150, light[0], 0.5, 0.8) +
      row(424, 0.5, 25, mixed(haze, "#0a070d", 0.35), true) + row(452, 0.72, 37, mixed(haze, "#0a070d", 0.68), false) + row(496, 1.05, 56, "#060409", false) + fade(c, "low", "#060409", [[0, 0], [0.45, 1]], 0, 480, 400, 120) + grain(c, 0.6) + "</g>" +
      bigName(c, { x: 24, y: 18, w: 352, h: 112 }, "#ffffff") + print(c, c.b.album, { x: 24, y: 130, w: 352, h: 28, max: 20 }, mixed(light[1], "#ffffff", 0.35)) + quietDetails(c, 24, 505, 352, "#ffffff", "middle");
  }
});
Object.assign(NEW_SPOTS, { photo: () => [330, 40], hills: () => [324, 232], metal: side => [side ? 326 : 74, 474] });
COMMON_LAYOUTS.push(...Object.keys(REAL_PICTURES));
ALL_LAYOUTS.push(...Object.keys(REAL_PICTURES));
