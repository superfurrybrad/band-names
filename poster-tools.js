"use strict";

/* ---------- Random helpers ---------- */
const pick = (list, r = Math.random) => list[Math.floor(r() * list.length)];

// Seeded, so a saved band always gets exactly the same poster back.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---------- Lettering ----------
   Phones have different fonts, so text is measured and sized to fit its box. */
const FONTS = {
  gothic: "Copperplate, 'Noto Serif', Didot, 'Times New Roman', serif",
  hand: "Cochin, Baskerville, 'Noto Serif', Georgia, serif",
  wide: "'Avenir Next', Futura, Roboto, 'Helvetica Neue', Arial, sans-serif",
  condensed: "'Avenir Next Condensed', 'HelveticaNeue-CondensedBold', 'sans-serif-condensed', 'Roboto Condensed', 'Arial Narrow', Arial, sans-serif",
  round: "'Arial Rounded MT Bold', 'Chalkboard SE', Nunito, Roboto, Arial, sans-serif",
  groovy: "'Cooper Black', 'Marker Felt', Georgia, 'Noto Serif', serif",
  typewriter: "'American Typewriter', 'Courier New', 'Droid Sans Mono', monospace"
};

// Fonts in the fonts folder, used by posters.js.
const POSTER_FONTS = {
  "Pirata One": "pirata-one", "IM Fell English": "im-fell-english", "Caveat Brush": "caveat-brush",
  "Mr Dafoe": "mr-dafoe", "Racing Sans One": "racing-sans-one", "Permanent Marker": "permanent-marker",
  Anton: "anton", Shrikhand: "shrikhand", "Spicy Rice": "spicy-rice", "Abril Fatface": "abril-fatface",
  Righteous: "righteous", "Lilita One": "lilita-one", Pacifico: "pacifico", "Russo One": "russo-one", Bungee: "bungee",
  Texturina: "texturina", Vollkorn: "vollkorn", Oxanium: "oxanium", "Special Elite": "special-elite", Gluten: "gluten", Jost: "jost", Fredoka: "fredoka", "Exo 2": "exo-2"
};
// The small print on newer posters (art 8 on). Each comes in every weight, apart from the typewriter.
const PRINT_FONTS = { doom: "Texturina", folk: "Vollkorn", synth: "Oxanium", punk: "Special Elite", psych: "Gluten", jazz: "Jost", boyband: "Fredoka", euro: "Exo 2" };
const weightsOf = name => (Object.values(PRINT_FONTS).includes(name) && name !== "Special Elite" ? "100 900" : "normal");
const readyFonts = new Set();
const fontLoads = {};
// Photographs (names start "photo:") are kept as text inside the poster, so its picture can be saved too.
const PHOTOS = {};
function loadPhoto(name) {
  const file = `photos/${name.slice(6)}.webp`;
  return fontLoads[name] ??= fetch(file).then(r => r.status === 200 ? r.blob() : Promise.reject()).then(blob => new Promise((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result);
    reader.onerror = fail;
    reader.readAsDataURL(blob);
  })).catch(() => location.protocol === "file:" ? file : "") // opened as a file, so it can be shown but not read
    .then(data => {
      if (!data) return void delete fontLoads[name]; // no signal: the poster uses a drawing, and tries again next time
      PHOTOS[name.slice(6)] = data;
      readyFonts.add(name);
    });
}
function loadFont(name) {
  if (name.startsWith("photo:")) return loadPhoto(name);
  return fontLoads[name] ??= new FontFace(name, `url(fonts/${POSTER_FONTS[name]}.woff2)`, { weight: weightsOf(name) }).load()
    .then(face => { document.fonts.add(face); })
    .catch(() => {}) // missing font: the phone's own font is used instead
    .then(() => { readyFonts.add(name); });
}

// Lettering is measured, so fonts must arrive before drawing. Draws straight away if
// they're here already, or after 1.5s with stand-in fonts and again when they turn up.
const withFonts = (bands, draw) => withFontNames(bands.filter(b => b.art >= 2).flatMap(b => posterFonts(b)), draw);
function withFontNames(names, draw) {
  const needed = [...new Set(names)].filter(f => !readyFonts.has(f));
  if (!needed.length) return draw();
  const timer = setTimeout(draw, 1500);
  Promise.all(needed.map(loadFont)).then(() => { clearTimeout(timer); draw(); });
}

const pen = document.createElement("canvas").getContext("2d");

