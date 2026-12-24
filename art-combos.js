"use strict";
/*
  Combined pictures: an illustration from art.js wearing genre gear, given a face
  and limbs, or riding in (or dressed in) another illustration.

  BOX   the edges of each illustration: left, top, right, bottom
  BODY  where things attach. eyes: x, y, half the gap between them. top: x, y and
        half-width for a hat, then tilt. feet: y and half the gap. arms: left x, right x, y.
        own: it already has a face.
  RIDES what others can sit in or wear: x and y for the passenger's bottom edge,
        passenger size, and whether the passenger goes behind.
*/
const BOX = Object.fromEntries("egg:-89 -81 89 78;ham:-93 -76 87 98;goose:-99 -89 98 98;fox:-88 -92 88 93;taco:-96 -72 96 62;house:-96 -82 96 74;turnip:-52 -99 54 98;teapot:-98 -68 86 56;mushroom:-92 -60 92 90;bin:-72 -74 88 99;cone:-88 -90 88 92;sock:-41 -92 88 88;banana:-88 -98 56 66;lemon:-92 -87 92 74;sandwich:-92 -43 92 72;biscuit:-88 -86 88 86;wizard:-78 -98 78 99;goat:-89 -66 89 99;skull:-74 -85 74 96;snake:-93 -92 98 90;cat:-96 -92 96 84;bird:-96 -81 96 92;tooth:-66 -92 68 88;moustache:-98 -34 98 39;shades:-98 -40 98 29;car:-96 -54 96 65;phone:-42 -98 42 98;calculator:-62 -90 62 90;toaster:-80 -84 94 78;dolphin:-98 -85 94 81;floppy:-80 -80 82 82;cutlery:-62 -94 60 92;trousers:-64 -90 64 92;jumper:-92 -84 92 84;shoe:-94 -62 96 62;ladybird:-98 -91 98 80;shell:-90 -86 90 84;snail:-101 -83 98 70;lobster:-83 -98 83 98;snowman:-50 -98 50 92;lips:-94 -55 94 60;heart:-88 -72 88 84;octopus:-96 -80 96 92;eye:-96 -82 96 43;drum:-70 -98 70 75;trumpet:-98 -62 92 54;guitar:-57 -99 57 96;mic:-72 -88 72 90;umbrella:-94 -80 94 95;candle:-66 -99 66 94;radiator:-84 -60 98 84;trolley:-98 -80 88 84;bus:-92 -74 92 74;loaf:-93 -76 92 60;croissant:-93 -66 93 49;tortoise:-84 -41 98 78;hedgehog:-96 -70 103 74;bottle:-50 -98 50 96;syringe:-40 -98 40 99;pram:-70 -80 94 93;gorilla:-78 -88 78 90;llama:-48 -98 48 98;aubergine:-89 -94 72 90;cake:-94 -87 94 76;clock:-78 -90 78 94;suitcase:-88 -74 88 74;pasta:-92 -69 92 84;pants:-88 -46 88 56;carrot:-90 -98 84 94"
  .split(";").map(s => { const [name, box] = s.split(":"); return [name, box.split(" ").map(Number)]; }));

