"use strict";
/*
  The posters. Each genre has a KIT: colour schemes, fonts, and its own way of drawing
  backgrounds, illustrations, frames and lettering. LAYOUTS and OBJECTS arrange those
  parts, so any genre can appear in any of them. The sheet is 400 x 600, and everything from
  y = 430 down (the "foot") holds the album title and gig details.

  Palette: bg/bg2 background, ink title, foot/on/album bottom strip and its text,
  a/b/c/l/k illustration colours (l = light, k = dark outline).
*/
const pal = (bg, bg2, ink, foot, on, album, a, b, c, l, k) => ({ bg, bg2, ink, foot, on, album, a, b, c, l, k });
const n1 = v => +v.toFixed(1);
const at = (x, y, s, svg, turn = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(turn)}) scale(${+s.toFixed(3)})">${svg}</g>`;
const between = (c, lo, hi) => lo + c.r() * (hi - lo);
const rect = (x, y, w, h, fill, more = "") => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}" ${more}/>`;
const circle = (x, y, r, fill, more = "") => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}" ${more}/>`;
const path = (d, fill = "none", more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const HEART = "M0 84C-110 10-104-72-50-72C-20-72-4-54 0-36C4-54 20-72 50-72C104-72 110 10 0 84z";

function star(points, outer, inner, turn = 0) {
  return "M" + Array.from({ length: points * 2 }, (_, i) => {
    const R = i % 2 ? inner : outer, a = (i / points) * Math.PI + turn;
    return `${n1(R * Math.sin(a))} ${n1(-R * Math.cos(a))}`;
  }).join("L") + "z";
}
function blob(cx, cy, radius, lobes, depth, phase, squash = 1) {
  return "M" + Array.from({ length: 90 }, (_, i) => {
    const t = (i / 90) * Math.PI * 2, q = radius * (1 + depth * Math.sin(lobes * t + phase));
    return `${n1(cx + q * Math.cos(t))} ${n1(cy + q * squash * Math.sin(t))}`;
  }).join("L") + "z";
}
// A line from left to right with a random jagged edge, closed off at the bottom of the sheet.
function jagged(c, y, depth, step, bottom = 600) {
  let d = `M-5 ${bottom}V${y}`;
  for (let x = 0; x < 405; x += step * between(c, 0.6, 1.4)) d += `L${n1(x)} ${n1(y - c.r() * depth)}`;
  return d + `L405 ${y}V${bottom}z`;
}
// A roughly torn or jagged rectangle.
function roughRect(c, x, y, w, h, wobble, step = 18) {
  const pts = [], j = () => (c.r() - 0.5) * wobble;
  for (let i = 0; i < w; i += step) pts.push([x + i, y + j()]);
  for (let i = 0; i < h; i += step) pts.push([x + w + j(), y + i]);
  for (let i = w; i > 0; i -= step) pts.push([x + i, y + h + j()]);
  for (let i = h; i > 0; i -= step) pts.push([x + j(), y + i]);
  return "M" + pts.map(q => `${n1(q[0])} ${n1(q[1])}`).join("L") + "z";
}
const rays = (cx, cy, n, fill, turn, width = 0.5) => times(n, i => {
  const a = (i / n) * Math.PI * 2 + turn, b = a + (Math.PI * 2 / n) * width;
  return path(`M${cx} ${cy}L${n1(cx + 800 * Math.cos(a))} ${n1(cy + 800 * Math.sin(a))}L${n1(cx + 800 * Math.cos(b))} ${n1(cy + 800 * Math.sin(b))}z`, fill);
});
const speckle = (c, n, fill, size, h = 600) => path(times(n, () => `M${n1(c.r() * 400)} ${n1(c.r() * h)}h${n1(size * (0.4 + c.r()))}v${n1(size * (0.4 + c.r()))}h-${size}z`), fill);
const title = (c, box, more = {}) => block(c.b.name, { font: c.font, fill: c.p.ink, lead: 1.02, ...box, ...more });
const outlined = (colour, width) => `stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" paint-order="stroke"`;

/* ---------- Genre kits ----------
   c = { b: band, r: seeded random, p: palette, id, font, icon, extra }
   bg(c)               background            hero(c, icon)   illustration, centred on 0,0
   title(c, box)       band name             frame(c)        portrait frame around 200,180
   plate(c, x, y, w, h) panel behind a name  foot(c)         bottom strip
   scene(c)            the genre's own set piece, drawn between y = 200 and 430 */
const KITS = {
  doom: {
    fonts: ["Pirata One", "IM Fell English"], body: FONTS.gothic,
    icons: ["skull", "goat", "candle", "snake", "bird", "wizard", "octopus", "eye"],
    palettes: [
      pal("#0c0b0e", "#4b4a55", "#e4decf", "#0c0b0e", "#d8d2c4", "#e4decf", "#a9a59b", "#6f6c75", "#4b4a55", "#e4decf", "#0c0b0e"),
      pal("#16060a", "#7a1420", "#f1dfc8", "#120508", "#e2cfb8", "#ff6f5e", "#c93a35", "#7a1420", "#e0a24a", "#f1dfc8", "#120508"),
      pal("#0a100c", "#33492f", "#d9e3bd", "#0a100c", "#c9d3b0", "#a9c65a", "#8ea650", "#4c6340", "#c9b458", "#e6ecd0", "#0a100c"),
      pal("#080d18", "#33506e", "#dcebf5", "#080d18", "#c5d6e3", "#8fc4e8", "#7ba3c2", "#3f5f80", "#b9a7d8", "#eef6fb", "#080d18"),
      pal("#d9d2c0", "#a89f8a", "#15120f", "#15120f", "#d9d2c0", "#e9e2d0", "#8a8170", "#5a5347", "#a03325", "#f3eddd", "#15120f")
    ],
    bg(c) {
      const { p, id } = c;
      const extra = pick([
        () => `<g stroke="${p.ink}" opacity=".2">${path(times(70, () => `M${n1(c.r() * 420)} ${n1(c.r() * 440)}l-5 24`))}</g>`,
        () => `<g stroke="${p.ink}" opacity=".22">${path(times(48, i => `M200 300L${n1(200 + 600 * Math.cos(i * 0.1309))} ${n1(300 + 600 * Math.sin(i * 0.1309))}`))}</g>`,
        () => `<g stroke="${p.ink}" opacity=".16">${path(times(60, i => `M0 ${i * 8}Q100 ${i * 8 + between(c, -6, 6)} 200 ${i * 8}T400 ${i * 8}`))}</g>`,
        () => speckle(c, 90, p.ink, 1.6, 420)
      ], c.r)();
      return `<defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${p.bg}"/><stop offset=".75" stop-color="${p.bg2}"/></linearGradient></defs>${rect(0, 0, 400, 600, `url(#${id}s)`)}${extra}`;
    },
    hero: (c, icon) => drawArt(icon, c.p, 14, c.p.bg) + drawArt(icon, c.p, 4),
    title(c, box) {
      const o = { ...box, font: c.font, lead: 0.98, upper: c.font !== "Pirata One" };
      const { size, lines, step } = fit(c.b.name, o);
      const mid = box.x + box.w / 2, cy = box.y + box.h / 2;
      const spikes = !["hero", "scene"].includes(c.layout) || c.font !== "Pirata One" ? "" : times(30, i => {
        const up = i % 2 === 0, half = measure(lines.at(up ? 0 : -1), o) * size / 2;
        const x = mid + (c.r() * 2 - 1) * half, y = cy + (up ? -1 : 1) * (step * lines.length / 2 - size * 0.3);
        return path(`M${n1(x - 3)} ${n1(y)}L${n1(x + (x - mid) * 0.15)} ${n1(y + (up ? -1 : 1) * (size * 0.15 + 8 + c.r() * 24))}L${n1(x + 3)} ${n1(y)}z`, c.p.ink);
      });
      return spikes + title(c, o, { attrs: outlined(c.p.bg, 5) });
    },
    frame(c, inner) {
      const arch = "M92 316V150C92 90 150 60 200 34C250 60 308 90 308 150V316z";
      return `<defs><clipPath id="${c.id}f"><path d="${arch}"/></clipPath></defs>${path(arch, c.p.bg2)}
        <g clip-path="url(#${c.id}f)"><g opacity=".5">${rays(200, 190, 20, c.p.bg, c.r())}</g></g>${at(200, 200, 0.92, inner)}
        ${path(arch, "none", `stroke="${c.p.ink}" stroke-width="7"`)}${path("M80 322V146C80 80 144 50 200 20C256 50 320 80 320 146V322z", "none", `stroke="${c.p.ink}" stroke-width="2"`)}`;
    },
    plate: (c, x, y, w, h) => path(roughRect(c, x, y, w, h, 20, 11), c.p.bg) + path(roughRect(c, x + 12, y + 12, w - 24, h - 24, 3, 24), "none", `stroke="${c.p.ink}"`),
    foot: c => path(jagged(c, 436, c.layout === "low" || c.layout === "portrait" ? 8 : 34, 22), c.p.foot),
    scene(c) {
      const x = between(c, 110, 290), { p } = c;
      const spire = (sx, w, top) => path(`M${sx - w} 480V${top + 60}L${sx} ${top}L${sx + w} ${top + 60}V480z`, p.bg) + path(`M${sx} ${top - 14}V${top + 6}M${sx - 6} ${top - 7}h12`, "none", `stroke="${p.bg}" stroke-width="3"`);
      const side = x < 200 ? 320 : 80;
      return circle(x, 310, 92, p.a) + circle(x, 310, 104, "none", `stroke="${p.a}" opacity=".5"`) + at(x, 312, 0.7, this.hero(c, c.icon)) +
        path(jagged(c, 420, 50, 30), p.bg, 'opacity=".55"') + spire(side, 18, 270) + spire(side - 34, 13, 325) + spire(side + 34, 13, 325);
    }
  },

  folk: {
    fonts: ["IM Fell English", "Caveat Brush"], body: FONTS.hand,
    icons: ["turnip", "mushroom", "hedgehog", "house", "teapot", "guitar", "bird", "jumper", "carrot", "snail"],
    palettes: [
      pal("#f6eeda", "#e6d8b4", "#3a3323", "#f6eeda", "#3a3323", "#8a3f2a", "#c98b4b", "#96527a", "#66774a", "#fffaf0", "#3a3323"),
      pal("#dfe5cf", "#bccaa2", "#24361f", "#24361f", "#eef1df", "#f0c36a", "#d98a3d", "#a84a32", "#4f7a45", "#fbf8ea", "#24361f"),
      pal("#22304a", "#33486b", "#f7e7c4", "#f7e7c4", "#22304a", "#9a3a22", "#e9a94b", "#c8573c", "#7fa07a", "#fbf1d8", "#141d30"),
      pal("#e8b48c", "#d99468", "#40201a", "#40201a", "#f9e6d2", "#f3bd62", "#f0d09a", "#9c3b2c", "#55683f", "#fff4e4", "#40201a"),
      pal("#f0cf73", "#e2b549", "#3b2a12", "#fbf3dc", "#3b2a12", "#9b3a1d", "#d9683a", "#8a3c4c", "#5a7a4a", "#fffaf0", "#3b2a12")
    ],
    leaf: (c, x, y, turn, s) => at(x, y, s, path("M0 0C8-14 26-14 36 0C26 12 8 12 0 0M0 0H28", pick([c.p.c, c.p.a, c.p.c, c.p.b], c.r), `stroke="${c.p.k}" stroke-width="1.3"`), turn),
    bg(c) {
      const { p } = c;
      const border = c.layout === "low" || c.layout === "pattern" ? "" : pick([
        () => [30, 370].map(x => path(`M${x} 426C${x - 10} 300 ${x + 10} 170 ${x} 40`, "none", `stroke="${p.k}" stroke-width="2"`) + times(13, i => this.leaf(c, x, 414 - i * 29, (i % 2 ? -35 : -145) + between(c, -15, 15), between(c, 0.4, 0.65)))).join(""),
        () => rect(12, 12, 376, 576, "none", `stroke="${p.k}" stroke-width="2.5" rx="16"`) + rect(18, 18, 364, 564, "none", `stroke="${p.k}" rx="12"`),
        () => [[24, 24, 0], [376, 24, 90]].map(([x, y, t]) => at(x, y, 1, times(5, i => this.leaf(c, 6, 6, i * 28 - 10, between(c, 0.7, 1.1))), t)).join(""),
        () => path(times(20, i => `M${i * 20} 0q10 18 20 0`), p.b, `stroke="${p.k}"`)
      ], c.r)();
      return rect(0, 0, 400, 600, p.bg) + speckle(c, 90, p.k, 1.1) + border;
    },
    hero: (c, icon) => drawArt(icon, c.p, 4.5),
    title: (c, box) => title(c, { ...box, x: box.x + 32, w: box.w - 64 }),
    frame(c, inner) {
      return circle(200, 178, 122, c.p.bg2) + at(200, 178, 0.95, inner) + times(34, i => {
        const a = (i / 34) * Math.PI * 2;
        return this.leaf(c, 200 + 124 * Math.cos(a), 178 + 124 * Math.sin(a), a * 57.3 + (i % 2 ? 50 : 120), between(c, 0.6, 0.85));
      });
    },
    plate: (c, x, y, w, h) => rect(x, y, w, h, c.p.bg, `stroke="${c.p.k}" stroke-width="3" rx="26"`) + rect(x + 8, y + 8, w - 16, h - 16, "none", `stroke="${c.p.k}" stroke-dasharray="2 5" stroke-width="2" rx="20"`),
    foot: c => c.p.foot === c.p.bg ? (c.layout === "scene" ? rect(0, 432, 400, 168, c.p.bg) : rect(20, 432, 360, 154, c.p.bg)) + path("M88 434q16-6 32 0t32 0t32 0t32 0t32 0t32 0t32 0", "none", `stroke="${c.p.k}" stroke-width="1.5"`)
      : path("M0 438Q50 424 100 434T200 432T300 436T400 430V600H0z", c.p.foot),
    scene(c) {
      const { p } = c, sun = between(c, 80, 320);
      const tree = (x, y, s) => at(x, y, s, path("M-4 0V-30H4V0z", p.k) + path("M0-110C34-70 30-24 0-24S-34-70 0-110z", p.c, `stroke="${p.k}" stroke-width="3"`));
      return circle(sun, 270, 38, p.a, `stroke="${p.k}" stroke-width="3"`) + path("M0 370Q90 290 200 350T400 320V450H0z", p.bg2, `stroke="${p.k}" stroke-width="3"`) +
        tree(50, 350, 0.7) + tree(350, 340, 0.8) + tree(84, 344, 0.5) + path("M0 420Q200 350 400 420V450H0z", p.c, `stroke="${p.k}" stroke-width="3"`) + at(200, 316, 0.85, this.hero(c, c.icon));
    }
  },

  synth: {
    fonts: ["Racing Sans One", "Mr Dafoe"], body: FONTS.wide,
    icons: ["shades", "floppy", "car", "phone", "moustache", "dolphin", "calculator", "cat"],
    palettes: [
      pal("#1a0b3b", "#8c1d8f", "#63e8ff", "#12062c", "#ffe3fb", "#ffd84a", "#ff3fa4", "#ffd84a", "#63e8ff", "#ffffff", "#12062c"),
      pal("#061a2b", "#0d6b7a", "#ffb347", "#04121f", "#d8f6f5", "#ff8a5c", "#ff7a3d", "#ffe08a", "#3ff0d0", "#ffffff", "#04121f"),
      pal("#14062a", "#c22a4a", "#ffe05c", "#12041f", "#ffe9d6", "#ff7ab8", "#ff4d5e", "#ffb03a", "#7af0ff", "#ffffff", "#12041f"),
      pal("#03130f", "#0a5a45", "#7dffb0", "#020d0a", "#d7ffe8", "#ff6ad5", "#26f08e", "#ff6ad5", "#e8ff6a", "#ffffff", "#020d0a"),
      pal("#0a0f3d", "#4a36c9", "#ff9ee2", "#080b2c", "#e6e4ff", "#7af0ff", "#7d6bff", "#ff6fc4", "#7af0ff", "#ffffff", "#080b2c")
    ],
    bg(c) {
      const { p, id } = c;
      const extra = pick([
        () => times(45, () => circle(c.r() * 400, c.r() * 420, 0.6 + c.r(), p.l)),
        () => `<g stroke="${p.a}" opacity=".3">${path(times(21, i => `M${i * 20} 0V430`) + times(22, i => `M0 ${i * 20}H400`))}</g>`,
        () => times(5, i => path(star(3, 330 - i * 36, 165 - i * 18), "none", `transform="translate(200 250)" stroke="${i % 2 ? p.c : p.a}" stroke-width="2.5" opacity="${0.55 - i * 0.07}"`)),
        () => times(12, i => rect(between(c, -80, 300), 20 + i * 34, between(c, 60, 200), between(c, 3, 9), pick([p.a, p.c, p.b], c.r), 'opacity=".4" rx="4"'))
      ], c.r)();
      return `<defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${p.bg}"/><stop offset=".8" stop-color="${p.bg2}"/></linearGradient>
        <linearGradient id="${id}u" x2="0" y2="1"><stop stop-color="${p.b}"/><stop offset="1" stop-color="${p.a}"/></linearGradient>
        <linearGradient id="${id}t" x2="0" y2="1"><stop offset=".1" stop-color="#fff"/><stop offset=".5" stop-color="${p.ink}"/><stop offset=".55" stop-color="${p.a}"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
        ${rect(0, 0, 400, 600, `url(#${id}s)`)}${extra}`;
    },
    // Neon tubes: a dark shape with glowing outlines.
    hero(c, icon) {
      const { p } = c, tube = { a: p.foot, b: p.foot, c: p.foot, l: p.foot, k: c.neon };
      return `<g opacity=".25">${drawArt(icon, p, 24, c.neon)}</g><g opacity=".4">${drawArt(icon, p, 13, c.neon)}</g>${drawArt(icon, tube, 5.5)}${drawArt(icon, { a: "none", b: "none", c: "none", l: "none", k: "#fff" }, 1.6)}`;
    },
    title(c, box) {
      if (c.font === "Mr Dafoe") {
        const o = { ...box, x: box.x + 24, w: box.w - 56, max: 118, lead: 0.92 };
        const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
        return `<g transform="rotate(-6 ${cx} ${cy})">${title(c, o, { fill: c.p.a, attrs: `transform="translate(4 4)" ${outlined(c.p.bg, 9)}` })}${title(c, o, { fill: "#fff", attrs: outlined(c.p.a, 3) })}</g>`;
      }
      return `<g transform="translate(${n1((box.y + box.h / 2) * 0.12)} 0) skewX(-7)">${title(c, { ...box, x: box.x + 12, w: box.w - 24 }, { upper: true, fill: `url(#${c.id}t)`, attrs: outlined(c.p.bg, 7) })}</g>`;
    },
    frame(c, inner) {
      const shape = pick([`<circle cx="200" cy="178" r="124"/>`, path("M200 28L346 292H54z", "inherit"), `<rect x="82" y="60" width="236" height="236" transform="rotate(45 200 178) scale(.8) translate(50 44)"/>`], c.r).replace('fill="inherit"', "");
      return `<g fill="${c.p.foot}" stroke="${c.p.c}" stroke-width="16" opacity=".35">${shape}</g><g fill="${c.p.foot}" stroke="${c.p.c}" stroke-width="5">${shape}</g>${at(200, 196, 0.78, inner)}`;
    },
    plate: (c, x, y, w, h) => rect(x, y, w, h, c.p.foot, `stroke="${c.p.c}" stroke-width="12" stroke-opacity=".3"`) + rect(x, y, w, h, c.p.foot, `stroke="${c.p.c}" stroke-width="3"`),
    foot: c => rect(0, 430, 400, 170, c.p.foot) + rect(0, 429, 400, 3, c.neon),
    scene(c) {
      const { p, id } = c;
      const peaks = times(9, i => `L${i * 50} ${392 - (i % 2 ? between(c, 20, 60) : between(c, 0, 14))}`);
      return circle(200, 318, 104, `url(#${id}u)`) + times(6, i => rect(90, 320 + i * 13, 220, 2 + i * 1.5, p.bg2)) + path(`M0 392${peaks}L400 392z`, p.foot, `stroke="${p.c}" stroke-width="2"`) +
        rect(0, 392, 400, 60, p.foot) + `<g stroke="${p.a}" opacity=".7">${path(times(21, i => `M${200 + (i - 10) * 16} 392L${200 + (i - 10) * 60} 432`) + "M0 398H400M0 408H400M0 422H400")}</g>` + at(200, 326, 0.88, this.hero(c, c.icon));
    }
  },

  punk: {
    fonts: ["Permanent Marker", "Anton"], body: FONTS.typewriter,
    icons: ["bin", "cone", "sock", "skull", "trolley", "bird", "cutlery", "pants", "lips"],
    palettes: ["#fff000", "#ff5fa8", "#6dff4d", "#ff6a2b", "#4fd8ff"].flatMap(loud => [
      pal("#ececec", loud, "#111111", "#ececec", "#111111", "#111111", "#ffffff", "#8c8c8c", "#cfcfcf", "#ffffff", "#111111"),
      pal(loud, "#ececec", "#111111", "#111111", "#ffffff", loud, "#ffffff", "#8c8c8c", "#cfcfcf", "#ffffff", "#111111")
    ]),
    bg(c) {
      const { p, id } = c;
      const extra = pick([
        () => path(`M0 ${between(c, 180, 270)}L400 ${between(c, 180, 270)}V${between(c, 400, 440)}L0 ${between(c, 400, 440)}z`, p.bg2),
        () => times(9, i => path(`M${i * 90 - 300} 0h44l200 440h-44z`, p.bg2)),
        () => circle(between(c, 90, 310), between(c, 180, 330), 170, `url(#${id}d)`),
        () => times(4, () => path(roughRect(c, between(c, -40, 240), between(c, 0, 320), between(c, 120, 240), between(c, 60, 140), 10), pick([p.bg2, "#fff", "#cfcfcf"], c.r))),
        () => path(star(18, 330, 190), p.bg2, 'transform="translate(200 300)"')
      ], c.r)();
      return `<defs><pattern id="${id}d" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="4" cy="4" r="2.3" fill="#111"/></pattern></defs>${rect(0, 0, 400, 600, p.bg)}${extra}${speckle(c, 120, "#111", 1.8, 430)}`;
    },
    // Photocopied: a loud misprinted colour, halftone shadow, then black and white.
    hero(c, icon) {
      const loud = c.p.bg === "#ececec" ? c.p.bg2 : c.p.bg;
      return `<g transform="translate(13 10)">${drawArt(icon, c.p, 10, `url(#${c.id}d)`)}</g><g transform="translate(-7 -5)">${drawArt(icon, c.p, 12, loud)}</g>${drawArt(icon, c.p, 6)}`;
    },
    title(c, box) {
      if (c.style < 0.45) return this.ransom(c, box);
      const anton = c.font === "Anton";
      const o = { font: c.font, ...box, x: box.x + 10, w: box.w - 20, upper: true, lead: anton ? 1.42 : 1.2 };
      const { size, lines, step } = fit(c.b.name, o);
      const top = box.y + (box.h - step * lines.length) / 2;
      return lines.map((l, i) => {
        const w = measure(l, o) * size + 18, y = top + i * step, x = 200 - w / 2;
        const dark = anton ? i % 2 === 0 : false;
        return `<g transform="rotate(${n1(between(c, -3, 3))} 200 ${n1(y + step / 2)})">${path(roughRect(c, x, y + step * 0.05, w, step * 0.9, 5), dark ? "#111" : "#fff", 'stroke="#111" stroke-width="1.5"')}
          <text x="200" y="${n1(y + step / 2 + size * (anton ? 0.42 : 0.35))}" text-anchor="middle" font-family="'${c.font}'" font-size="${n1(size)}" fill="${dark ? "#fff" : "#111"}">${esc(l)}</text></g>`;
      }).join("");
    },
    ransom(c, box) {
      const loud = c.p.bg === "#ececec" ? c.p.bg2 : c.p.bg;
      const { size, lines, step } = fit(c.b.name, { ...box, max: 110, lead: 1.16, upper: true, width: l => [...l].length * 0.84 });
      const faces = ["Anton, " + FONTS.condensed, FONTS.typewriter, "Georgia, serif", FONTS.wide, "'Permanent Marker', cursive"];
      if (c.b.art >= 8) faces.splice(1, 3, "'Special Elite', " + FONTS.typewriter, "'Abril Fatface', serif", "'Russo One', " + FONTS.wide);
      return lines.map((line, row) => [...line].map((ch, i, all) => {
        if (ch === " ") return "";
        const cell = size * 0.84, w = cell * between(c, 0.92, 1.04), h = size * between(c, 0.96, 1.1);
        const [paper, ink] = pick([["#fff", "#111"], ["#111", "#fff"], [loud, "#111"], ["#d6d6d6", "#111"]], c.r);
        return at(box.x + box.w / 2 + (i - (all.length - 1) / 2) * cell, box.y + box.h / 2 + (row - (lines.length - 1) / 2) * step + between(c, -3, 3), 1,
          path(roughRect(c, -w / 2, -h / 2, w, h, 3, size / 3), paper, 'stroke="#111"') + `<text y="${n1(size * 0.28)}" text-anchor="middle" font-family="${pick(faces, c.r)}" font-weight="900" font-size="${n1(size * 0.76)}" fill="${ink}">${esc(ch)}</text>`, between(c, -7, 7));
      }).join("")).join("");
    },
    frame(c, inner) {
      const tape = (x, y, t) => at(x, y, 1, rect(-34, -11, 68, 22, "#e9dfa8", 'opacity=".9"'), t);
      return `<g transform="rotate(${n1(between(c, -5, 5))} 200 180)">${path(roughRect(c, 70, 46, 260, 262, 6), "#fff", 'stroke="#111" stroke-width="2"')}${rect(84, 60, 232, 234, c.p.bg === "#ececec" ? c.p.bg2 : "#cfcfcf")}${at(200, 178, 0.92, inner)}${tape(78, 54, -42)}${tape(322, 54, 42)}</g>`;
    },
    plate: (c, x, y, w, h) => path(roughRect(c, x + 6, y + 7, w, h, 9), "#111") + path(roughRect(c, x, y, w, h, 9), "#fff", 'stroke="#111" stroke-width="2"'),
    foot: c => path(roughRect(c, -10, 432, 420, 190, 10, 12), c.p.foot),
    scene(c) {
      const loud = c.p.bg === "#ececec" ? c.p.bg2 : "#ff3b30";
      return pick([
        () => at(200, 318, 0.72, this.hero(c, c.icon)) + circle(200, 318, 98, "none", 'stroke="#111" stroke-width="22"') + circle(200, 318, 98, "none", `stroke="${loud}" stroke-width="15"`) + path("M132 250L268 386", "none", `stroke="#111" stroke-width="22"`) + path("M133 251L267 385", "none", `stroke="${loud}" stroke-width="15"`),
        () => [70, 200, 330].map((x, i) => `<g transform="rotate(${n1(between(c, -4, 4))} ${x} 320)">${path(roughRect(c, x - 62, 232, 124, 176, 6), ["#fff", loud, "#111"][i], 'stroke="#111" stroke-width="2"')}${at(x, 320, 0.54, drawArt(c.icon, i === 2 ? { ...c.p, k: "#111", l: loud, a: loud } : c.p, 6))}</g>`).join(""),
        () => path(star(14, 150, 104, c.r()), "#111", 'transform="translate(200 320)"') + at(200, 320, 0.82, this.hero(c, c.icon))
      ], c.r)();
    }
  },

  psych: {
    fonts: ["Shrikhand", "Spicy Rice"], body: FONTS.groovy,
    icons: ["eye", "mushroom", "snail", "octopus", "cake", "teapot", "lips", "lobster", "tortoise"],
    palettes: [
      pal("#2c0630", "#e01f6b", "#ffd9a0", "#2c0630", "#ffd9a0", "#ffc21a", "#ff7a1a", "#ffc21a", "#7a1fa0", "#fff3dc", "#2c0630"),
      pal("#07353a", "#0f9b8e", "#ffe9b0", "#07353a", "#ffe9b0", "#ff9a5a", "#ffc21a", "#ff5a36", "#7ad0a0", "#fff8e2", "#07353a"),
      pal("#3d0f0a", "#d4371c", "#ffd27a", "#3d0f0a", "#ffe3b8", "#ffb01f", "#f7b500", "#ff6fae", "#1f7a5c", "#fff1d6", "#3d0f0a"),
      pal("#ffd35c", "#ff8a3c", "#5b1246", "#5b1246", "#ffe6a8", "#ff9cc2", "#e8437f", "#3aa6a0", "#fff0b8", "#fffaf0", "#5b1246"),
      pal("#1d1147", "#5b3bd1", "#ffb3e6", "#1d1147", "#e9dcff", "#8df0c8", "#ff6fb5", "#8df0c8", "#ffd84a", "#fff5fd", "#1d1147")
    ],
    bg(c) {
      const { p } = c, cols = [p.bg2, p.a, p.b, p.c], lobes = 5 + Math.floor(c.r() * 6), phase = c.r() * 6;
      const cy = c.layout === "portrait" || c.layout === "low" ? 180 : 320;
      return rect(0, 0, 400, 600, p.bg2) + pick([
        () => times(15, i => path(blob(200, cy, 520 - i * 33, lobes, 0.1, phase + (520 - i * 33) / 60), cols[i % 4])),
        () => times(12, i => path(`M-20 ${i * 44 - 40}q55 -46 110 0t110 0t110 0t110 0V600H-20z`, cols[i % 4])),
        () => times(16, i => { const a = i / 16 * Math.PI * 2 + phase; return path(`M200 ${cy}Q${n1(200 + 260 * Math.cos(a + 0.7))} ${n1(cy + 260 * Math.sin(a + 0.7))} ${n1(200 + 620 * Math.cos(a))} ${n1(cy + 620 * Math.sin(a))}L${n1(200 + 620 * Math.cos(a + 0.4))} ${n1(cy + 620 * Math.sin(a + 0.4))}Q${n1(200 + 260 * Math.cos(a + 1.1))} ${n1(cy + 260 * Math.sin(a + 1.1))} 200 ${cy}z`, cols[1 + i % 3]); }),
        () => times(11, i => circle(200, 440, 470 - i * 42, cols[i % 4]))
      ], c.r)();
    },
    // Rippling echoes of the illustration's own outline.
    hero(c, icon) {
      const { p } = c, cols = [p.bg, p.b, p.bg2, p.l];
      return cols.map((col, i) => drawArt(icon, p, 74 - i * 18, col)).join("") + drawArt(icon, p, 5);
    },
    title(c, box) {
      const o = { font: c.font, ...box, x: box.x + 14, w: box.w - 28, h: box.h - 26, lead: 1.1 };
      const { size, lines, step } = fit(c.b.name, o), mid = box.x + box.w / 2, sign = c.style < 0.5 ? 1 : -1;
      const backing = c.layout === "hero" || c.layout === "scene" ? path("M0 0H400V214Q300 238 200 222T0 226z", c.p.bg) : c.layout === "giant" ? path(blob(200, 196, 172, 9, 0.04, c.r() * 6, 1.02), c.p.bg) : "";
      return backing + `<g font-family="'${c.font}'" font-size="${n1(size)}" text-anchor="middle" fill="${c.p.ink}">` + lines.map((l, i) => {
        const y = box.y + 13 + (o.h - step * lines.length) / 2 + step * i + step / 2 + size * 0.35;
        const half = measure(l, o) * size / 2 + 12, bend = sign * Math.min(14, size * 0.3, half * 0.12);
        return `<path id="${c.id}w${i}" d="M${n1(mid - half)} ${n1(y)}Q${n1(mid - half / 2)} ${n1(y - bend * 2)} ${n1(mid)} ${n1(y)}T${n1(mid + half)} ${n1(y)}" fill="none"/><text><textPath href="#${c.id}w${i}" startOffset="50%">${esc(l)}</textPath></text>`;
      }).join("") + "</g>";
    },
    frame: (c, inner) => path(blob(200, 172, 146, 8, 0.06, 0), c.p.bg) + path(blob(200, 172, 130, 8, 0.06, 0.4), c.p.b) + path(blob(200, 172, 114, 8, 0.06, 0.8), c.p.l) + at(200, 172, 0.8, drawArt(c.icon, c.p, 5)),
    under: c => rect(0, 316, 400, 130, c.p.bg),
    plate: (c, x, y, w, h) => path(blob(x + w / 2, y + h / 2, w / 2 + 12, 10, 0.03, 1, h / w * 1.1), c.p.b) + path(blob(x + w / 2, y + h / 2, w / 2, 10, 0.03, 1, h / w * 1.1), c.p.bg),
    foot: c => path("M0 432Q100 416 200 432T400 430V600H0z", c.p.foot),
    scene(c) {
      const { p } = c, cloud = (x, y, s) => at(x, y, s, path("M-60 20C-90 20-86-16-56-14C-50-44-8-46 2-20C20-40 56-30 52-4C80-4 80 20 56 20z", p.l, `stroke="${p.k}" stroke-width="4"`));
      return rect(0, 200, 400, 240, p.bg2) + [p.a, p.b, p.c, p.l].map((col, i) => circle(200, 440, 200 - i * 26, col)).join("") + circle(200, 440, 96, p.bg2) +
        cloud(60, 300, 0.7) + cloud(345, 270, 0.6) + at(200, 322, 0.74, drawArt(c.icon, p, 22, p.bg) + drawArt(c.icon, p, 5)) + at(62, 384, 0.3, drawArt(c.extra, p, 7)) + at(340, 384, 0.3, drawArt(c.extra, p, 7));
    }
  },

  jazz: {
    fonts: ["Abril Fatface", "Righteous"], body: FONTS.wide,
    icons: ["trumpet", "drum", "guitar", "shell", "fox", "trousers", "aubergine", "shades", "clock"],
    palettes: [
      pal("#f3ead6", "#e6d6b4", "#17252a", "#17414a", "#f3ead6", "#e8a52b", "#e8a52b", "#c8492b", "#6fa79b", "#fffaf0", "#17252a"),
      pal("#1d3f72", "#2b5a9e", "#f6e9cf", "#f6e9cf", "#14294a", "#b3341f", "#f0a63a", "#e2583e", "#8fc0d8", "#fff8ea", "#0f1f3a"),
      pal("#e2583e", "#f08a5d", "#2a1626", "#2a1626", "#fbe6d2", "#f7bd4a", "#f7bd4a", "#2a1626", "#7fb3a8", "#fff3dd", "#2a1626"),
      pal("#e9b44c", "#f3cf7d", "#2b1b0e", "#2b1b0e", "#faecc9", "#ff9a62", "#c8452e", "#2f6b62", "#faecc9", "#fffaf0", "#2b1b0e"),
      pal("#dfe8e2", "#b9cfc6", "#1f2d3a", "#1f2d3a", "#e9f0ea", "#ff9f80", "#ef6f53", "#2f7f86", "#f2c14e", "#ffffff", "#1f2d3a")
    ],
    bg(c) {
      const { p } = c;
      return rect(0, 0, 400, 600, p.bg) + pick([
        () => times(4, i => circle(between(c, 20, 380), between(c, 240, 400), between(c, 50, 110), [p.bg2, p.c, p.bg2, p.a][i], 'opacity=".75"')),
        () => times(8, i => rect(i * 50, 430 - (40 + c.r() * 190), 50, 260, [p.bg2, p.c, p.bg2, p.a][Math.floor(c.r() * 4)], 'opacity=".7"')),
        () => times(9, i => circle(400 * (c.style < 0.5), 430, 330 - i * 36, i % 2 ? p.bg : p.bg2)),
        () => path("M0 230L400 330V600H0z", p.bg2) + path("M400 200L150 440H400z", p.c, 'opacity=".7"')
      ], c.r)();
    },
    hero: (c, icon) => `<g transform="translate(12 10)">${drawArt(icon, c.p, 4, c.p.bg === c.p.b ? c.p.k : c.p.b)}</g>${drawArt(icon, c.p, 9, c.p.l)}${drawArt(icon, c.p, 0)}`,
    title: (c, box) => title(c, box, { anchor: c.align, lead: c.font === "Righteous" ? 1.0 : 0.98 }),
    frame(c, inner) {
      const { p } = c, x = c.align === "end" ? 124 : 24;
      return rect(x, 48, 252, 252, p.a) + path(`M${x} 300A252 252 0 0 1 ${x + 252} 48V300z`, p.c) + rect(c.align === "end" ? 24 : 292, 48, 84, 120, p.b) + rect(c.align === "end" ? 24 : 292, 180, 84, 120, p.k) + at(c.align === "end" ? 66 : 334, 240, 0.32, drawArt(c.extra, { ...p, k: p.bg, a: p.a }, 6)) + at(x + 126, 176, 1.02, inner);
    },
    plate: (c, x, y, w, h) => rect(x + 10, y + 10, w, h, c.p.b) + rect(x, y, w, h, c.p.bg),
    foot: c => rect(0, 430, 400, 170, c.p.foot),
    scene(c) {
      const { p } = c, S = 80, cols = [p.a, p.b, p.c, p.bg2, p.k];
      return times(10, i => {
        const x = (i % 5) * S, y = 270 + Math.floor(i / 5) * S, k = Math.floor(c.r() * 5), bg = cols[k], fg = cols[(k + 1 + Math.floor(c.r() * 3)) % 5];
        const tile = pick([
          () => path(`M${x} ${y}h${S}a${S} ${S} 0 0 1-${S} ${S}z`, fg), () => circle(x + 40, y + 40, 30, fg), () => path(`M${x} ${y + S}h${S}a${S} ${S} 0 0 0-${S}-${S}z`, fg),
          () => times(4, j => rect(x + j * 20, y, 10, S, fg)), () => path(`M${x} ${y}h${S}l-${S} ${S}z`, fg)
        ], c.r)();
        return rect(x, y, S + 0.5, S + 0.5, bg) + tile;
      }) + rect(120, 220, 160, 210, p.bg) + at(200, 328, 0.8, this.hero(c, c.icon));
    }
  },

  boyband: {
    fonts: ["Lilita One", "Pacifico"], body: FONTS.round,
    icons: ["heart", "lips", "shades", "phone", "mic", "jumper", "radiator", "umbrella", "moustache"],
    palettes: [
      pal("#8fd0ff", "#ffd9ec", "#c2146a", "#173a7a", "#ffffff", "#ffb3d6", "#ff9ccb", "#e0237f", "#ffe27a", "#ffffff", "#173a7a"),
      pal("#c9b3ff", "#ffe0f4", "#5a1fb0", "#5a1fb0", "#ffffff", "#ffe27a", "#ff9ccb", "#7fd8ff", "#ffe27a", "#ffffff", "#3d1480"),
      pal("#ffb3c9", "#fff0c9", "#a81250", "#7a0f3d", "#fff3f7", "#ffd86a", "#ff6f9f", "#ffd86a", "#8fe0d0", "#ffffff", "#7a0f3d"),
      pal("#9ff0dc", "#f4ffd0", "#0d6b78", "#0b4a55", "#f2fffb", "#ffd1f0", "#ff8fbf", "#48c9d0", "#ffe98a", "#ffffff", "#0b4a55"),
      pal("#dfe6f2", "#aebdd6", "#1f49c9", "#14235c", "#ffffff", "#9fd8ff", "#7fb4ff", "#c8d2e4", "#ff9ccb", "#ffffff", "#14235c")
    ],
    bg(c) {
      const { p, id } = c;
      const extra = pick([
        () => times(18, () => at(c.r() * 400, c.r() * 430, between(c, 0.1, 0.3), path(HEART, pick([p.l, p.a, p.c], c.r), 'opacity=".8"'), between(c, -20, 20))),
        () => times(22, () => at(c.r() * 400, c.r() * 430, between(c, 0.3, 1), path("M0-24Q3-3 24 0Q3 3 0 24Q-3 3-24 0Q-3-3 0-24z", p.l))),
        () => times(60, i => (i + Math.floor(i / 8)) % 2 ? rect((i % 8) * 50, Math.floor(i / 8) * 56, 50, 56, p.l, 'opacity=".4"') : ""),
        () => rays(200, 260, 14, p.l, c.r()).replaceAll("/>", 'opacity=".45"/>'),
        () => times(26, () => circle(c.r() * 400, c.r() * 430, between(c, 6, 30), pick([p.l, p.a], c.r), 'opacity=".45"'))
      ], c.r)();
      return `<defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${p.bg}"/><stop offset=".8" stop-color="${p.bg2}"/></linearGradient></defs>${rect(0, 0, 400, 600, `url(#${id}s)`)}${extra}`;
    },
    // A die-cut sticker.
    hero: (c, icon) => `<g transform="translate(5 8)" opacity=".25">${drawArt(icon, c.p, 24, c.p.k)}</g>${drawArt(icon, c.p, 24, "#fff")}${drawArt(icon, c.p, 5)}`,
    title(c, box) {
      const o = { ...box, x: box.x + 10, w: box.w - 20, h: box.h - 14, y: box.y + 7, lead: c.font === "Pacifico" ? 1.3 : 1.02 };
      return `<g transform="rotate(${c.style < 0.6 ? -4 : 0} 200 ${box.y + box.h / 2})">${title(c, o, { attrs: `transform="translate(3 4)" ${outlined(c.p.k, 13)}`, fill: c.p.k })}${title(c, o, { attrs: outlined("#fff", 11) })}</g>`;
    },
    frame: (c, inner) => at(200, 182, 1.75, path(HEART, "#fff", `stroke="#fff" stroke-width="10" stroke-linejoin="round"`) + path(HEART, c.p.b)) + at(200, 158, 0.8, inner),
    plate: (c, x, y, w, h) => rect(x + 4, y + 7, w, h, c.p.k, 'rx="30" opacity=".3"') + rect(x, y, w, h, c.p.bg2, 'rx="30" stroke="#fff" stroke-width="7"'),
    foot: c => pick([rect(0, 432, 400, 168, c.p.foot), path(`M0 440${times(10, () => "q20-22 40 0")}V600H0z`, c.p.foot)], c.r),
    scene(c) {
      const { p } = c, n = 3 + Math.floor(c.r() * 3), jacket = pick([p.l, p.a, p.c, p.b], c.r), gap = 300 / (n - 1);
      const members = Array.from({ length: n }, (_, i) => {
        const x = 50 + gap * i, y = 326 + Math.abs(i - (n - 1) / 2) * 12 + c.r() * 8;
        const skin = pick(["#f6cfae", "#c98d62", "#8a5637", "#e8b48c", "#5f3a26"], c.r), hair = pick(["#ffe27a", "#4a2c1a", "#1d1a20", "#c9612b"], c.r);
        const top = pick([
          path("M-23-6L-26-26L-15-22L-11-36L-2-26L6-38L11-25L22-32L23-6Q0-22-23-6z", hair), path("M-24 6Q-30-32 0-32T24 6Q20-14 2-20Q-18-14-24 6z", hair),
          path("M-24-4Q-22-32 0-32T24-4z", p.b) + path("M-24-6H34", "none", `stroke="${p.k}" stroke-width="5"`),
          circle(0, -26, 22, hair) + circle(-19, -16, 13, hair) + circle(19, -16, 13, hair) + `<ellipse rx="22" ry="24" cy="3" fill="${skin}"/>`,
          path("M-26 30Q-36-34 0-34T26 30Q24-8 4-20Q-22-10-26 30z", hair)
        ], c.r);
        const eyes = pick([path("M-9 0v2M9 0v2", "none", 'stroke="#1d1a20" stroke-width="5"'), path("M-14 1h9M9 0v2", "none", 'stroke="#1d1a20" stroke-width="4"'), path("M-18-4H18V4H4L0-1L-4 4H-18z", "#1d1a20")], c.r);
        return [Math.abs(i - (n - 1) / 2), `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(between(c, -7, 7))})" stroke-linecap="round">${path("M-44 150Q-48 46-16 38H16Q48 46 44 150z", jacket, `stroke="${p.k}" stroke-width="2.5"`)}${path("M-13 38L0 74L13 38z", skin)}${rect(-8, 20, 16, 22, skin)}<ellipse rx="23" ry="27" fill="${skin}"/>${top}${eyes}${path("M-8 13Q2 22 10 12", "none", 'stroke="#1d1a20" stroke-width="2.5"')}${at(0, 94, 0.2, drawArt(c.icon, p, 9))}</g>`];
      });
      return members.sort((a, b) => b[0] - a[0]).map(m => m[1]).join("");
    }
  },

  euro: {
    fonts: ["Russo One", "Bungee"], body: FONTS.condensed,
    icons: ["dolphin", "croissant", "shades", "banana", "bottle", "cat", "drum", "lobster", "jumper"],
    palettes: [
      pal("#0a1fd1", "#1f6bff", "#d7ff1f", "#07135e", "#ffffff", "#ffb01f", "#ff8a1f", "#d7ff1f", "#ff3f9c", "#ffffff", "#07135e"),
      pal("#6a0ad1", "#a83bff", "#7dffea", "#2c0560", "#ffffff", "#ffe14a", "#ff5fc4", "#7dffea", "#ffe14a", "#ffffff", "#2c0560"),
      pal("#e04a00", "#ff7a1f", "#ffffff", "#5e0f3f", "#ffffff", "#ffe14a", "#ffe14a", "#ff2f8e", "#4ce0ff", "#ffffff", "#5e0f3f"),
      pal("#00808f", "#00b5bd", "#fff24a", "#023a45", "#ffffff", "#ff9ee0", "#ff5fa8", "#fff24a", "#9dff6a", "#ffffff", "#023a45"),
      pal("#d6ff1f", "#a8ec00", "#ff1f8e", "#1a1a1a", "#ffffff", "#d6ff1f", "#ff1f8e", "#00c8ff", "#ff9a1f", "#ffffff", "#1a1a1a")
    ],
    bg(c) {
      const { p } = c;
      return rect(0, 0, 400, 600, p.bg) + pick([
        () => rays(200, 320, 18, p.bg2, c.r()),
        () => times(9, i => circle(200, 300, 420 - i * 46, i % 2 ? p.bg : p.bg2)),
        () => times(12, i => path(`M${i * 70 - 300} 0h35l150 440h-35z`, p.bg2)),
        () => times(80, i => circle((i % 8) * 52 + 18, Math.floor(i / 8) * 46 + 14, 3 + Math.floor(i / 8) * 1.9, p.bg2)),
        () => times(48, i => (i + Math.floor(i / 6)) % 2 ? rect((i % 6) * 67, Math.floor(i / 6) * 55, 67, 55, p.bg2) : "")
      ], c.r)();
    },
    // Motion trail in clashing colours.
    hero: (c, icon) => [c.p.c, c.p.b, c.p.a].map((col, i) => `<g transform="translate(${(3 - i) * 11} ${(3 - i) * 7})">${drawArt(icon, c.p, 9, col)}</g>`).join("") + drawArt(icon, c.p, 14, "#fff") + drawArt(icon, c.p, 6),
    title(c, box) {
      const o = { ...box, x: box.x + 12, w: box.w - 34, h: box.h - 12, upper: true, lead: 1.04 };
      const skew = c.style < 0.65 ? `translate(${n1((box.y + box.h / 2) * 0.16)} 0) skewX(-9)` : "";
      return `<g transform="${skew}">${[8, 6, 4, 2].map(d => title(c, o, { fill: c.p.k, attrs: `transform="translate(${d} ${d})" ${outlined(c.p.k, 6)}` })).join("")}${title(c, o, { attrs: outlined(c.p.k, 6) })}</g>`;
    },
    frame: (c, inner) => path(star(16, 160, 124, 0.1), c.p.k, 'transform="translate(206 186)"') + path(star(16, 156, 120, 0.1), c.p.b, 'transform="translate(200 178)"') + circle(200, 178, 104, c.p.bg) + at(200, 178, 0.86, inner),
    plate: (c, x, y, w, h) => path(`M${x + 14} ${y + 8}H${x + w + 14}L${x + w - 2} ${y + h + 8}H${x - 2}z`, c.p.k) + path(`M${x + 8} ${y}H${x + w + 8}L${x + w - 8} ${y + h}H${x - 8}z`, c.p.bg, `stroke="#fff" stroke-width="5"`),
    foot: c => c.style < 0.5 ? path("M0 438L400 420V600H0z", c.p.foot) : rect(0, 432, 400, 168, c.p.foot) + times(20, i => path(`M${i * 40 - 20} 424h20l-12 14h-20z`, c.p.foot)),
    scene(c) {
      const { p, id } = c;
      return `<defs><radialGradient id="${id}g" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".35" stop-color="${p.a}"/><stop offset="1" stop-color="${p.c}"/></radialGradient></defs>` +
        at(200, 326, 1.08, circle(0, 0, 90, `url(#${id}g)`) + `<g fill="none" stroke="#fff" stroke-width="2" opacity=".7"><ellipse rx="30" ry="90"/><ellipse rx="64" ry="90"/><path d="M0-90V90M-90 0H90M-78-45H78M-78 45H78"/></g>`, between(c, -25, 25)) +
        at(200, 326, 0.72, this.hero(c, c.icon)) + at(56, 268, 0.3, drawArt(c.extra, p, 24, "#fff") + drawArt(c.extra, p, 7), -14) + at(346, 384, 0.3, drawArt(c.extra, p, 24, "#fff") + drawArt(c.extra, p, 7), 14);
    }
  }
};

/* ---------- Layouts ---------- */
const isLight = hex => [1, 3, 5].reduce((sum, i, n) => sum + parseInt(hex.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][n], 0) > 135;
function label(c, y, backing) {
  if (c.b.art !== 2) return ""; // newer posters leave the genre to the page caption
  const colour = isLight(c.p.bg) ? c.p.k : c.p.ink;
  const text = GENRES[c.b.genre].label, o = { x: 40, y, w: 320, h: 24, max: 17, font: KITS[c.b.genre].body, weight: 700, spacing: 0.08, upper: true, fill: colour };
  const w = measure(text.toUpperCase(), o) * 17 + 22;
  return (backing ? rect(200 - w / 2, y, w, 24, backing, 'rx="3"') : "") + block(text, o);
}

const LAYOUTS = {
  // Big illustration under the name.
  hero: (c, kit) => at(200 + between(c, -14, 14), 326, c.b.genre === "psych" ? 0.9 : 0.98, kit.hero(c, c.icon), between(c, -8, 8)) + kit.title(c, { x: 22, y: c.top, w: 356, h: 210 - c.top }) + label(c, 16, c.p.bg),
  // The genre's own set piece.
  scene: (c, kit) => kit.scene(c) + kit.title(c, { x: 22, y: c.top, w: 356, h: 204 - c.top }) + label(c, 16, c.p.bg),
  // Wallpaper of illustrations with the name on a panel.
  pattern(c, kit) {
    const step = pick([78, 98, 124], c.r), size = step / 250, turn = between(c, -20, 20);
    const one = `${c.id}h`, two = `${c.id}m`;
    let tiles = "";
    for (let row = 0, y = 30; y < 460; y += step * 0.86, row++) {
      for (let col = 0, x = row % 2 ? 0 : step / 2; x < 410; x += step, col++) {
        tiles += `<use href="#${(row + col) % 2 ? one : two}" transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(turn * (col % 2 ? 1 : -1))}) scale(${n1(size * 100) / 100})"/>`;
      }
    }
    return `<defs><g id="${one}">${drawArt(c.icon, c.p, 15, c.p.l)}${drawArt(c.icon, c.p, 6)}</g><g id="${two}">${drawArt(c.extra, c.p, 15, c.p.l)}${drawArt(c.extra, c.p, 6)}</g></defs>${tiles}` +
      kit.plate(c, 34, 116, 332, 208) + label(c, 134) + kit.title(c, c.b.art === 2 ? { x: 54, y: 160, w: 292, h: 146 } : { x: 54, y: 136, w: 292, h: 168 });
  },
  // Enormous lettering with a row of small illustrations.
  giant(c, kit) {
    const n = pick([1, 3, 4, 5], c.r);
    return kit.title(c, { x: 18, y: c.top + 2, w: 364, h: 336 - c.top }) + label(c, 16, c.p.bg) +
      times(n, i => at(200 + (i - (n - 1) / 2) * 82, 384, n === 1 ? 0.42 : 0.33, drawArt(i % 2 ? c.extra : c.icon, c.p, 20, c.p.l) + drawArt(i % 2 ? c.extra : c.icon, c.p, 6), between(c, -8, 8)));
  },
  // Framed portrait with the name underneath.
  portrait: (c, kit) => (kit.under ? kit.under(c) : "") + kit.frame(c, kit.hero(c, c.icon)) + label(c, 14, c.p.bg) + kit.title(c, { x: 22, y: 326, w: 356, h: c.b.art >= 4 && c.b.genre === "synth" ? 82 : 100 }),
  // Huge cropped illustration, name on a panel low down.
  low: (c, kit) => at(200 + between(c, -40, 40), typeof c.icon === "string" ? 168 : 148, typeof c.icon === "string" ? 1.7 : 1.2, c.b.genre === "psych" ? drawArt(c.icon, c.p, 20, c.p.b) + drawArt(c.icon, c.p, 4) : kit.hero(c, c.icon), between(c, -14, 14)) +
    kit.plate(c, 16, 286, 368, 136) + label(c, 296) + kit.title(c, c.b.art === 2 ? { x: 34, y: 318, w: 332, h: 96 } : { x: 34, y: 302, w: 332, h: 106 })
};

/* ---------- Objects ----------
   Posters made to look like things from a gig. Unlike LAYOUTS, each one places the
   album and gig details itself. */
const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .reduce((sum, v, i) => sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0);
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

// A printed surface: paper colour, ink, a second ink that shows up on it, and a
// copy of c whose title lettering suits it.
function surface(c) {
  const { p } = c, dark = c.b.genre === "synth" || c.b.genre === "euro";
  const paper = dark ? p.foot : p.l, ink = dark ? p.on : p.k;
  const second = [p.b, p.a, p.album, p.bg2, p.bg, p.c].find(x => contrast(x, paper) >= 4.5 && x !== ink) || ink;
  const name = dark || (c.b.genre === "boyband" && contrast(p.ink, paper) > 3) ? p.ink : ink;
  return { paper, ink, second, on: { ...c, p: { ...p, bg: paper, ink: name } } };
}
// Stretches a line of lettering to fill a box exactly, like woodblock type.
function stretched(text, font, x, y, w, h, fill) {
  pen.font = `400 100px '${font}'`;
  const m = pen.measureText(text), tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const sx = w / tw, sy = h / th;
  return `<text transform="translate(${n1(x + m.actualBoundingBoxLeft * sx)} ${n1(y + m.actualBoundingBoxAscent * sy)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})" font-family="'${font}'" font-size="100" fill="${fill}">${esc(text)}</text>`;
}
const naturalHeight = (text, font, w) => {
  pen.font = `400 100px '${font}'`;
  const m = pen.measureText(text);
  return w * (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
};
// Loops of script fonts and blackletter capitals don't survive stretching.
const blockFont = c => ({ "Mr Dafoe": "Racing Sans One", Pacifico: "Lilita One" })[c.font] || c.font;
const bodyFor = b => (b.art >= 8 ? `'${PRINT_FONTS[b.genre]}', ` : "") + KITS[b.genre].body;
const words = (c, text, box, fill, more = {}) => block(text, { font: bodyFor(c.b), max: 18, maxLines: 2, lead: 1.15, ...box, fill, ...more });
const albumLine = (c, box, fill, more = {}) => block(c.b.album, { font: `'${c.font}', ${bodyFor(c.b)}`, max: 30, maxLines: 2, lead: 1.1, ...box, fill, ...more });
function standardFoot(c, kit) {
  const anchor = c.b.genre === "jazz" ? c.align : "middle";
  return kit.foot(c) + albumLine(c, { x: 26, y: 442, w: 348, h: 50, anchor }, c.p.album) + details(c.b, { font: kit.body, fill: c.p.on, y: 496, anchor });
}

const OBJECTS = {
  // Old fight-bill printing: every word stretched to the full width.
  bill(c) {
    const { paper, ink, second } = surface(c), font = blockFont(c), upper = font !== "Pirata One";
    // Small joining words share a line with the next word; the rest get a line each.
    const lines = [];
    let held = "";
    for (const w of c.b.name.split(" ")) {
      if (/^(the|of|and|&|a|to|my|for|in|ii|at)$/i.test(w) || !/[a-z0-9]/i.test(w)) held += w + " ";
      else { lines.push(held + w); held = ""; }
    }
    if (held) lines.length ? (lines[lines.length - 1] += " " + held.trim()) : lines.push(held.trim());
    const text = lines.map(l => (upper ? l.toUpperCase() : l)), H = 292, gap = 12;
    const heights = text.map(l => Math.min(190, naturalHeight(l, font, 352)));
    const squash = Math.min(1.7, (H - gap * (text.length - 1)) / heights.reduce((a, b) => a + b, 0));
    let y = 64 + (H - gap * (text.length - 1) - squash * heights.reduce((a, b) => a + b, 0)) / 2;
    const name = text.map((l, i) => {
      const line = stretched(l, font, 24, y, 352, heights[i] * squash, i % 2 ? second : ink);
      y += heights[i] * squash + gap;
      return line;
    }).join("");
    const side = { y: 384, w: 118, h: 88, max: 19, maxLines: 4 };
    return rect(0, 0, 400, 600, paper) + rect(24, 18, 352, 30, ink) + words(c, c.b.date, { x: 34, y: 19, w: 332, h: 28, max: 19, maxLines: 1 }, paper, { weight: 700 }) + name +
      rect(24, 370, 352, 4, ink) + rect(24, 482, 352, 4, ink) +
      at(200, 428, 0.46, drawArt(c.icon, { ...c.p, k: c.b.genre === "synth" || c.b.genre === "euro" ? c.p.k : ink }, 6)) +
      albumLine(c, { x: 24, ...side }, second) + words(c, `with ${c.b.support}`, { x: 258, ...side, max: 17 }, ink) +
      words(c, c.b.venue, { x: 24, y: 492, w: 352, h: 56, max: 34 }, ink, { weight: 700 }) + words(c, c.b.smallPrint, { x: 24, y: 556, w: 352, h: 24, max: 14, maxLines: 1 }, ink);
  },

  // The name runs up the side at full height.
  sideways(c, kit) {
    const { paper, ink, second } = surface(c), { p } = c, font = blockFont(c), left = c.style < 0.5;
    const upper = font !== "Pirata One", name = upper ? c.b.name.toUpperCase() : c.b.name;
    const { lines } = fit(name, { w: 560, h: 128, font, maxLines: 2, lead: 1 });
    const h = Math.min(134 / lines.length - 6, ...lines.map(l => naturalHeight(l, font, 560) * 1.9));
    const strip = `<g transform="translate(${left ? 0 : 246} 600) rotate(-90)">${rect(0, 0, 600, 154, p.foot)}${lines.map((l, i) => stretched(l, font, 20, 77 - (h * lines.length + 10 * (lines.length - 1)) / 2 + i * (h + 10), 560, h, i ? p.on : p.album)).join("")}</g>`;
    const x = left ? 154 : 0, col = { x: x + 18, w: 210, anchor: "start" };
    return kit.bg(c) + at(x + 123, 176, 0.98, kit.hero(c, c.icon), between(c, -8, 8)) + rect(x, 346, 246, 254, paper) +
      albumLine(c, { ...col, y: 358, h: 72, maxLines: 3 }, second) + words(c, c.b.date, { ...col, y: 438, h: 42 }, ink, { weight: 700 }) +
      words(c, c.b.venue, { ...col, y: 480, h: 40, max: 17 }, ink) + words(c, `Support: ${c.b.support}`, { ...col, y: 522, h: 34, max: 14 }, ink) +
      words(c, c.b.smallPrint, { ...col, y: 556, h: 32, max: 13 }, ink) + strip;
  },

  ticket(c, kit) {
    const { paper, ink, second, on } = surface(c), n = String(c.b.seed % 100000).padStart(5, "0");
    const seat = pick(["Row Z, seat broken", "Standing (leaning allowed)", "Restricted view of everything", "Seat 14, shared", "Row A, facing the wall", "Next to the speaker, sorry"], c.r);
    let x = 0, bars = "";
    while (x < 150) { const w = 1.5 + c.r() * 4; bars += `M${n1(x)} 0h${n1(w)}v34h-${n1(w)}z`; x += w + 1.5 + c.r() * 3; }
    const outline = "M34 22H366V424a16 16 0 0 0 0 32V578H34V456a16 16 0 0 0 0-32z";
    return kit.bg(c) + `<g transform="rotate(${n1(between(c, -4, 4))} 200 300)">${path(outline, c.p.k, 'opacity=".35" transform="translate(6 8)"')}${path(outline, paper)}` +
      path("M54 440H346", "none", `stroke="${ink}" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"`) +
      kit.title(on, { x: 48, y: 36, w: 304, h: 134 }) + `<defs><clipPath id="${c.id}pic"><rect x="50" y="180" width="300" height="136"/></clipPath></defs>` +
      rect(50, 180, 300, 136, c.p.bg2) + `<g clip-path="url(#${c.id}pic)">${at(200, c.b.art >= 4 ? 248 : 262, c.b.art >= 4 ? 0.62 : 1.1, drawArt(c.icon, c.p, 16, c.p.l) + drawArt(c.icon, c.p, 5), between(c, -10, 10))}</g>` +
      albumLine(c, { x: 50, y: 322, w: 300, h: 40, max: 24 }, second) + words(c, c.b.date, { x: 50, y: 364, w: 300, h: 26, max: 19, maxLines: 1 }, ink, { weight: 700 }) +
      words(c, c.b.venue, { x: 50, y: 390, w: 300, h: 24, max: 16, maxLines: 1 }, ink) +
      words(c, `Admit one. ${seat}.`, { x: 50, y: 462, w: 300, h: 24, max: 16, maxLines: 1 }, ink, { weight: 700 }) +
      words(c, `Support: ${c.b.support}`, { x: 50, y: 486, w: 300, h: 20, max: 14, maxLines: 1 }, ink) + words(c, c.b.smallPrint, { x: 50, y: 505, w: 300, h: 18, max: 13, maxLines: 1 }, ink) +
      at(54, 532, 1, path(bars, ink)) + words(c, `No. ${n}`, { x: 220, y: 532, w: 130, h: 34, max: 24, anchor: "end" }, second, { weight: 700 }) + "</g>";
  },

  // The debut album itself, with the record sliding out.
  sleeve(c, kit) {
    const { paper, ink, second } = surface(c), { p } = c, inner = { ...c, id: c.id + "v", layout: "pattern" };
    const cx = 268, cy = 176;
    return rect(0, 0, 400, 600, paper) + circle(cx, cy, 124, "#141416") +
      `<g fill="none" stroke="#fff" opacity=".16">${times(9, i => circle(cx, cy, 58 + i * 7, "none"))}</g>` +
      path(`M${cx} ${cy}L${cx + 118} ${cy - 38}A124 124 0 0 1 ${cx + 122} ${cy + 20}z`, "#fff", 'opacity=".12"') + circle(cx, cy, 44, p.a) + circle(cx, cy, 5, paper) +
      `<defs><clipPath id="${c.id}pic"><rect width="400" height="430"/></clipPath></defs>${rect(26, 36, 284, 290, p.k, 'opacity=".35"')}` +
      `<g transform="translate(20 28) scale(.71 .667)"><g clip-path="url(#${c.id}pic)">${kit.bg(inner)}</g></g>` +
      at(162, 236, c.b.art >= 4 && c.b.genre === "psych" ? 0.56 : 0.74, kit.hero(inner, c.icon), between(c, -8, 8)) + `<g transform="translate(20 28) scale(.71)">${c.b.genre === "psych" ? rect(0, 0, 400, 162, p.bg) : ""}${kit.title(inner, { x: 16, y: 10, w: 368, h: 142 })}</g>` +
      albumLine(c, { x: 22, y: 336, w: 356, h: 92, max: 50, anchor: "start" }, second) + rect(22, 438, 356, 3, ink) +
      words(c, `Album launch: ${c.b.date}`, { x: 22, y: 450, w: 356, h: 28, max: 20, maxLines: 1, anchor: "start" }, ink, { weight: 700 }) +
      words(c, c.b.venue, { x: 22, y: 478, w: 356, h: 26, max: 18, maxLines: 1, anchor: "start" }, ink) +
      words(c, `Support: ${c.b.support}`, { x: 22, y: 508, w: 356, h: 22, max: 15, maxLines: 1, anchor: "start" }, ink) + words(c, c.b.smallPrint, { x: 22, y: 530, w: 356, h: 20, max: 14, maxLines: 1, anchor: "start" }, ink) +
      [p.a, p.b, p.c, p.bg2].map((col, i) => rect(22 + i * 89, 566, 89, 12, col)).join("");
  },

  // A home-made demo tape.
  cassette(c, kit) {
    const { p } = c, turn = between(c, -9, 9), pen2 = { font: "'Permanent Marker', cursive", fill: "#1b1b22" };
    const reel = x => circle(x, 40, 23, "#f4f1ea") + times(6, i => `<g transform="translate(${x} 40) rotate(${i * 60})">${rect(-3, -23, 6, 10, "#1b1b22")}</g>`) + circle(x, 40, 23, "none", 'stroke="#1b1b22" stroke-width="3"');
    const tape = path("M-168-108H168Q178-108 178-98V104Q178 114 168 114H-168Q-178 114-178 104V-98Q-178-108-168-108z", p.k, 'stroke="#fff" stroke-width="3"') +
      rect(-158, -92, 316, 162, "#fffdf6", 'rx="6"') + rect(-158, -14, 316, 20, p.a) + rect(-158, 6, 316, 20, p.b) + rect(-158, 26, 316, 44, p.c) +
      rect(-86, 8, 172, 64, "#1b1b22", 'rx="32"') + reel(-52) + reel(52) + rect(-22, 26, 44, 28, "#6b4a35") +
      path("M-112 114L-100 82H100L112 114z", p.k, 'stroke="#fff" stroke-width="2"') + circle(-60, 100, 6, "#fff") + circle(60, 100, 6, "#fff") +
      block(c.b.name, { x: -148, y: -90, w: 296, h: 74, max: 46, maxLines: 2, lead: 1.1, ...pen2 });
    return kit.bg(c) + at(208, 246, 1, path("M-168-108H168Q178-108 178-98V104Q178 114 168 114H-168Q-178 114-178 104V-98Q-178-108-168-108z", p.k, 'opacity=".35"'), turn) +
      at(200, 236, 1, tape, turn) + at(c.style < 0.5 ? 72 : 328, 72, 0.5, drawArt(c.icon, p, 26, "#fff") + drawArt(c.icon, p, 7), between(c, -20, 20)) +
      at(c.style < 0.5 ? 270 : 130, 74, 1, rect(-104, -24, 208, 48, "#fffdf6") + block("Our demo. Please rewind.", { x: -96, y: -22, w: 192, h: 44, max: 20, maxLines: 1, ...pen2 }), between(c, -5, 5)) + standardFoot(c, kit);
  },

  // Noticeboard flyer with strips to tear off.
  tearoff(c, kit) {
    const { paper, ink, second, on } = surface(c), number = `07700 900${String(c.b.seed % 1000).padStart(3, "0")}`; // number range reserved for fiction
    const gone = new Set([Math.floor(c.r() * 8), Math.floor(c.r() * 8)]);
    const strips = times(8, i => {
      const x = 28 + i * 43;
      if (gone.has(i)) return path(`M${x} 470h43l-5 9l-7-4l-8 8l-9-6l-7 5z`, paper);
      return `<g transform="rotate(${n1(between(c, -2.5, 2.5))} ${x + 21} 470)">${rect(x + 0.8, 469, 41.4, 112, paper)}<g transform="translate(${x + 21} 525) rotate(-90)">${block("Ring Gary", { x: -50, y: -17, w: 100, h: 17, max: 14, maxLines: 1, font: kit.body, weight: 700, fill: ink })}${block(number, { x: -50, y: 0, w: 100, h: 17, max: 14, maxLines: 1, font: kit.body, fill: ink })}</g></g>`;
    });
    return kit.bg(c) + rect(34, 30, 344, 446, c.p.k, 'opacity=".3"') + strips + rect(28, 22, 344, 449, paper) +
      kit.title(on, { x: 40, y: 46, w: 320, h: 136 }) + at(200, 252, 0.6, drawArt(c.icon, c.p, 5), between(c, -8, 8)) +
      albumLine(c, { x: 44, y: 322, w: 312, h: 46, max: 26 }, second) + words(c, c.b.date, { x: 44, y: 370, w: 312, h: 28, max: 20, maxLines: 1 }, ink, { weight: 700 }) +
      words(c, c.b.venue, { x: 44, y: 397, w: 312, h: 24, max: 17, maxLines: 1 }, ink) + words(c, `Support: ${c.b.support}`, { x: 44, y: 422, w: 312, h: 20, max: 14, maxLines: 1 }, ink) +
      words(c, c.b.smallPrint, { x: 44, y: 442, w: 312, h: 19, max: 13, maxLines: 1 }, ink) +
      circle(203, 34, 10, c.p.k, 'opacity=".4"') + circle(200, 30, 10, c.p.a, `stroke="${c.p.k}" stroke-width="2"`) + circle(197, 27, 3, "#fff");
  },

  // Tour shirt from the merch table.
  tee(c, kit) {
    const { p } = c, { paper, on } = surface(c), print = { ...on, layout: "tee" };
    const shirt = "M138 34L52 66L4 158L66 190L88 160V424H312V160L334 190L396 158L348 66L262 34Q200 78 138 34z";
    return kit.bg(c) + path(shirt, p.k, 'opacity=".35" transform="translate(6 8)"') + path(shirt, paper, `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) +
      path("M138 34Q200 78 262 34L272 38Q200 98 128 38zM88 160L94 120M312 160L306 120", "none", `stroke="${contrast(p.k, paper) > 3 ? p.k : p.on}" stroke-width="2" opacity=".6"`) +
      kit.title(print, { x: 98, y: 98, w: 204, h: 112 }) + at(200, 300, 0.78, kit.hero(print, c.icon)) + standardFoot(c, kit);
  },

  // Set list taped to the stage floor.
  setlist(c, kit) {
    const { p } = c, hand = { font: "'Permanent Marker', cursive", maxLines: 1, anchor: "start" }, ink = "#1b1b22";
    const page = { ...c, p: { ...p, bg: "#fffdf6", ink: contrast(p.ink, "#fffdf6") > 3 || c.b.genre === "euro" ? p.ink : p.k } }, box = { x: 46, y: 46, w: 308, h: 116 };
    const name = c.b.genre === "synth" ? title(page, box, { fill: p.k }) : kit.title(page, box); // chrome lettering needs a dark background
    const songs = (c.b.songs || []).slice(0, 6), cut = Math.floor(c.r() * 5);
    const tape = (x, y, t) => at(x, y, 1, rect(-38, -13, 76, 26, p.a, 'opacity=".92"'), t);
    const list = songs.map((s, i) => {
      const o = { ...hand, x: 60, y: 176 + i * 34, w: 282, h: 32, max: 23, fill: ink }, { size } = fit(s, o);
      return block(s, o) + (i === cut ? path(`M54 ${193 + i * 34}q${n1(measure(s, o) * size / 2)} -7 ${n1(measure(s, o) * size + 12)} 2`, "none", `stroke="${ink}" stroke-width="4" stroke-linecap="round"`) : "");
    }).join("");
    return rect(0, 0, 400, 600, p.foot) + `<g stroke="${p.on}" opacity=".14">${path(times(8, i => `M${i * 56 + 10} 0V600`))}</g>` +
      `<g transform="rotate(${n1(between(c, -2.5, 2.5))} 200 290)">${rect(40, 32, 330, 530, "#000", 'opacity=".35"')}${rect(34, 26, 332, 530, "#fffdf6")}` +
      circle(306, 344, 44, "none", 'stroke="#a9713a" stroke-width="5" opacity=".28"') + name + list +
      block("Encore (if anyone's left)", { ...hand, x: 60, y: 384, w: 250, h: 26, max: 17, fill: ink }) +
      rect(54, 420, 292, 2, ink) + block(`Flog the album! “${c.b.album}”`, { ...hand, x: 54, y: 428, w: 292, h: 40, max: 19, maxLines: 2, fill: ink }) +
      block(`${c.b.date}. ${c.b.venue}.`, { font: kit.body, x: 54, y: 470, w: 292, h: 40, max: 16, maxLines: 2, anchor: "start", weight: 700, fill: ink }) +
      block(`Support: ${c.b.support}. ${c.b.smallPrint}`, { font: kit.body, x: 54, y: 510, w: 292, h: 36, max: 13, maxLines: 2, anchor: "start", fill: ink }) +
      tape(48, 32, -42) + tape(352, 32, 42) + tape(48, 552, 42) + tape(352, 552, -42) + "</g>" + at(330, 398, 0.3, drawArt(c.plain, p, 24, "#fff") + drawArt(c.plain, p, 7), 12);
  }
};

const ALL_LAYOUTS = [...Object.keys(LAYOUTS), ...Object.keys(OBJECTS)];

// Everything about a poster that's decided by the band's seed.
function posterPlan(b) {
  const r = seeded(b.seed), kit = KITS[b.genre];
  const p = pick(kit.palettes, r), font = pick(kit.fonts, r), drawn = pick(b.art === 2 ? Object.keys(LAYOUTS) : b.art >= 8 ? layoutsFor(b.genre, b.art) : b.art >= 6 ? ART_6_LAYOUTS : OLDER_LAYOUTS, r), layout = b.layout || drawn, style = r();
  const found = [...new Set([...artFor(b.name), ...artFor(b.album)])];
  const icon = found[0] || pick(kit.icons, r);
  const extra = found[1] || pick(kit.icons.filter(i => i !== icon), r);
  const align = pick(["start", "end", "middle"], r);
  const neon = pick([p.a, p.c, p.b], r);
  const combined = b.art >= 4 ? makeCombo(b, icon, found, kit.icons) : icon;
  return { b, r, p, font, layout, style, icon: combined, plain: icon, extra, align, neon, top: b.art === 2 ? 46 : 24 };
}
function posterFonts(b) {
  const { font, layout } = posterPlan(b);
  const fonts = [font];
  if (b.art >= 8) fonts.push(PRINT_FONTS[b.genre], ...(NEW_FONTS[layout] || []), ...realNeeds(b, posterPlan(b)));
  if (layout === "setlist" || layout === "cassette") fonts.push("Permanent Marker");
  if (layout === "bill" || layout === "sideways") fonts.push(...{ "Mr Dafoe": ["Racing Sans One"], Pacifico: ["Lilita One"] }[font] || []);
  if (layout === "misprint" || (b.art >= 8 && ["label", "newsletter", "cereal", "letters"].includes(layout))) fonts.push(...{ "Mr Dafoe": ["Racing Sans One"], Pacifico: ["Lilita One"] }[font] || []);
  if (b.genre === "punk") fonts.push("Anton", "Permanent Marker"); // cut-out letters use both
  if (b.genre === "punk" && b.art >= 8) fonts.push("Abril Fatface", "Russo One");
  const wear = wearFor(b, layout);
  if (layout === "missing" || wear.sticker) fonts.push("Anton");
  if (wear.scribble) fonts.push("Permanent Marker");
  return [...new Set(fonts)];
}

const drawPoster = (b, id) => addWear(b, posterPlan(b).layout, id, drawSheet(b, id));
function drawSheet(b, id) {
  const c = { ...posterPlan(b), id }, kit = { ...KITS[b.genre], body: bodyFor(b) }, { p } = c;
  if (b.art >= 8 && NEW_DESIGNS[c.layout]) return NEW_DESIGNS[c.layout](c, kit);
  if (OBJECTS[c.layout]) return OBJECTS[c.layout](c, kit);
  const anchor = b.genre === "jazz" ? c.align : "middle";
  return kit.bg(c) + LAYOUTS[c.layout](c, kit) + kit.foot(c) +
    block(b.album, { x: 26, y: 442, w: 348, h: 50, max: 30, maxLines: 2, anchor, font: `'${c.font}', ${kit.body}`, fill: p.album }) +
    details(b, { font: kit.body, fill: p.on, y: 496, anchor });
}

// Page colours to go with the poster: background, text, button, button text, button font.
function posterTheme(b) {
  const { p, font } = posterPlan(b);
  return [p.foot, p.on, p.album, p.foot, `'${font}', sans-serif`];
}