function measure(text, o) {
  pen.font = `${o.style || "normal"} ${o.weight || 400} 100px ${o.font}`;
  return pen.measureText(text).width / 100 + (o.spacing || 0) * text.length;
}

// Every way of splitting words into n lines.
function splits(words, n) {
  if (n === 1) return [[words.join(" ")]];
  const out = [];
  for (let i = 1; i <= words.length - n + 1; i++) {
    for (const rest of splits(words.slice(i), n - 1)) out.push([words.slice(0, i).join(" "), ...rest]);
  }
  return out;
}

function fit(text, o) {
  const words = (o.upper ? text.toUpperCase() : text).split(" ");
  const lead = o.lead || 1.05;
  let best = { size: 0, widest: 0 };
  for (let n = 1; n <= Math.min(words.length, o.maxLines || 4); n++) {
    for (const lines of splits(words, n)) {
      const widest = Math.max(...lines.map(l => (o.width ? o.width(l) : measure(l, o))));
      const size = Math.min(o.max || 200, o.w / widest, o.h / (n * lead));
      // Biggest lettering wins; on a tie, prefer the more even line breaks.
      const tie = Math.abs(size - best.size) <= 0.01 && lines.length === best.lines.length;
      if (size > best.size + 0.01 || (tie && widest < best.widest)) best = { size, lines, widest };
    }
  }
  return { ...best, step: best.size * lead };
}

// Draws text centred vertically in the box x, y, w, h.
function block(text, o) {
  const { size, lines, step } = fit(text, o);
  const anchor = o.anchor || "middle";
  const x = anchor === "middle" ? o.x + o.w / 2 : anchor === "end" ? o.x + o.w : o.x;
  const top = o.y + (o.h - step * lines.length) / 2;
  return `<g font-family="${o.font}" font-size="${size.toFixed(2)}" font-weight="${o.weight || 400}"
    font-style="${o.style || "normal"}" letter-spacing="${((o.spacing || 0) * size).toFixed(2)}"
    text-anchor="${anchor}" fill="${o.fill}" ${o.attrs || ""}>` +
    lines.map((l, i) => `<text x="${x}" y="${(top + step * i + step / 2 + size * 0.35).toFixed(1)}">${esc(l)}</text>`).join("") + "</g>";
}

// Venue, date, support and small print in the bottom strip of the poster.
function details(b, o) {
  const base = { x: 24, w: 352, maxLines: 1, ...o };
  const y = o.y || 494;
  return block(b.date, { ...base, y, h: 24, max: 20, weight: 700 }) +
    block(b.venue, { ...base, y: y + 24, h: 22, max: 17, weight: 700 }) +
    block(`Support: ${b.support}`, { ...base, y: y + 46, h: 20, max: 15 }) +
    block(b.smallPrint, { ...base, y: y + 67, h: 18, max: 13 });
}

/* ---------- Poster to picture ----------
   A picture can't use the page's fonts, so the ones it needs are packed inside it. */
const packedFonts = {};
function packFont(name) {
  return packedFonts[name] ??= fetch(`fonts/${POSTER_FONTS[name]}.woff2`).then(r => {
    if (!r.ok) throw new Error("font");
    return r.blob();
  }).then(blob => new Promise((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(`@font-face{font-family:"${name}";src:url(${reader.result.replace(/^data:[^;,]*/, "data:font/woff2")}) format("woff2");font-weight:${weightsOf(name)}}`);
    reader.onerror = fail;
    reader.readAsDataURL(blob);
  })).catch(e => { delete packedFonts[name]; throw e; });
}

async function posterPicture(band, width) {
  await new Promise(done => withFonts([band], done));
  return sheetPicture(posterSVG(band), width);
}
async function sheetPicture(drawing, width = 1200) {
  const holder = document.createElement("div");
  holder.innerHTML = drawing;
  const svg = holder.firstChild, height = width * 1.5;
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  const used = Object.keys(POSTER_FONTS).filter(f => holder.innerHTML.includes(f));
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = (await Promise.all(used.map(packFont))).join("");
  svg.prepend(style);

  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const paint = canvas.getContext("2d");
  // iPhones can miss the fonts on the first go, so draw once, wait, then draw properly.
  paint.drawImage(image, 0, 0, width, height);
  await new Promise(done => setTimeout(done, 300));
  paint.fillStyle = "#d99f33"; // the wall, behind any torn corners
  paint.fillRect(0, 0, width, height);
  paint.drawImage(image, 0, 0, width, height);
  return new Promise((done, fail) => canvas.toBlob(b => (b ? done(b) : fail(new Error("picture"))), "image/png"));
}
