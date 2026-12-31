"use strict";
/* Meet the band: invents the story, records and merch from the words in stories.js, then draws them. */

const tidy = s => s.replace(/(^|[.?!] )([a-zà-ÿ])/g, (_, gap, letter) => gap + letter.toUpperCase());
const titleCase = s => String(s).replace(/(^|[ (])(?!(?:a|an|and|of|on|in|near|the|to) )([a-z])/g, (_, gap, letter) => gap + letter.toUpperCase());

// The longest stretch of a line that isn't filled in, used to spot lines that have come up lately.
const fixedPart = line => line.split(/\{\w+\}/).reduce((a, b) => (b.length > a.length ? b : a));

// lately = text of recent stories, newest first, so new bands get the jokes unseen for longest.
// Without it, a band always gets the same story. old = a story saved before there were records and merch, to add them to.
function makeStory(b, lately = [], old) {
  const r = seeded(b.seed ^ 0x2f6b1c3d), s = SCENES[b.genre], t = TALES, chance = n => r() < n;
  let told = "";
  const windows = [40, 24, 14, 8, 4].map(n => lately.slice(0, n).join("\n"));
  const choose = list => {
    const text = line => fixedPart(Array.isArray(line) ? line[0] : line);
    const unheard = list.filter(line => !told.includes(text(line)));
    let left = [];
    for (const recent of windows) if (!left.length) left = unheard.filter(line => !recent.includes(text(line)));
    const line = pick(left.length ? left : unheard.length ? unheard : list, r);
    told += "\n" + text(line);
    return line;
  };

  const names = old ? old.members.map(m => m[0]) : [];
  const size = b.genre === "boyband" ? 4 + Math.floor(r() * 2) : 2 + Math.floor(r() * 4);
  while (names.length < size && !old) {
    const name = chance(b.genre === "boyband" ? 0.1 : 0.35) ? `${choose(t.first)} ${choose(t.last)}` : choose(s.people);
    if (!names.includes(name)) names.push(name);
  }
  const year = s.years[0] + Math.floor(r() * (s.years[1] - s.years[0] + 1));
  const plain = n => n.replace(/ \(.*\)$/, "");
  const known = {
    town: pick(s.towns, r), member: plain(names[0]), other: plain(names[1] || names[0]), album: b.album,
    venue: b.venue, year
  };
  const tell = (line, style = x => x) => tidy(line.replace(/\{(\w+)\}/g, (_, key) => key === "song" ? pick(b.songs?.length ? b.songs : [b.album], r) : key === "town" ? style(known.town) : known[key] ?? style(pick(t[key], r))));

  const start = tell(choose(s.start));
  const members = names.map(n => [n, choose(s.plays), ...(chance(0.45) ? [tell(choose(t.now)).replace(/^./, c => c.toLowerCase())] : [])]);
  const middle = tell(choose(s.middle)), end = tell(choose(s.end));
  const more = Array.from({ length: Math.floor(r() * 3) }, () => tell(choose([...s.middle, ...t.middle])));
  const facts = [], topics = [...t.facts];
  for (let i = 2 + Math.floor(r() * 3); i > 0; i--) {
    const [heading, options] = topics.splice(Math.floor(r() * topics.length), 1)[0];
    facts.push([tell(heading), tell(choose(options))]);
  }

  // Records, oldest first, starting with the debut on the poster.
  const words = GENRES[b.genre], patterns = words.albums.filter(p => !p.includes("{="));
  const newTitle = () => pick(patterns, r).replace(/\{(\w+)\}/g, (_, key) => pick(words[key], r));
  const last = { "Second album": 0, "Difficult third album": 1, "Greatest hits": 6, "Box set": 7, "Reunion album": 8 };
  const formats = new Set();
  for (let n = 2 + Math.floor(r() * 4); formats.size < n;) formats.add(pick(chance(0.45) ? s.formats : t.formats, r));
  if (formats.has("Difficult third album")) formats.add("Second album");
  const order = [...formats].map(f => [last[f] ?? 1.5 + r() * 4, f]).sort((x, y) => x[0] - y[0]);
  let when = year + Math.floor(r() * 3);
  const records = [[String(when), b.album, "Debut album", tell(choose(t.debut))]], titles = new Set([b.album]);
  for (const [, format] of order) {
    when = Math.min(2025, when + (format === "Reunion album" ? 9 + Math.floor(r() * 12) : Math.floor(r() * 3)));
    known.year = when; // from here on, {year} means when the record came out
    let title;
    for (let i = 0; i < 9 && (!title || titles.has(title)); i++) title = t.titles[format] ? tell(choose(t.titles[format]), titleCase) : newTitle();
    titles.add(title);
    records.push([String(when), title, format, tell(choose(t.notes))]);
  }

  const merch = Array.from({ length: 3 + Math.floor(r() * 2) }, () => {
    const [name, look] = choose(t.merch);
    return [tell(name), look, tell(choose(t.prices)), tell(choose(t.rarity))];
  });
  return { members, start, middle, end, ...old, more, facts, records, merch };
}

// Checks a saved story before it's used.
function isStory(s) {
  const text = x => typeof x === "string", rows = (list, n) => Array.isArray(list) && list.every(row => Array.isArray(row) && row.length >= n && row.every(text));
  return Boolean(s) && [s.start, s.middle, s.end].every(text) && rows(s.members, 2) && s.members.length > 0 &&
    (s.records === undefined || (rows(s.records, 4) && rows(s.merch, 4) && rows(s.facts, 2) && Array.isArray(s.more) && s.more.every(text)));
}

// Bands saved before stories, records or merch existed get the missing parts.
const withStory = b => b.story?.records ? b : { ...b, story: makeStory(b, [], b.story) };

/* ---------- Drawings ---------- */
const smallPicture = (art, extra = "") => `<svg viewBox="0 0 100 100" aria-hidden="true"${extra}>${art}</svg>`;

// A record sleeve: a different design and picture for each title, in the band's colours.
function sleeveArt(b, plan, title, i) {
  const view = sleeveView(b, i), r = seeded(b.seed + 7919 * (i + 1)), { p } = plan;
  if (view && PHOTOS[`scenes/${view}`]) return smallPicture(rect(0, 0, 100, 100, "#efe5cd") + `<svg x="3" y="3" width="94" height="94" viewBox="0 0 94 94">${shot(view, 0, 0, 94, 94, 0.5)}</svg>`);
  const icon = i === 0 ? plan.plain : artFor(title)[0] || pick(KITS[b.genre].icons, r);
  const grounds = [p.a, p.b, p.c, p.l].filter(c => c !== p.foot), bg = grounds[(b.seed + i) % grounds.length];
  const second = pick([p.a, p.b, p.c, p.l, p.k].filter(c => c !== bg), r);
  const picture = (x, y, s, turn = 0) => at(x, y, s, drawArt(icon, p, 20, p.l) + drawArt(icon, p, 7), turn);
  const design = [
    () => picture(50, 52, 0.36, -8 + r() * 16),
    () => circle(50, 50, 38, second) + picture(50, 50, 0.3),
    () => times(5, n => rect(n * 20, 0, 10, 100, second)) + picture(50, 50, 0.34),
    () => rect(0, 58, 100, 42, second) + picture(50, 50, 0.34),
    () => times(4, n => picture(26 + (n % 2) * 48, 26 + (n >> 1) * 48, 0.19, n % 2 ? 10 : -10)),
    () => path(times(9, n => { const a = n * 0.698, z = a + 0.35; return `M50 50L${(50 + 90 * Math.cos(a)).toFixed(1)} ${(50 + 90 * Math.sin(a)).toFixed(1)}L${(50 + 90 * Math.cos(z)).toFixed(1)} ${(50 + 90 * Math.sin(z)).toFixed(1)}z`; }), second) + picture(50, 50, 0.32)
  ];
  return smallPicture(rect(0, 0, 100, 100, bg) + design[Math.floor(r() * design.length)]());
}

const MERCH = {
  tee: (p, icon) => path("M34 12L6 28L16 46L26 40V92H74V40L84 46L94 28L66 12Q50 26 34 12z", p.l, `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) + at(50, 56, 0.19, icon),
  mug: (p, icon) => path("M72 34H84Q94 34 94 46V56Q94 70 72 70", "none", `stroke="${p.k}" stroke-width="10"`) + path("M72 34H84Q94 34 94 46V56Q94 70 72 70", "none", `stroke="${p.a}" stroke-width="4"`) + path("M12 18H74V82Q74 88 68 88H18Q12 88 12 82z", p.a, `stroke="${p.k}" stroke-width="3"`) + circle(43, 53, 24, p.l) + at(43, 53, 0.18, icon),
  tote: (p, icon) => path("M34 36V20Q34 8 50 8T66 20V36", "none", `stroke="${p.k}" stroke-width="5"`) + path("M16 34H84L88 94H12z", p.l, `stroke="${p.k}" stroke-width="3" stroke-linejoin="round"`) + at(50, 65, 0.22, icon),
  badge: (p, icon) => circle(50, 50, 42, p.a, `stroke="${p.k}" stroke-width="3"`) + circle(50, 50, 33, p.l) + at(50, 50, 0.24, icon),
  towel: (p, icon) => rect(20, 6, 60, 88, p.l, `stroke="${p.k}" stroke-width="3"`) + rect(21.5, 14, 57, 6, p.b) + rect(21.5, 80, 57, 6, p.b) + at(50, 50, 0.23, icon),
  poster: (p, icon) => rect(18, 6, 64, 88, p.b, `stroke="${p.k}" stroke-width="3"`) + rect(24, 12, 52, 50, p.l) + at(50, 37, 0.21, icon) + rect(30, 70, 40, 5, p.l) + rect(36, 80, 28, 4, p.l) + path("M50 6V94M18 50H82", "none", `stroke="${p.k}" stroke-width="1" opacity=".35"`)
};
function merchArt(b, plan, look) {
  const { p } = plan;
  if (MERCH[look]) return smallPicture(MERCH[look](p, drawArt(plan.plain, p, 8)));
  return smallPicture(at(50, 50, 0.42, drawArt(ART[look] ? look : "ham", p, 16, p.l) + drawArt(ART[look] ? look : "ham", p, 6)));
}

// The band photo: everyone in the band as a dressed-up illustration.
function bandPhoto(b, plan, members) {
  const kit = KITS[b.genre], { p } = plan, r = seeded(b.seed ^ 0x3c9), size = 400 / members.length, icons = [...kit.icons], rides = new Set();
  const line = members.map((_, i) => {
    const icon = i ? icons.splice(Math.floor(r() * icons.length), 1)[0] : plan.plain;
    let dressed;
    for (let tries = 0; tries < 6 && (!dressed || rides.has(dressed.ride)); tries++) dressed = makeCombo({ ...b, art: 5, seed: Math.floor(r() * 2 ** 31) }, icon, [], kit.icons);
    if (dressed.ride) rides.add(dressed.ride);
    const s = Math.min(0.72, size / 214);
    return at(size * (i + 0.5), 344 - 103 * s + (i % 2 ? 0 : 6), s, drawArt(dressed, p, 16, p.l) + drawArt(dressed, p, 6), r() * 8 - 4);
  }).join("");
  return `<svg class="photo" viewBox="0 170 400 190" aria-hidden="true">${kit.bg({ ...plan, r, id: "photo", layout: "hero" })}${rect(0, 322, 400, 40, p.k)}${line}</svg>`;
}

/* ---------- The page ---------- */
const storyPhoto = band => bandPhoto(band, posterPlan(band), withStory(band).story.members);
function storyPage(band) {
  const story = withStory(band).story, plan = posterPlan(band), para = text => `<p>${esc(text)}</p>`;
  return para(story.start) +
    `<ul class="members" aria-label="Band members">${story.members.map(([name, plays, now]) => `<li><strong>${esc(name)}</strong> <span>${esc(plays)}</span>${now ? ` <small>${esc(now)}</small>` : ""}</li>`).join("")}</ul>` +
    para(story.middle) + story.more.map(para).join("") +
    `<dl>${story.facts.map(([heading, text]) => `<div><dt>${esc(heading)}</dt><dd>${esc(text)}</dd></div>`).join("")}</dl>` +
    para(story.end) +
    `<h3>Discography</h3><ol class="records">${story.records.map(([year, title, format, note], i) =>
      `<li>${sleeveArt(band, plan, title, i)}<div><strong>${esc(title)}</strong> <span>${esc(format)}, ${esc(year)}</span> <small>${esc(note)}</small></div></li>`).join("")}</ol>` +
    `<h3>Elusive merch</h3><ul class="merch">${story.merch.map(([name, look, price, rarity]) =>
      `<li>${merchArt(band, plan, look)}<div><strong>${esc(name)}</strong> <span>${esc(price)}</span> <small role="status">${esc(rarity)}</small><button type="button" class="buy" aria-label="Try to buy: ${esc(name)}">Try to buy</button></div></li>`).join("")}</ul>`;
}

// Nobody has ever managed to buy anything.
let excuses = [];
function missedIt(band) {
  if (!excuses.length) excuses = [...TALES.missed].sort(() => Math.random() - 0.5);
  return excuses.pop().replace("{member}", withStory(band).story.members[0][0].replace(/ \(.*\)$/, ""));
}