const BODY = {
  goose: { own: 1, eyes: [-44, -70, 13], top: [-36, -90, 22, 6] }, fox: { own: 1, eyes: [0, 2, 36], top: [0, -50, 34] },
  goat: { own: 1, eyes: [0, -8, 18], top: [0, -48, 30] }, skull: { own: 1, eyes: [0, -10, 33], top: [0, -78, 50] },
  snake: { own: 1, eyes: [46, -68, 13], top: [22, -88, 24, 6] }, cat: { own: 1, eyes: [0, -8, 34], top: [0, -68, 34] },
  bird: { own: 1, eyes: [-32, -56, 13], top: [-22, -80, 25, 4] }, dolphin: { own: 1, eyes: [-52, -4, 12], top: [-22, -52, 26, -28] },
  snail: { own: 1, top: [16, -58, 30] }, lobster: { own: 1, eyes: [0, -37, 11] }, snowman: { own: 1, eyes: [0, -42, 13] },
  octopus: { own: 1, eyes: [0, -22, 20], top: [0, -76, 36] }, gorilla: { own: 1, eyes: [0, -18, 21], top: [0, -82, 42] },
  llama: { own: 1, eyes: [0, -42, 17], top: [0, -72, 19] }, hedgehog: { own: 1, eyes: [66, 22, 11] },
  tortoise: { own: 1, eyes: [80, 0, 10], top: [76, -20, 15] }, ladybird: { own: 1, eyes: [0, -60, 14], top: [0, -70, 24] },
  wizard: { own: 1, eyes: [0, 42, 14] }, eye: { own: 1, feet: [40, 28], arms: [-84, 84, 10] },
  egg: { eyes: [0, -10, 16], top: [0, -74, 38], feet: [74, 26], arms: [-84, 86, 14] }, taco: { eyes: [0, 14, 18], feet: [58, 40], arms: [-88, 88, 20] },
  ham: { top: [22, -72, 36, 8], feet: [58, 24], arms: [-52, 78, 10] }, house: { feet: [72, 48] },
  turnip: { eyes: [0, 38, 14], arms: [-46, 46, 30] }, teapot: { eyes: [-4, 6, 14], feet: [54, 26] },
  mushroom: { eyes: [0, 44, 11], top: [0, -56, 40], arms: [-22, 22, 56] }, bin: { eyes: [0, -16, 18], top: [0, -72, 44], arms: [-56, 56, 0] },
  cone: { eyes: [0, 6, 14], top: [0, -84, 20], arms: [-34, 34, 10], feet: [90, 44] }, lemon: { eyes: [0, 8, 18], top: [-10, -50, 34, -8], feet: [68, 26], arms: [-78, 82, 20] },
  sandwich: { eyes: [0, -18, 15], top: [0, -40, 44], feet: [70, 40], arms: [-84, 84, 14] }, biscuit: { eyes: [0, -8, 18], top: [0, -80, 38], feet: [82, 24], arms: [-82, 82, 14] },
  tooth: { eyes: [0, -14, 18], top: [0, -72, 36], feet: [84, 30], arms: [-56, 56, 0] }, phone: { eyes: [0, -44, 12], top: [0, -74, 32], feet: [94, 20], arms: [-42, 42, 10] },
  calculator: { eyes: [0, -56, 11], top: [0, -88, 40], feet: [88, 32], arms: [-62, 62, 0] }, toaster: { eyes: [0, 14, 18], arms: [-78, 80, 26], feet: [66, 44] },
  floppy: { eyes: [0, 34, 14], top: [-8, -78, 42], feet: [80, 40], arms: [-80, 82, 10] }, shell: { eyes: [0, 16, 16], top: [0, -72, 32], feet: [82, 20], arms: [-74, 74, 14] },
  heart: { eyes: [0, -10, 20], feet: [60, 14], arms: [-74, 74, 10] }, drum: { eyes: [0, 22, 16], feet: [70, 34], arms: [-68, 68, 10] },
  candle: { eyes: [0, 26, 10], arms: [-26, 26, 30] }, radiator: { eyes: [0, -6, 20], top: [0, -58, 46], arms: [-82, 84, 6] },
  loaf: { eyes: [0, -10, 18], top: [0, -64, 42], feet: [58, 44], arms: [-86, 86, 16] }, croissant: { eyes: [0, -36, 14], top: [0, -62, 36] },
  bottle: { eyes: [0, -20, 14], top: [0, -92, 20], feet: [94, 24], arms: [-48, 48, -4] }, aubergine: { eyes: [-10, 30, 16], arms: [-82, 50, 30] },
  cake: { eyes: [0, 12, 15], arms: [-60, 60, 10], feet: [72, 36] }, clock: { arms: [-74, 74, 10] }, suitcase: { arms: [-86, 86, 10], feet: [72, 48] },
  pasta: { eyes: [0, 28, 16], arms: [-86, 86, 16], feet: [82, 22] }, mic: { eyes: [-30, -46, 13] }, guitar: { arms: [-50, 50, 50], feet: [92, 22] },
  car: { feet: null }, trousers: {}, syringe: { arms: [-24, 24, 10] }, carrot: {}, banana: {}
};
// Drawings with lines or lumps where the face goes. drop = parts to leave out (by how they start),
// add = tidier details to draw instead, eyes = where the face sits now.
const FACE_ROOM = {
  egg: { drop: ["l o"], add: "", eyes: [0, -10, 18] },
  taco: { drop: ["-"], add: "- M-76 34l8 6M66 38l8-8M-54-2l8-6", eyes: [0, 12, 22] },
  turnip: { drop: ["-"], add: "- M-7 80h12" },
  teapot: { drop: ["l"], add: "", eyes: [0, 4, 22] },
  bin: { drop: ["-"], add: "- M-44-34L-38 66M44-34L38 66", eyes: [0, -4, 22] },
  sandwich: { drop: ["-"], add: "- M-58-10l10-6M48-16l10 6", eyes: [0, -24, 17] },
  biscuit: { drop: ["b", "-"], add: "b o -56 -38 13 12|b o -4 -66 12 10|b o 54 -40 12 11|b o 64 22 11 13|b o -62 24 11 12|b o -30 60 13 11|b o 30 60 12 11", eyes: [0, -10, 24] },
  calculator: { drop: ["-"], add: "", eyes: [0, -60, 13] },
  toaster: { drop: ["-", "c"], add: "- M-60 50H60", eyes: [0, -4, 24] },
  floppy: { drop: ["-"], add: "", eyes: [0, 34, 21] },
  shell: { drop: ["-"], add: "- M0-34V-66M-26-28L-38-50M26-28L38-50M-54-2L-70-20M54-2L70-20", eyes: [0, 8, 24] },
  drum: { drop: ["-"], add: "", eyes: [0, 20, 22] },
  candle: { drop: [], add: "", eyes: [0, 38, 11] },
  radiator: { drop: [], add: "a M-46-36H46V38H-46z", eyes: [0, -8, 21] },
  loaf: { drop: ["-"], add: "", eyes: [0, -10, 26] },
  bottle: { drop: [], add: "", eyes: [0, -24, 15] },
  aubergine: { drop: ["l"], add: "", eyes: [-14, 26, 21] },
  cake: { drop: ["-"], add: "- M-48 12L-54 40M48 12L54 40", eyes: [0, 8, 19] },
  pasta: { drop: ["-"], add: "- M-50-4C-50-40-20-40-20-6M6-30C30-56 60-30 48-4", eyes: [0, 22, 21] },
  mic: { drop: ["-"], add: "- M-46-86L-38-78M-6-80L-14-72M-70-42L-60-46M8-60L-2-58M-52-14L-46-22", eyes: [-30, -54, 17] }
};
const RIDES = {
  bus: [0, -70, 0.6], car: [6, -50, 0.6], tortoise: [0, -36, 0.6], snail: [16, -56, 0.55], dolphin: [-8, -54, 0.5], bin: [0, -70, 0.6], suitcase: [0, -70, 0.6],
  cake: [0, -72, 0.5], drum: [0, -44, 0.55], trolley: [6, -8, 0.7, 1], pram: [30, 22, 0.6, 1], shoe: [-64, -22, 0.55, 1], taco: [0, 0, 0.7, 1], pasta: [0, 4, 0.7, 1],
  sock: [3, -66, 0.6, 1], jumper: [0, -44, 0.72, 1], trousers: [0, -68, 0.76, 1], pants: [0, -26, 0.78, 1], house: [0, 16, 0.95, 1], toaster: [0, -30, 0.6, 1]
};

