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
  const seed = Math.floor(Math.random() * 2 ** 31);
  return {
    id: `${Date.now()}-${seed}`, seed, genre, name, support,
    album: fill(pick(albums), GENRES[genre], used),
    venue: pick(GIG.venues), date: pick(GIG.dates), smallPrint: pick(GIG.smallPrint)
  };
}

/* ---------- Poster lettering ----------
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

/* ---------- Poster styles ----------
   Each draws on a 400 x 600 sheet. r = seeded random, id = unique prefix for gradients. */
const STYLES = {
  doom: {
    theme: ["#0c0b0e", "#e4decf", "#e4decf", "#0c0b0e", FONTS.gothic],
    draw(b, r, id) {
      const ink = "#e4decf";
      const moonX = 90 + r() * 220;
      const ridge = (base, height, fill) => {
        let d = `M0 600V${base}`;
        for (let x = 0; x <= 400; x += 12 + r() * 18) d += `L${x.toFixed(0)} ${(base - r() * height).toFixed(0)}`;
        return `<path d="${d}L400 ${base}V600z" fill="${fill}"/>`;
      };
      const spire = (x, w, top) => `<path d="M${x - w} 480V${top + 70}L${x} ${top}L${x + w} ${top + 70}V480z"/><path d="M${x} ${top - 16}V${top + 6}M${x - 6} ${top - 8}h12" stroke="#17151b" stroke-width="2.500"/>`;
      const cx = 80 + r() * 240;
      const nameBox = { x: 22, y: 70, w: 356, h: 144, font: FONTS.gothic, weight: 900, upper: true, lead: 1 };
      const { size, lines, step } = fit(b.name, nameBox);
      const half = i => measure(lines.at(i), nameBox) * size / 2 - 8;
      // Spikes grow out of the top and bottom lines of the name.
      const spikes = times(34, i => {
        const up = i % 2 === 0, len = 16 + r() * (up ? 22 : 44);
        const x = 200 + (r() * 2 - 1) * half(up ? 0 : -1);
        const y = 142 + (up ? -1 : 1) * (step * lines.length / 2 - size * 0.2);
        const tip = up ? Math.max(38, y - size * 0.1 - len) : y + size * 0.1 + len;
        return `<path d="M${x - 3} ${y}L${x + (x - 200) * 0.12} ${tip}L${x + 3} ${y}z"/>`;
      });
      return `<defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#0c0b0e"/><stop offset=".75" stop-color="#4b4a55"/></linearGradient></defs>
        <rect width="400" height="600" fill="url(#${id}s)"/>
        <circle cx="${moonX}" cy="300" r="66" fill="#a9a59b"/><circle cx="${moonX}" cy="300" r="80" fill="none" stroke="#a9a59b" opacity=".4"/>
        ${ridge(400, 70, "#33313a")}
        <g fill="#17151b">${spire(cx, 20, 270)}${spire(cx - 38, 14, 325)}${spire(cx + 38, 14, 325)}</g>
        ${ridge(470, 60, "#0c0b0e")}
        <g stroke="${ink}" opacity=".2">${times(70, () => { const x = r() * 420, y = r() * 480; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l-5 24"/>`; })}</g>
        <g fill="${ink}">${spikes}</g>
        ${block(b.name, { ...nameBox, fill: ink, attrs: 'stroke="#0c0b0e" stroke-width="5" paint-order="stroke"' })}
        ${block(GENRES.doom.label, { x: 30, y: 10, w: 340, h: 22, max: 16, font: FONTS.gothic, spacing: 0.2, upper: true, fill: ink })}
        ${block(`“${b.album}”`, { x: 40, y: 424, w: 320, h: 54, max: 26, maxLines: 2, font: FONTS.gothic, style: "italic", fill: ink, attrs: 'stroke="#0c0b0e" stroke-width="4" paint-order="stroke"' })}
        ${details(b, { font: FONTS.gothic, fill: "#cfc9bb" })}`;
    }
  },

  folk: {
    theme: ["#e9dfc6", "#3a3323", "#4d6136", "#fffaf0", FONTS.hand],
    draw(b, r) {
      const greens = ["#4d6136", "#7a8a4a", "#a9713a", "#66774a"];
      const leaf = (x, y, angle, s, c) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(0)}) scale(${s.toFixed(2)})" d="M0 0C8-14 26-14 36 0C26 12 8 12 0 0M0 0H28" fill="${c}" stroke="#3a3323" stroke-width="1.200"/>`;
      const branch = (x, dir) => `<path d="M${x} 480C${x - dir * 14} 330 ${x + dir * 12} 180 ${x} 40" fill="none" stroke="#3a3323" stroke-width="2"/>` +
        times(15, i => leaf(x + dir * Math.sin(i / 2.4) * -5, 465 - i * 29, (i % 2 ? -35 : -145) + (r() - 0.5) * 30, 0.55 + r() * 0.35, pick(greens, r)));
      const objects = [
        `<path d="M-46-6C-50 40-14 54 0 86C14 54 50 40 46-6C36-34-36-34-46-6z" fill="#efe6d6"/><path d="M-46-6C-36-34 36-34 46-6C48 12 30 20 0 18S-48 12-46-6z" fill="#96527a"/><path d="M0-26C-6-54-34-52-40-78C-14-78-2-60 0-26C2-62 10-78 0-98C22-84 18-56 6-26C16-52 34-52 46-70C46-46 26-36 0-26z" fill="#7a8a4a"/><path d="M-26 34h14M10 44h14M-10 58h12" fill="none"/>`,
        `<path d="M-60 70V-14L0-56L60-14V70z" fill="#a9713a"/><path d="M-72-6L0-60L72-6" fill="none" stroke-width="7"/><path d="M-18 70V14H18V70z" fill="#4d6136"/><path d="M-40 70V-20M-29 70V-28M29 70V-28M40 70V-20M50 70V-14"/><circle cx="11" cy="42" r="2.500" fill="#3a3323"/>`,
        `<path d="M-40-30H34V34Q34 60 8 60H-14Q-40 60-40 34z" fill="#c98b4b"/><path d="M34-14C68-20 68 34 34 30" fill="none" stroke-width="7"/><path d="M-40-8H34M-40 0H34" /><path d="M-20-44c-10-14 10-18 0-34M6-44c-10-14 10-18 0-34" fill="none"/>`
      ];
      return `<rect width="400" height="600" fill="#f6eeda"/>
        ${times(60, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 600).toFixed(0)}" r="${(0.5 + r()).toFixed(1)}" fill="#b9a67c" opacity=".5"/>`)}
        ${branch(34, 1)}${branch(366, -1)}
        ${block("An evening of " + GENRES.folk.label.toLowerCase(), { x: 70, y: 34, w: 260, h: 26, max: 19, maxLines: 1, font: FONTS.hand, style: "italic", fill: "#5a5038" })}
        ${block(b.name, { x: 68, y: 66, w: 264, h: 164, max: 72, font: FONTS.hand, weight: 700, fill: "#3a3323" })}
        <g transform="translate(200 332) scale(.85) rotate(${((r() - 0.5) * 14).toFixed(1)})" stroke="#3a3323" stroke-width="2.200" stroke-linejoin="round">${pick(objects, r)}</g>
        ${block(b.album, { x: 72, y: 418, w: 256, h: 60, max: 27, maxLines: 2, font: FONTS.hand, style: "italic", fill: "#8a3f2a" })}
        <path d="M70 488q16-6 32 0t32 0t32 0t32 0t32 0t32 0t32 0t32 0" fill="none" stroke="#3a3323"/>
        ${details(b, { font: FONTS.hand, fill: "#3a3323", y: 498 })}`;
    }
  },

  synth: {
    theme: ["#1a0b3b", "#ffe3fb", "#ff3fa4", "#1a0b3b", FONTS.wide],
    draw(b, r, id) {
      const horizon = 390, sx = 130 + r() * 140;
      const palm = (x, s) => `<g transform="translate(${x} 392) scale(${s} 1)" stroke="#12062c" fill="none" stroke-width="7" stroke-linecap="round"><path d="M0 0C4-50 0-90 12-140"/><path d="M12-140C-10-160-34-150-44-126M12-140C-6-140-22-126-26-104M12-140C30-164 56-154 64-128M12-140C34-138 44-122 44-102M12-140C14-160 26-172 42-172"/></g>`;
      const peaks = times(9, i => `L${i * 50} ${horizon - (i % 2 ? 24 + r() * 46 : r() * 14)}`);
      return `<defs>
          <linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#1a0b3b"/><stop offset="1" stop-color="#8c1d8f"/></linearGradient>
          <linearGradient id="${id}u" x2="0" y2="1"><stop stop-color="#ffd84a"/><stop offset="1" stop-color="#ff3fa4"/></linearGradient>
          <linearGradient id="${id}t" x2="0" y2="1"><stop offset=".1" stop-color="#fff"/><stop offset=".5" stop-color="#63e8ff"/><stop offset=".55" stop-color="#ff7ad0"/><stop offset="1" stop-color="#ffe3fb"/></linearGradient>
          <clipPath id="${id}c"><rect y="${horizon}" width="400" height="210"/></clipPath>
        </defs>
        <rect width="400" height="600" fill="url(#${id}s)"/>
        ${times(40, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 240).toFixed(0)}" r="${(0.6 + r()).toFixed(1)}" fill="#fff"/>`)}
        <circle cx="${sx}" cy="318" r="98" fill="url(#${id}u)"/>
        ${times(6, i => `<rect x="${sx - 100}" y="${308 + i * 14}" width="200" height="${2 + i * 1.6}" fill="#751a83"/>`)}
        <path d="M0 ${horizon}${peaks}L400 ${horizon}z" fill="#1a0b3b" stroke="#63e8ff" stroke-width="2"/>
        ${r() < 0.6 ? palm(46, 1) + palm(356, -1) : ""}
        <rect y="${horizon}" width="400" height="210" fill="#12062c"/>
        <g clip-path="url(#${id}c)" stroke="#ff3fa4" stroke-width="1.500" opacity=".55">
          ${times(25, i => `<path d="M200 ${horizon - 20}L${(i - 12) * 90 + 200} 600"/>`)}
          ${times(10, i => `<path d="M0 ${horizon + i * i * 2.6}H400"/>`)}
        </g>
        <g transform="translate(24 0) skewX(-8)">${block(b.name, { x: 24, y: 52, w: 340, h: 150, max: 84, font: FONTS.wide, weight: 900, upper: true, fill: `url(#${id}t)`, lead: 1.02, attrs: 'stroke="#1a0b3b" stroke-width="5" paint-order="stroke"' })}</g>
        ${block(GENRES.synth.label, { x: 30, y: 20, w: 340, h: 24, max: 16, font: FONTS.wide, weight: 700, spacing: 0.3, upper: true, fill: "#63e8ff" })}
        <rect y="410" width="400" height="190" fill="#12062c" opacity=".72"/>
        ${block(b.album, { x: 26, y: 418, w: 348, h: 62, max: 32, maxLines: 2, font: FONTS.wide, weight: 700, style: "italic", fill: "#ffd84a" })}
        ${details(b, { font: FONTS.wide, fill: "#ffe3fb" })}`;
    }
  },

  punk: {
    theme: ["#111111", "#ffffff", "#fff000", "#111111", FONTS.typewriter],
    draw(b, r, id) {
      const loud = pick(["#fff000", "#ff5fa8", "#7dff4d"], r);
      const faces = [FONTS.condensed, FONTS.typewriter, "Georgia, 'Noto Serif', serif", FONTS.wide];
      const box = { w: 364, h: 190, max: 92, lead: 1.16, upper: true, width: l => l.length * 0.84 };
      const { size, lines, step } = fit(b.name, box);
      const cell = size * 0.84;
      const letters = lines.map((line, row) => [...line].map((ch, i) => {
        if (ch === " ") return "";
        const cx = 200 + (i - (line.length - 1) / 2) * cell;
        const cy = 135 + (row - (lines.length - 1) / 2) * step;
        const [paper, ink] = pick([["#fff", "#111"], ["#111", "#fff"], [loud, "#111"], ["#d6d6d6", "#111"]], r);
        const w = cell * (0.92 + r() * 0.12), h = size * (0.96 + r() * 0.14);
        return `<g transform="translate(${cx.toFixed(1)} ${(cy + (r() - 0.5) * size * 0.1).toFixed(1)}) rotate(${((r() - 0.5) * 14).toFixed(1)})">
          <path d="M${-w / 2} ${-h / 2}L${w / 2} ${-h / 2 + r() * 4}L${w / 2 - r() * 3} ${h / 2}L${-w / 2 + r() * 3} ${h / 2 - r() * 4}z" fill="${paper}" stroke="#111"/>
          <text y="${size * 0.28}" text-anchor="middle" font-family="${pick(faces, r)}" font-weight="900" font-size="${size * 0.78}" fill="${ink}">${esc(ch)}</text></g>`;
      }).join("")).join("");
      const objects = [
        `<path d="M-58-60H58L46 90H-46z"/><path d="M-68-78H60Q72-78 72-62H-68z"/><path d="M-28-40L-22 74M0-40V74M28-40L22 74" stroke="#fff" stroke-width="5"/><circle cx="-38" cy="92" r="14"/><circle cx="38" cy="92" r="14"/>`,
        `<path d="M-14-88H14L52 82H-52z"/><path d="M-80 82H80V102H-80z"/><path d="M-26-34H26L34 0H-34zM-41 34H41L48 64H-48z" fill="#fff"/>`,
        `<path d="M-24-88H22V20Q30 44 74 50Q92 56 84 84H-24Q-40 40-24-88z"/><path d="M-30-66H22M-30-50H22" stroke="#fff" stroke-width="6"/><path d="M58 52Q52 68 62 84M-22 52Q0 56 2 84" fill="none" stroke="#fff" stroke-width="4"/>`
      ];
      return `<defs><pattern id="${id}d" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="4" cy="4" r="2.200" fill="#111"/></pattern></defs>
        <rect width="400" height="600" fill="#ececec"/>
        <path d="M0 ${230 + r() * 40}L400 ${190 + r() * 50}V470L0 ${440 + r() * 40}z" fill="${loud}"/>
        <circle cx="${120 + r() * 160}" cy="330" r="118" fill="url(#${id}d)" opacity=".55"/>
        <g transform="translate(200 334) rotate(${((r() - 0.5) * 30).toFixed(1)})" fill="#111">${pick(objects, r)}</g>
        ${times(110, () => `<rect x="${(r() * 400).toFixed(0)}" y="${(r() * 600).toFixed(0)}" width="${(0.8 + r() * 2).toFixed(1)}" height="${(0.8 + r() * 2).toFixed(1)}" fill="#111" opacity=".6"/>`)}
        ${letters}
        <g transform="rotate(-3 90 24)"><rect x="12" y="8" width="104" height="28" fill="#111"/>${block(GENRES.punk.label, { x: 18, y: 10, w: 92, h: 24, max: 20, font: FONTS.typewriter, weight: 700, upper: true, fill: "#fff" })}</g>
        <g transform="rotate(${(-3 + r() * 5).toFixed(1)} 200 456)"><rect x="24" y="430" width="352" height="54" fill="#fff" stroke="#111" stroke-width="2"/>
        ${block(b.album, { x: 34, y: 432, w: 332, h: 50, max: 28, maxLines: 2, font: FONTS.typewriter, weight: 700, fill: "#111" })}</g>
        <rect y="494" width="400" height="106" fill="#ececec"/>
        ${details(b, { font: FONTS.typewriter, fill: "#111", y: 502 })}`;
    }
  },

  psych: {
    theme: ["#4a0d4f", "#ffd9a0", "#ff7a1a", "#2c0630", FONTS.groovy],
    draw(b, r, id) {
      const colours = pick([["#ff7a1a", "#e01f6b", "#ffc21a", "#7a1fa0"], ["#ffc21a", "#0f9b8e", "#ff5a36", "#5b1a86"], ["#ff6fae", "#f7b500", "#d4371c", "#1f7a5c"]], r);
      const lobes = 6 + Math.floor(r() * 5), phase = r() * 6;
      const blob = radius => {
        let d = "";
        for (let a = 0; a <= 120; a++) {
          const t = a / 120 * Math.PI * 2;
          const q = radius * (1 + 0.1 * Math.sin(lobes * t + phase + radius / 60));
          d += `${a ? "L" : "M"}${(200 + q * Math.cos(t)).toFixed(1)} ${(338 + q * Math.sin(t)).toFixed(1)}`;
        }
        return d + "z";
      };
      const rings = times(15, i => `<path d="${blob(500 - i * 31)}" fill="${colours[i % 4]}"/>`);
      const centre = pick([
        `<path d="M-74 0Q0-66 74 0Q0 66-74 0z" fill="#fff3dc"/><circle r="29" fill="#0f7a8e"/><circle r="13" fill="#2c0630"/><circle cx="7" cy="-8" r="5" fill="#fff"/>`,
        `<path d="M-20 0Q-10 40-26 62H26Q10 40 20 0z" fill="#fff3dc"/><path d="M-72 6Q-62-62 0-62T72 6Q0 26-72 6z" fill="#d4371c"/><circle cx="-30" cy="-18" r="11" fill="#fff3dc"/><circle cx="8" cy="-36" r="10" fill="#fff3dc"/><circle cx="38" cy="-8" r="9" fill="#fff3dc"/>`,
        `${times(12, i => `<path transform="rotate(${i * 30})" d="M-10-40L0-72L10-40z" fill="#fff3dc"/>`)}<circle r="44" fill="#ffc21a"/><path d="M-20-8q6-9 12 0M8-8q6-9 12 0M-20 12Q0 34 20 12" fill="none"/>`
      ], r);
      // Name is set along wavy lines.
      const o = { w: 318, h: 142, max: 70, font: FONTS.groovy, weight: 900, lead: 1.12 };
      const { size, lines, step } = fit(b.name, o);
      const wave = pick([-1, 1], r) * Math.min(14, size * 0.3);
      const name = lines.map((l, i) => {
        const y = 64 + (o.h - step * lines.length) / 2 + step * i + step / 2 + size * 0.35;
        const half = measure(l, o) * size / 2 + 12; // one full wave per line
        const bend = Math.sign(wave) * Math.min(Math.abs(wave), half * 0.12); // gentler on short lines
        return `<path id="${id}w${i}" d="M${200 - half} ${y}Q${200 - half / 2} ${y - bend * 2} 200 ${y}T${200 + half} ${y}" fill="none"/><text><textPath href="#${id}w${i}" startOffset="50%">${esc(l)}</textPath></text>`;
      }).join("");
      return `<rect width="400" height="600" fill="${colours[3]}"/>${rings}
        <g transform="translate(200 338) scale(1.050)" stroke="#2c0630" stroke-width="3" stroke-linejoin="round">${centre}</g>
        <path d="M0 0H400V${wave > 0 ? 240 : 252}Q300 ${246 - wave * 1.6} 200 246T0 246z" fill="#2c0630"/>
        <g font-family="${FONTS.groovy}" font-size="${size}" font-weight="900" text-anchor="middle" fill="#ffd9a0">${name}</g>
        ${block(GENRES.psych.label, { x: 30, y: 16, w: 340, h: 26, max: 19, font: FONTS.groovy, weight: 700, spacing: 0.08, fill: "#ffc21a" })}
        <path d="M0 430Q100 410 200 430T400 430V600H0z" fill="#2c0630"/>
        ${block(b.album, { x: 28, y: 441, w: 344, h: 54, max: 29, maxLines: 2, font: FONTS.groovy, weight: 700, fill: "#ffc21a" })}
        ${details(b, { font: FONTS.groovy, fill: "#ffd9a0", y: 498 })}`;
    }
  },

  jazz: {
    theme: ["#17414a", "#f3ead6", "#e8a52b", "#17252a", FONTS.wide],
    draw(b, r) {
      const cols = ["#17414a", "#e8a52b", "#c8492b", "#6fa79b"];
      const left = r() < 0.5, anchor = left ? "start" : "end";
      const shapes = times(5, i => {
        const x = 50 + r() * 300, y = 280 + r() * 90, R = 34 + r() * 62, c = cols[(i + Math.floor(r() * 3)) % 4];
        return r() < 0.6 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${R.toFixed(0)}" fill="${c}" style="mix-blend-mode:multiply"/>`
          : `<path d="M${(x - R).toFixed(0)} ${y.toFixed(0)}a${R} ${R} 0 0 1 ${2 * R} 0z" fill="${c}" style="mix-blend-mode:multiply"/>`;
      });
      const kx = left ? 252 : 28;
      const keys = `<g transform="rotate(${((r() - 0.5) * 24).toFixed(1)} ${kx + 60} 320)">
        ${times(6, i => `<rect x="${kx + i * 20}" y="250" width="20" height="140" fill="#fffaf0" stroke="#17252a" stroke-width="1.500"/>`)}
        ${[1, 2, 4, 5].map(i => `<rect x="${kx + i * 20 - 6}" y="250" width="12" height="86" fill="#17252a"/>`).join("")}</g>`;
      const text = { x: 26, w: 348, anchor };
      return `<rect width="400" height="600" fill="#f3ead6"/>
        <rect width="400" height="14" fill="#c8492b"/>
        ${shapes}${keys}
        ${block(GENRES.jazz.label, { ...text, y: 28, h: 26, max: 19, font: FONTS.wide, weight: 700, fill: "#b03c20" })}
        ${block(b.name, { ...text, y: 56, h: 158, max: 76, font: FONTS.wide, weight: 800, fill: "#17252a", lead: 0.98, spacing: -0.02 })}
        <rect y="414" width="400" height="186" fill="#17414a"/>
        ${block(b.album, { ...text, y: 422, h: 62, max: 29, maxLines: 2, font: FONTS.wide, weight: 700, fill: "#e8a52b" })}
        ${details(b, { ...text, font: FONTS.wide, fill: "#f3ead6" })}`;
    }
  },

  boyband: {
    theme: ["#bfe6ff", "#173a7a", "#e0237f", "#ffffff", FONTS.round],
    draw(b, r, id) {
      const heart = (x, y, s, c) => `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})" d="M0 10C-16-2-12-14-5-14Q0-14 0-8Q0-14 5-14C12-14 16-2 0 10z" fill="${c}"/>`;
      const jacket = pick(["#ffffff", "#c9ced9", "#ffd1e6", "#5f8fd6"], r);
      const member = i => {
        const x = [60, 130, 200, 270, 340][i], y = [350, 330, 316, 330, 350][i] + r() * 8;
        const skin = pick(["#f6cfae", "#c98d62", "#8a5637", "#e8b48c"], r), hair = pick(["#ffe27a", "#4a2c1a", "#1d1a20", "#f4c542"], r);
        const style = Math.floor(r() * 3);
        const top = [
          `<path d="M-23-6L-26-26L-15-22L-11-36L-2-26L6-38L11-25L22-32L23-6Q0-22-23-6z" fill="${hair}"/>`,
          `<path d="M-24 6Q-30-32 0-32T24 6Q20-14 2-20Q-18-14-24 6z" fill="${hair}"/>`,
          `<path d="M-24-4Q-22-32 0-32T24-4z" fill="#e0237f"/><path d="M-24-6H34" stroke="#a5125a" stroke-width="5"/>`
        ][style];
        return `<g transform="translate(${x} ${y.toFixed(0)}) rotate(${((r() - 0.5) * 12).toFixed(1)})" stroke-linecap="round">
          <path d="M-42 150Q-46 46-16 38H16Q46 46 42 150z" fill="${jacket}" stroke="#173a7a" stroke-width="2"/>
          <path d="M-13 38L0 74L13 38z" fill="${skin}"/><rect x="-8" y="20" width="16" height="22" fill="${skin}"/>
          <ellipse rx="23" ry="27" fill="${skin}"/>${top}
          <path d="${r() < 0.4 ? "M-13 1h8" : "M-9 0v2"}M9 0v2" stroke="#1d1a20" stroke-width="4"/><path d="M-8 12Q2 21 10 11" fill="none" stroke="#1d1a20" stroke-width="2.500"/></g>`;
      };
      return `<defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#8fd0ff"/><stop offset=".8" stop-color="#ffd9ec"/></linearGradient></defs>
        <rect width="400" height="600" fill="url(#${id}s)"/>
        ${times(16, () => heart(r() * 400, 20 + r() * 330, 0.7 + r() * 1.6, pick(["#ffffff", "#ff9ccb", "#ffc4e0"], r)))}
        ${[0, 4, 1, 3, 2].map(member).join("")}
        ${block(GENRES.boyband.label, { x: 30, y: 18, w: 340, h: 26, max: 20, font: FONTS.round, weight: 700, fill: "#173a7a", attrs: 'stroke="#fff" stroke-width="4" paint-order="stroke"' })}
        <g transform="rotate(-4 200 150)">${block(b.name, { x: 34, y: 58, w: 332, h: 178, max: 88, font: FONTS.round, weight: 900, fill: "#e0237f", lead: 1, attrs: 'stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"' })}</g>
        <rect y="414" width="400" height="186" fill="#173a7a"/>
        ${block(b.album, { x: 26, y: 422, w: 348, h: 62, max: 30, maxLines: 2, font: FONTS.round, weight: 700, fill: "#ffb3d6" })}
        ${details(b, { font: FONTS.round, fill: "#ffffff" })}`;
    }
  },

  euro: {
    theme: ["#0a1fd1", "#ffffff", "#d7ff1f", "#07135e", FONTS.condensed],
    draw(b, r, id) {
      const [c1, c2] = pick([["#0a1fd1", "#1f6bff"], ["#6a0ad1", "#a83bff"], ["#007a8a", "#00a7b5"]], r);
      const turn = r() * 20, tilt = -30 + r() * 60;
      const rays = times(18, i => `<path transform="rotate(${turn + i * 20} 200 330)" d="M200 330L140-340H260z" fill="${c2}"/>`);
      let burst = "";
      for (let i = 0; i < 28; i++) {
        const R = i % 2 ? 38 : 50, a = i / 28 * Math.PI * 2;
        burst += `${i ? "L" : "M"}${(R * Math.cos(a)).toFixed(1)} ${(R * Math.sin(a)).toFixed(1)}`;
      }
      return `<defs><radialGradient id="${id}g" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ff8a1f"/><stop offset="1" stop-color="#c2185b"/></radialGradient></defs>
        <rect width="400" height="600" fill="${c1}"/>${rays}
        <g transform="translate(200 330) rotate(${tilt.toFixed(0)})"><circle r="84" fill="url(#${id}g)"/>
          <g fill="none" stroke="#fff" stroke-width="2" opacity=".75"><ellipse rx="28" ry="84"/><ellipse rx="60" ry="84"/><path d="M0-84V84M-84 0H84M-73-42H73M-73 42H73"/></g>
          <ellipse rx="136" ry="26" fill="none" stroke="#d7ff1f" stroke-width="9" stroke-dasharray="330 999" stroke-dashoffset="-20"/></g>
        <g transform="translate(${r() < 0.5 ? 66 : 334} 292) rotate(-14)"><path d="${burst}z" fill="#d7ff1f"/>${block(pick(["12 inch remix!", "Free whistle!", "Oggi oggi beat!", "100% bass!"], r), { x: -33, y: -28, w: 66, h: 56, max: 18, font: FONTS.condensed, weight: 900, fill: "#07135e", upper: true, maxLines: 3 })}</g>
        <g transform="translate(26 0) skewX(-10)">${block(b.name, { x: 22, y: 50, w: 340, h: 170, max: 104, font: FONTS.condensed, weight: 900, upper: true, fill: "#d7ff1f", lead: 0.98, attrs: 'stroke="#07135e" stroke-width="9" stroke-linejoin="round" paint-order="stroke"' })}</g>
        ${block(GENRES.euro.label, { x: 30, y: 18, w: 340, h: 28, max: 21, font: FONTS.condensed, weight: 700, spacing: 0.2, upper: true, fill: "#fff" })}
        <path d="M0 434L400 412V600H0z" fill="#07135e"/>
        ${block(b.album, { x: 26, y: 434, w: 348, h: 56, max: 32, maxLines: 2, font: FONTS.condensed, weight: 900, style: "italic", fill: "#ffb01f" })}
        ${details(b, { font: FONTS.condensed, fill: "#fff", y: 496 })}`;
    }
  }
};

