"use strict";
/* The festival poster: a line-up made from the favourites. */
const FESTIVAL = {
  names: ["Mudstock", "Drizzlefest", "Field Day (One Field)", "Wetstock", "The Big Puddle", "Bogfest", "Reading & Weeping", "Isle of Wigan", "Lower Sock Weekender", "Damp in the Park", "Portaloo Sunset", "End of the A59", "Latitude Problem", "Wellypalooza", "Didcot Rocks", "Tentfest (No Tents)", "Gravy in the Park", "The Great Escape Room", "Camp Regret", "All Yesterday's Parking"],
  places: ["Keith's bottom field, Totnes", "A field near Didcot", "Swindon Magic Roundabout, the middle bit", "Pontefract Showground", "Behind the big Tesco", "Upper Sock Rec", "Kettering, all of it", "Watford Gap Services, lorry park", "Cleethorpes, tide permitting", "The verge of the A46"],
  dates: ["Three days in July, one of them dry", "August Bank Holiday, bring wellies", "Friday to Sunday, back by six", "The wet weekend in June", "One long Saturday", "Whichever weekend you're away", "Midsummer, coats essential"],
  extras: ["a burger van", "a rival burger van", "Pam's face painting", "a man selling hats", "the lost children's tent", "an owl on a glove", "a silent disco (generator failed)", "the St John Ambulance choir", "yoga in the mud", "one shower", "a hog roast (Sunday only)", "falafel, eventually"],
  small: ["No glass, no gazebos, no Greg.", "Camping £8. Camping near the toilets £3.", "Your wristband is a shoelace. Don't lose it.", "Car park closes at nine. Tractor available.", "Line-up may change, and usually has.", "Over-60s and dogs go free."]
};
const FESTIVAL_COLOURS = [ // sky bands, hills, headliners, two colours for the rest, dark
  { sky: ["#ff5a3c", "#ff7d3f", "#ffa24a", "#ffc75f"], hills: ["#0f8a6b", "#0a6b58", "#084f47"], top: "#2a0c3f", rest: ["#2a0c3f", "#a3123f"], dark: "#1d0a2c", light: "#fff6df" },
  { sky: ["#16206e", "#2c2f94", "#5a3bb0", "#a04bbd"], hills: ["#ff7a3d", "#e2543a", "#b2304a"], top: "#ffe95c", rest: ["#ffffff", "#8df0e4"], dark: "#0d1244", light: "#ffffff" },
  { sky: ["#8fd8ea", "#a9e3e6", "#c6ecd9", "#e6f3bf"], hills: ["#58b04a", "#36893f", "#1f6238"], top: "#d3202f", rest: ["#12305c", "#a3172a"], dark: "#12305c", light: "#ffffff" },
  { sky: ["#ff8fc0", "#ffa5c4", "#ffbfc6", "#ffdcc4"], hills: ["#5b3fc4", "#4630a0", "#2f1f78"], top: "#2f1f78", rest: ["#2f1f78", "#a3104f"], dark: "#241660", light: "#fffaf0" }
];