/* Hats sit on 0,0 and are 80 wide at the brim. Glasses are centred on 0,0 for eyes 36 either side. */
const HATS = {
  horns: "=l M-28-10C-58-8-74-32-66-64C-54-44-44-38-22-36z|a M-36 4C-38-54 38-54 36 4z|b M-41 8H41V-6H-41z|b M-6-40H6V-6H-6z",
  crown: "a M-37 6L-44-42L-21-20L0-52L21-20L44-42L37 6z|b M-37 6L-39-8H39L37 6z|=c o -44 -46 6|c o 0 -56 6",
  bobble: "a M-37 0C-38-58 38-58 37 0z|- M-34-22L-20-12L-6-24L8-12L22-24L35-14|b M-42 8H42V-8H-42z|c o 0 -52 13",
  straw: "a M-78 6C-40-14 40-14 78 6C40 20-40 20-78 6z|a M-36 2C-38-52 38-52 36 2Q0 12-36 2z|b M-36 2L-36-12Q0-2 36-12L36 2Q0 12-36 2z|- M-20-30l8 4M8-34l10 4",
  mullet: "b M-46 44C-66 10-62-44 0-42C62-44 66 10 46 44C50 14 42-8 28-8C10-4-10-4-28-8C-42-8-50 14-46 44z|- M-20-32Q0-24 20-32",
  visor: "a M-40-10H40V6H-40z|c M-34 4C-20 26 60 30 78 12C60 4 40 2 34-2z",
  mohawk: "b M-30 8L-50-28L-27-18L-28-60L-7-32L4-72L15-32L36-58L32-18L54-26L30 8z|- M-14 2L-12-20M4 2V-34M18 2L20-20",
  bandana: "b M-41 10C-42-44 42-44 41 10Q0-4-41 10z|b M38 2L66-8L58 8L70 20L38 12z|l o -16 -16 4|l o 6 -22 4|l o 22 -8 4|l o -4 -6 3",
  flowers: "=a o -36 -2 12|=l o -36 -2 5|=b o -18 -10 12|=l o -18 -10 5|c o 0 -14 13|l o 0 -14 5",
  swirl: "a M-44 6C-40-20-20-26-22-48C-22-68 20-76 28-56C32-42 14-36 10-46C16-30 40-24 44 6z|b M-52 10H52V-2H-52z|- M-26-14Q0-4 26-14",
  beret: "b M-46 2C-66-32 0-60 48-34C72-18 48 4 6 4C-16 6-34 8-46 2z|- M2-44L8-58",
  topper: "a M-30-66H30L27 2H-27z|b M-28.5-20H28.5L27-2H-27z|a M-56-4H56V9H-56z",
  cap: "a M-39 4C-41-48 41-48 39 4z|b M30-4C54-14 76-8 82 6C66 10 46 10 32 8z|l o -2 -22 11 10|- M0-36V-32",
  quiff: "b M-40 8C-50-24-30-30-30-44C-10-32 10-70 48-56C34-52 50-40 42-34C56-28 42-10 40 8C30-10-20-14-40 8z|- M-16-22Q8-22 24-40",
  headphones: "a M-52 22C-62-60 62-60 52 22L41 22C48-40-48-40-41 22z|=b o -48 28 13 21",
  party: "a M-28 6L0-70L28 6z|b M-20-14L10-42L15-28L-26 0z|c o 0 -72 10"
};
const GLASSES = {
  shades: "k M-66-18H66V-6H60C56 26 12 26 7-6H-7C-12 26-56 26-60-6H-66z|=l M-46-10H-36L-28 8H-37z",
  round: "=b o -33 0 25 25|=l o -40 -8 7 6|- M-9-4Q0-12 9-4M-58-4L-68-10M58-4L68-10",
  stars: "=b M-34-34L-25-12L-2-12L-20 2L-13 26L-34 12L-55 26L-48 2L-66-12L-43-12z|- M-6-8H6",
  hearts: "=b M-34 28C-74 0-62-28-46-26C-38-26-34-18-34-14C-34-18-30-26-22-26C-6-28 6 0-34 28z|- M-6-6H6",
  patch: "- M-74-34L74-10|k M14-16H62C64 26 14 28 14-16z",
  warpaint: "=k M-54-30L-34-52L-18-30L-26 2L-34 48L-42 2z|=l o -35 -10 9 11|=k o -35 -8 4 5",
  slots: "b M-68-20H68V18H-68z|- M-64-9H64M-64 1H64M-64 10H64"
};
const GEAR = {
  doom: { hats: ["horns", "horns", "crown"], glasses: ["warpaint", "warpaint", "patch"], mood: "grim", rides: ["bin", "house", "jumper", "tortoise", "pram", "suitcase", "trolley"] },
  folk: { hats: ["bobble", "straw", "flowers"], glasses: ["round"], mood: "happy", rides: ["jumper", "jumper", "tortoise", "shoe", "sock", "trousers", "snail", "house"] },
  synth: { hats: ["mullet", "visor", "headphones"], glasses: ["shades", "shades", "slots"], mood: "cool", rides: ["car", "car", "dolphin", "bus", "toaster", "trousers"] },
  punk: { hats: ["mohawk", "mohawk", "bandana"], glasses: ["patch", "shades"], mood: "cross", rides: ["trolley", "trolley", "bin", "pants", "shoe", "sock", "bus", "pram"] },
  psych: { hats: ["flowers", "swirl", "crown"], glasses: ["round", "stars", "hearts"], mood: "dazed", rides: ["snail", "tortoise", "cake", "taco", "pasta", "shoe", "dolphin"] },
  jazz: { hats: ["beret", "topper", "beret"], glasses: ["round", "shades"], mood: "cool", rides: ["trousers", "jumper", "suitcase", "drum", "car", "pasta"] },
  boyband: { hats: ["cap", "quiff", "headphones"], glasses: ["shades", "hearts"], mood: "happy", rides: ["trousers", "pants", "jumper", "car", "suitcase", "shoe"] },
  euro: { hats: ["headphones", "party", "visor"], glasses: ["slots", "stars", "shades"], mood: "happy", rides: ["pants", "bus", "trolley", "dolphin", "taco", "cake", "trousers"] }
};
const MOODS = {
  happy: ["=l o -16 0 10 13|=k o -14 3 5 7", "k M-13 19Q0 38 13 19z"],
  grim: ["=l o -16 0 10 10|=k o -15 3 5 6|=- M-30-10L-8-4", "- M-12 30Q0 18 12 30"],
  cool: ["=l o -16 0 10 11|=k o -13 2 5 7|=- M-28-4H-5", "- M-8 24Q6 28 13 18"],
  cross: ["=l o -16 0 10 11|=k o -14 3 5 6|=- M-32-18L-7-6", "k M-14 18H14V30H-14z"],
  dazed: ["=l o -16 0 12 13|- M-16 0m-7 0a7 7 0 1 0 7-7a4 4 0 1 0 2 6M16 0m-7 0a7 7 0 1 0 7-7a4 4 0 1 0 2 6", "k o 0 26 6 7"]
};