let posterCount = 0;
function posterSVG(band) {
  const id = `p${posterCount++}`; // keeps gradient names unique when several posters are on the page
  return `<svg viewBox="0 0 400 600" aria-hidden="true">${STYLES[band.genre].draw(band, seeded(band.seed), id)}</svg>`;
}

/* ---------- Favourites and past bands, kept in this browser's localStorage ---------- */
const STORE = "stupid-band-names:favourites";
const PAST_STORE = "stupid-band-names:past";
const PAST_LIMIT = 100;
let favourites = [];
let past = []; // newest first
let canSave = true;

function isBand(b) {
  return b && typeof b.id === "string" && Number.isFinite(b.seed) && Object.hasOwn(STYLES, b.genre) &&
    ["name", "album", "venue", "date", "support", "smallPrint"].every(k => typeof b[k] === "string");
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
  const [bg, ink, accent, onAccent, font] = STYLES[band.genre].theme;
  const root = document.documentElement.style;
  root.setProperty("--bg", bg);
  root.setProperty("--ink", ink);
  root.setProperty("--accent", accent);
  root.setProperty("--on-accent", onAccent);
  root.setProperty("--font", font);
  document.querySelector('meta[name="theme-color"]').content = bg;

  const label = GENRES[band.genre].label;
  const poster = $("poster");
  poster.innerHTML = posterSVG(band);
  poster.setAttribute("aria-label", `Gig poster for ${band.name}. Tap for another band.`);
  poster.classList.remove("slap");
  void poster.offsetWidth; // restart the animation
  poster.classList.add("slap");
  $("announce").textContent = `${band.name}. ${label}. Debut album: ${band.album}. ${band.date}, ${band.venue}. Support: ${band.support}. ${band.smallPrint}`;
  updateHeart();
}

function updateHeart() {
  $("heart").setAttribute("aria-pressed", favourites.some(f => f.id === current.id));
  $("fav-count").textContent = favourites.length;
}

const bandButton = b => `<button type="button" class="show" data-id="${esc(b.id)}">${posterSVG(b)}<span><strong>${esc(b.name)}</strong><em>${esc(b.album)}</em><small>${esc(GENRES[b.genre].label)}</small></span></button>`;

function renderPast() {
  $("past-list").innerHTML = past.map(b => `<li>${bandButton(b)}</li>`).join("");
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