// bands = favourites, newest first. The seed decides the name, colours and running order.
function makeFestival(bands, seed = Math.floor(Math.random() * 2 ** 31)) {
  const r = seeded(seed), order = bands.map(b => [r(), b]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  return { seed, bands: order, name: pick(FESTIVAL.names, r), place: pick(FESTIVAL.places, r), date: pick(FESTIVAL.dates, r), small: pick(FESTIVAL.small, r), colours: pick(FESTIVAL_COLOURS, r), r };
}
const festivalFont = b => b.art >= 2 ? posterPlan(b).font : "Anton";
const festivalFonts = f => ["Shrikhand", "Anton", ...f.bands.slice(0, 40).map(festivalFont)];

function drawFestival(f) {
  const r = seeded(f.seed ^ 0x51ab), c = { r }, { sky, hills, top, rest, dark, light } = f.colours, wide = 356, left = 22;
  const words = (text, y, h, max, fill, more) => block(text, { x: left, y, w: wide, h, max, maxLines: 1, font: FONTS.condensed, weight: 700, fill, ...more });
  // The running order: up to three headliners on their own lines, then rows that fill up like brickwork.
  const heads = f.bands.length > 9 ? 3 : f.bands.length > 4 ? 2 : 1, room = 276;
  const supports = f.bands.map(b => [b.support, "'Anton'"]).slice(0, Math.max(4, 14 - f.bands.length));
  const others = [...new Map([...f.bands.slice(heads).map(b => [b.name, `'${festivalFont(b)}'`]), ...supports])];
  const arrange = scale => {
    const rows = f.bands.slice(0, heads).map((b, i) => {
      const font = `'${festivalFont(b)}'`;
      return { size: Math.min([64, 50, 42][i] * scale, wide / measure(b.name, { font })), gap: 5, items: [[b.name, font, i]] };
    });
    let row = null, used = 0;
    others.forEach(([name, font], i) => {
      const size = (i < 6 ? 23 : 15) * scale, space = size * 0.62, w = Math.min(wide, measure(name, { font }) * size);
      if (!row || row.size !== size || used + space + w > wide) { row = { size, gap: 4, items: [] }; rows.push(row); used = -space; }
      row.items.push([name, font, i]);
      used += space + w;
    });
    return rows;
  };
  const tall = list => list.reduce((sum, x) => sum + x.size * 1.12 + x.gap, 0);
  let scale = 1.4, rows = arrange(scale), leftOut = 0;
  while (tall(rows) > room && scale > 0.8) rows = arrange(scale -= 0.05);
  while (tall(rows) > room && rows.length > heads + 1) leftOut += rows.pop().items.length;
  const stretch = Math.min(1.2, room / tall(rows));
  let y = 125 + (room - tall(rows) * stretch) / 2;
  // Tall, curly lettering at the top is moved down to clear the ribbon.
  const [topName, topFont] = rows[0].items[0];
  pen.font = `400 100px ${topFont}`;
  y += Math.max(0, 122 - (y + (rows[0].size * 1.12 + rows[0].gap) * stretch * 0.7 - pen.measureText(topName).actualBoundingBoxAscent * rows[0].size / 100));
  const lineup = rows.map((line, n) => {
    const step = (line.size * 1.12 + line.gap) * stretch, widths = line.items.map(([name, font]) => measure(name, { font }) * line.size);
    const total = widths.reduce((a, b) => a + b, 0), space = line.items.length > 1 ? Math.min(line.size * 1.5, (wide - total) / (line.items.length - 1)) : 0;
    const squeeze = Math.min(1, wide / total);
    let x = 200 - (total * squeeze + space * (line.items.length - 1)) / 2;
    y += step;
    return line.items.map(([name, font, i], j) => {
      const text = `<text x="${n1(x)}" y="${n1(y - step * 0.3)}" font-family="${font}" font-size="${n1(line.size * squeeze)}" fill="${n < heads ? top : rest[i % 2]}">${esc(name)}</text>`;
      x += widths[j] * squeeze + space;
      return text;
    }).join("");
  }).join("");

  const hill = (base, bump, fill) => path(`M0 600V${base}C70 ${base - bump} 130 ${base - bump} 200 ${base}S330 ${base + bump * 0.7} 400 ${base - bump * 0.4}V600z`, fill);
  const tents = times(9, i => { const x = 14 + i * 46 + between(c, -8, 8), s = between(c, 0.7, 1.1), col = pick([light, sky[0], sky[3], top], r); return at(x, 462 + between(c, -6, 8), s, path("M-19 0L0-24L19 0z", col) + path("M-6 0L0-18L6 0z", dark)); });
  const stage = at(200, 462, 1, path("M-52 0V-44Q0-74 52-44V0z", dark) + path("M-44 0V-38Q0-62 44-38V0z", top) + rect(-52, -4, 104, 8, dark) + [-34, 34].map(x => rect(x - 7, -26, 14, 24, dark)).join("") + circle(0, -14, 5, light) + path("M0-9V-2", "none", `stroke="${light}" stroke-width="4"`));
  const crowd = f.bands.slice(0, 5), gap = 400 / (crowd.length + 1);
  const mascots = crowd.map((b, i) => {
    const plan = b.art >= 2 ? posterPlan(b) : null, p = plan ? plan.p : pal("", "", "", "", "", "", top, sky[1], sky[3], light, dark), icon = plan ? plan.icon : artFor(b.name)[0] || "guitar";
    return at(gap * (i + 1), 506 + (i % 2) * 6, crowd.length > 4 ? 0.36 : 0.44, drawArt(icon, p, 24, light) + drawArt(icon, p, 7), between(c, -9, 9));
  }).join("");
  const extras = [...FESTIVAL.extras].map(x => [r(), x]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]);
  const more = leftOut ? `${leftOut} more in the small tent, plus ${extras[0]}` : `Plus ${extras[0]} and ${extras[1]}`;
  return rect(0, 0, 400, 600, sky[0]) + sky.slice(1).map((col, i) => circle(200, 440, 330 - i * 95, col)).join("") + hill(452, 26, hills[0]) + tents + stage + hill(486, -20, hills[1]) + mascots + hill(556, 12, hills[2]) + rect(0, 552, 400, 48, dark) +
    block(f.name, { x: left, y: 14, w: wide, h: 64, max: 58, maxLines: 1, font: "'Shrikhand'", fill: light, attrs: outlined(dark, 9) }) +
    path("M14 82H386L374 100L386 118H14L26 100z", dark) + words(f.place, 82, 19, 16, light, { x: 36, w: 328 }) + words(f.date, 99, 18, 13.5, sky[3], { x: 36, w: 328 }) + lineup +
    words(more, 555, 21, 15, light) + words(f.small, 575, 18, 13, sky[3]);
}
const festivalSVG = f => `<svg viewBox="0 0 400 600" aria-hidden="true">${drawFestival(f)}</svg>`;