// Decides how a band's illustration is dressed up. found = illustrations matched by its name and album.
function makeCombo(b, icon, found, pool) {
  const r = seeded(b.seed ^ 0x5bd1e995), g = GEAR[b.genre], body = BODY[icon] || {};
  const other = found.find(i => i !== icon);
  const dress = name => {
    const has = BODY[name] || {}, style = r();
    return { base: name, clear: b.art >= 5, hat: has.top && style < 0.75 ? pick(g.hats, r) : null, glasses: has.eyes && style > 0.4 ? pick(g.glasses, r) : null, mood: r() < 0.7 ? g.mood : pick(Object.keys(MOODS), r) };
  };
  // Two pictures from the words themselves make the best joke, so use those where one can carry the other.
  if (RIDES[icon] && r() < 0.8) return { ...dress(other || pick(pool.filter(i => i !== icon && !RIDES[i] && BODY[i]), r)), ride: icon };
  if (other && RIDES[other] && r() < 0.8) return { ...dress(icon), ride: other };
  if (r() < 0.35) return { ...dress(icon), ride: pick(g.rides.filter(i => i !== icon), r) };
  if (!body.eyes && !body.top && !body.arms && !body.feet) return icon;
  return { ...dress(icon), limbs: !body.own || icon === "eye", pose: [r(), r()], holding: other && r() < 0.75 ? other : null };
}

const grow = (box, l, t, r, b) => [Math.min(box[0], l), Math.min(box[1], t), Math.max(box[2], r), Math.max(box[3], b)];
const placed = (x, y, s, turn, draw, outline) => `<g transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)}) rotate(${turn}) scale(${+s.toFixed(3)})">${draw(outline / s)}</g>`;

// Returns [svg, edges] for a dressed-up illustration.
function drawSubject(m, c, outline, solid) {
  const room = m.clear && FACE_ROOM[m.base], body = { ...BODY[m.base], ...(room?.eyes && { eyes: room.eyes }) }, parts = (d, o = outline) => drawParts(d, c, o, solid);
  let box = BOX[m.base], behind = "", front = "";
  const limb = d => `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${solid || (outline ? c.k : c.a)}" stroke-width="${(11 + outline).toFixed(1)}"/>${solid || !outline ? "" : `<path d="${d}" stroke="${c.a}" stroke-width="${Math.max(4, 11 - outline).toFixed(1)}"/>`}</g>`;
  if (m.limbs && body.feet) {
    const [y, gap] = body.feet;
    behind += [-1, 1].map(s => limb(`M${s * gap} ${y - 10}Q${s * (gap + 7)} ${y + 14} ${s * gap} ${y + 36}`) + parts(`b o ${s * gap + s * 8} ${y + 40} 17 9`)).join("");
    box = grow(box, -gap - 26, 0, gap + 26, y + 50);
  }
  if (m.limbs && body.arms) {
    const [left, right, y] = body.arms;
    [[left, -1], [right, 1]].forEach(([x, s], i) => {
      const held = i === 1 && m.holding, up = held || m.pose[i] < 0.55;
      const hx = x + s * (up ? 26 : 24), hy = up ? y - 44 : y + 36;
      behind += limb(`M${x - s * 8} ${y}Q${x + s * 28} ${y + (up ? 4 : -6)} ${hx} ${hy}`);
      if (held) { front += placed(hx + 8, hy - 34, 0.42, 10, o => drawParts(ART[held][1], c, outline ? o : 0, solid), outline); box = grow(box, 0, hy - 78, hx + 52, 0); }
      front += parts(`l o ${hx} ${hy} 11`);
      box = grow(box, Math.min(0, hx - 12), hy - 12, Math.max(0, hx + 12), hy + 12);
    });
  }
  const paired = d => (o => drawParts(d, c, outline ? o : 0, solid));
  if (body.eyes) {
    const [x, y, gap] = body.eyes;
    if (!body.own) {
      const [eyes, mouth] = MOODS[m.mood];
      front += placed(x, y, gap / 16, 0, paired((m.glasses && m.glasses !== "patch" ? "" : eyes + "|") + mouth), outline);
    }
    if (m.glasses) front += placed(x, y, (gap / 36) * (body.own ? 1 : 1.15), 0, paired(GLASSES[m.glasses]), outline);
    box = grow(box, x - gap * 2.1, y - gap, x + gap * 2.1, y);
  }
  if (m.hat) {
    const [x, y, w, turn = 0] = body.top, s = w / 38;
    front += placed(x, y, s, turn, paired(HATS[m.hat]), outline);
    box = grow(box, x - 60 * s, y - 72 * s, x + 60 * s, y);
  }
  const drawing = room ? [...ART[m.base][1].split("|").filter(part => !room.drop.some(d => part.startsWith(d))), ...(room.add ? [room.add] : [])].join("|") : ART[m.base][1];
  return [behind + parts(drawing) + front, box];
}

function drawCombo(m, c, outline, solid) {
  // First work out the size, then draw with the outline thickened to survive the shrinking.
  const layout = ol => {
    const [svg, box] = drawSubject(m, c, m.ride ? ol / RIDES[m.ride][2] : ol, solid);
    if (!m.ride) return [svg, box];
    const [x, y, s, behind] = RIDES[m.ride], mid = (BOX[m.base][0] + BOX[m.base][2]) / 2, dx = x - mid * s, dy = y - BOX[m.base][3] * s;
    const rider = `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${s})">${svg}</g>`, ride = drawParts(ART[m.ride][1], c, ol, solid);
    return [behind ? rider + ride : ride + rider, grow(BOX[m.ride], dx + box[0] * s, dy + box[1] * s, dx + box[2] * s, dy + box[3] * s)];
  };
  const [l, t, r, b] = layout(1)[1], s = Math.min(1, 206 / Math.max(r - l, b - t));
  return `<g transform="scale(${s.toFixed(3)}) translate(${(-(l + r) / 2).toFixed(1)} ${(-(t + b) / 2).toFixed(1)})">${layout(outline / s)[0]}</g>`;
}
