"use strict";
/* Hear the band: a few seconds of music made on the spot, with no sound files.
   The tune comes from the band's seed, so a saved band always plays the same one. */

const SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], folk: [0, 2, 4, 7, 9], blues: [0, 3, 5, 6, 7, 10], raga: [0, 1, 4, 5, 7, 8, 11] };
const each = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };
const hz = note => 440 * 2 ** ((note - 69) / 12);

// The instruments. Every sound is booked in advance at time t (seconds).
function makeKit(ctx, out, r) {
  const sources = [];
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = r() * 2 - 1;
  const start = (node, t, end) => { node.start(t); node.stop(end); sources.push(node); };
  const filter = (type, freq, q = 1, to = out) => {
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(to);
    return f;
  };
  // Makes an effect that sounds can be sent to.
  const crunch = (amount, tone, vol) => {
    const shaper = ctx.createWaveShaper(), g = ctx.createGain();
    shaper.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * amount));
    g.gain.value = vol;
    shaper.connect(filter("lowpass", tone, 0.7, g));
    g.connect(out);
    return shaper;
  };
  const echo = (time, feedback) => {
    const d = ctx.createDelay(2), g = ctx.createGain();
    d.delayTime.value = time; g.gain.value = feedback;
    d.connect(g); g.connect(d); g.connect(out);
    return d;
  };
  const tone = (t, note, len, { type = "sine", vol = 0.2, attack, release, to = out, slide, detune = 0, wobble = 0, rate = 5.5, wait = 0 } = {}) => {
    const o = ctx.createOscillator(), gain = ctx.createGain();
    o.type = type; o.detune.value = detune;
    o.frequency.setValueAtTime(hz(note), t);
    if (slide !== undefined) o.frequency.exponentialRampToValueAtTime(hz(slide), t + len);
    if (wobble) {
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = rate;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(wobble, t + wait + 0.1);
      lfo.connect(depth); depth.connect(o.detune);
      start(lfo, t, t + len + 0.3);
    }
    shape(gain.gain, t, len, vol, attack, release);
    o.connect(gain); gain.connect(to);
    start(o, t, t + len + 0.3);
  };
  function shape(g, t, len, vol, attack = 0.005, release = 0.05) {
    const end = Math.max(t + attack, t + len - release);
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(vol, t + attack);
    g.setValueAtTime(vol, end);
    g.linearRampToValueAtTime(0, end + release);
  }
  const noise = (t, len, { type = "highpass", freq = 6000, q = 0.7, vol = 0.2, to = out, attack = 0.001, slide } = {}) => {
    const n = ctx.createBufferSource(), g = ctx.createGain(), f = filter(type, freq, q, g);
    if (slide) { f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(slide, t + len); }
    n.buffer = hiss; n.loop = true;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, t + attack + len);
    n.connect(f); g.connect(to);
    start(n, t, t + attack + len + 0.05);
  };
  // A plucked string: a burst of noise going round and round, losing its edge each time.
  const strings = {};
  const pluck = (t, note, { vol = 0.4, bright = 0.5, len = 1.4, to = out, bend } = {}) => {
    const key = `${note}/${bright}/${len}`;
    if (!strings[key]) {
      const period = Math.round(ctx.sampleRate / hz(note)), wave = ctx.createBuffer(1, Math.round(ctx.sampleRate * len), ctx.sampleRate), w = wave.getChannelData(0);
      for (let i = 0; i < w.length; i++) w[i] = i < period ? r() * 2 - 1 : (w[i - period] * bright + (w[i - period - 1] || 0) * (1 - bright)) * 0.996;
      strings[key] = wave;
    }
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = strings[key];
    if (bend) { s.playbackRate.setValueAtTime(1, t); s.playbackRate.linearRampToValueAtTime(2 ** (bend / 12), t + 0.18); s.playbackRate.linearRampToValueAtTime(1, t + 0.5); }
    g.gain.setValueAtTime(vol, t);
    g.gain.linearRampToValueAtTime(0, t + len * 0.95);
    s.connect(g); g.connect(to);
    start(s, t, t + len);
  };
  const kick = (t, vol = 0.8) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    o.connect(g); g.connect(out);
    start(o, t, t + 0.35);
  };
  const snare = (t, vol = 0.35, len = 0.18) => { noise(t, len, { type: "bandpass", freq: 1900, q: 0.5, vol }); tone(t, 55, 0.09, { type: "triangle", vol: vol * 0.8, slide: 45 }); };
  const hat = (t, vol = 0.1, len = 0.05) => noise(t, len, { freq: 8000, vol });
  const clap = (t, vol = 0.3) => [0, 0.012, 0.026].forEach(d => noise(t + d, 0.09, { type: "bandpass", freq: 1300, q: 1.1, vol }));
  const bell = (t, note, vol = 0.12, len = 2.5) => [0, 12, 15.4, 19.1, 24.3].forEach((step, i) => tone(t, note + step, len / (1 + i * 0.5), { vol: vol / (1 + i * 0.6), release: len / (1 + i * 0.5) * 0.9 }));
  // A singer: a buzz shaped by the mouth. Vowels are the two loudest bands of the voice.
  const VOWELS = { ooh: [320, 800], aah: [760, 1250], hey: [480, 1900], baa: [650, 1700] };
  const sing = (t, note, len, vowel = "ooh", { vol = 0.3, slide, wobble = 22, rate = 5.5, attack = 0.06 } = {}) => VOWELS[vowel].forEach((f, i) => tone(t, note, len, { type: "sawtooth", vol: vol / (1 + i), slide, attack, release: 0.12, wobble, rate, wait: 0.15, to: filter("bandpass", f, 6) }));
  return { sources, tone, noise, pluck, kick, snare, hat, clap, bell, sing, crunch, echo, filter };
}

// Each genre books its notes and returns how long the tune lasts.
const TUNES = {
  // Two enormous chords, very slowly, then a very small triangle.
  doom(k, r) {
    const amp = k.crunch(9, 1500, 0.24), beat = between({ r }, 1.05, 1.3), root = 28 + Math.floor(r() * 4), riff = pick([[0, 1, 0, 6], [0, 6, 5, 1], [0, 3, 1, 0], [0, 0, 1, -2]], r);
    riff.forEach((step, i) => {
      const t = i * beat * 1.5, len = beat * 1.5;
      [0, 7, 12].forEach((n, j) => [-9, 8].forEach(detune => k.tone(t, root + step + n, len, { type: "sawtooth", vol: 0.16, detune: detune + j * 3, to: amp, release: 0.2, slide: i === 3 ? root + step + n - 1 : undefined })));
      k.kick(t, 1); k.snare(t + beat * 0.75, 0.4, 0.5); k.noise(t, 1.2, { freq: 5000, vol: 0.1 });
    });
    k.bell(0, 45, 0.16, 4); k.bell(beat * 3, 45, 0.16, 4);
    const end = beat * 6;
    k.sing(beat * 3, 38, beat * 2.4, "ooh", { vol: 0.5, slide: 33, wobble: 40, rate: 4 });
    k.bell(end + 0.7, 96, 0.09, 1.4);
    return end + 2.2;
  },
  // Banjo, stomping, a shaky whistle and one sheep.
  folk(k, r) {
    const beat = 60 / between({ r }, 104, 124), root = 55 + Math.floor(r() * 5), chords = pick([[0, 5, 7, 0], [0, 9, 5, 7], [0, 7, 5, 0]], r);
    chords.forEach((c, bar) => {
      const t = bar * 4 * beat, shape = c === 9 ? [0, 3, 7, 12] : [0, 4, 7, 12];
      [0, 2, 1, 3, 2, 1, 3, 2].forEach((n, i) => k.pluck(t + i * beat / 2 + r() * 0.02, root + c - (c > 6 ? 12 : 0) + shape[n], { vol: 0.42, bright: 0.72, len: 0.9 }));
      [0, 2].forEach(b => k.kick(t + b * beat, 0.6)); [1, 3].forEach(b => k.clap(t + b * beat, 0.16));
    });
    let step = 4;
    for (let b = 4; b < 16; b += pick([1, 1, 2, 0.5], r)) {
      step = Math.max(0, Math.min(9, step + pick([-2, -1, -1, 1, 1, 2], r)));
      k.tone(b * beat, root + 12 + SCALES.folk[step % 5] + 12 * Math.floor(step / 5), beat * 0.9, { type: "triangle", vol: 0.13, attack: 0.05, wobble: 28, detune: r() * 50 - 25 });
    }
    const end = 16 * beat;
    [0, 4, 7, 12].forEach((n, i) => k.pluck(end + i * 0.05, root + n, { vol: 0.4, bright: 0.7, len: 1.4 }));
    k.sing(end + 0.8, 57 + r() * 5, 0.9, "baa", { vol: 0.7, wobble: 130, rate: 9, attack: 0.03 });
    return end + 2;
  },
  // Night driving, then the computer crashes.
  synth(k, r) {
    const beat = 60 / between({ r }, 96, 112), root = 45 + Math.floor(r() * 5), chords = pick([[0, 8, 3, 10], [0, 3, 10, 5], [0, 10, 8, 10]], r), delay = k.echo(beat * 0.75, 0.35), soft = k.filter("lowpass", 1100);
    chords.forEach((c, bar) => {
      const t = bar * 4 * beat, shape = [3, 8, 10].includes(c) ? [0, 4, 7] : [0, 3, 7], low = root + c - (c > 6 ? 12 : 0);
      shape.forEach(n => [-8, 8].forEach(detune => k.tone(t, low + 12 + n, 4 * beat, { type: "sawtooth", vol: 0.045, detune, attack: 0.2, release: 0.2, to: soft })));
      each(8, i => { k.tone(t + i * beat / 2, low - 12, beat * 0.4, { type: "sawtooth", vol: 0.2, to: soft }); });
      each(16, i => { const n = low + 24 + shape[i % 3] + (i % 6 > 2 ? 12 : 0); k.tone(t + i * beat / 4, n, beat * 0.2, { type: "square", vol: 0.035 }); if (i % 4 === 0) k.tone(t + i * beat / 4, n, beat * 0.2, { type: "square", vol: 0.04, to: delay }); });
      [0, 2].forEach(b => k.kick(t + b * beat)); [1, 3].forEach(b => { k.snare(t + b * beat, 0.4, 0.28); k.noise(t + b * beat, 0.3, { type: "bandpass", freq: 900, vol: 0.16 }); });
      const top = shape[Math.floor(r() * 3)];
      if (bar) k.tone(t, low + 24 + top, 2.6 * beat, { type: "sawtooth", vol: 0.09, attack: 0.04, wobble: 24, wait: 0.4, slide: low + 24 + top, to: delay });
      if (bar) k.tone(t, low + 24 + top, 2.6 * beat, { type: "sawtooth", vol: 0.08, attack: 0.04, wobble: 24, wait: 0.4 });
    });
    const end = 16 * beat;
    k.tone(end, 81, 0.18, { type: "square", vol: 0.1 }); k.tone(end + 0.24, 69, 0.55, { type: "square", vol: 0.1 });
    return end + 1.1;
  },
  // Four clicks, no thinking, guitar dropped.
  punk(k, r) {
    const beat = 60 / between({ r }, 196, 224), root = 40 + Math.floor(r() * 5), amp = k.crunch(16, 3800, 0.17), riff = pick([[0, 5, 7, 5], [0, 3, 5, 3], [0, 0, 8, 7], [0, 7, 9, 5]], r), start = beat * 4;
    each(4, i => { k.noise(i * beat, 0.03, { type: "bandpass", freq: 2600, q: 4, vol: 0.7 }); });
    k.sing(0, 60, 0.12, "aah", { vol: 0.5 }); k.sing(beat, 61, 0.12, "ooh", { vol: 0.5 }); k.sing(beat * 2, 63, 0.12, "hey", { vol: 0.5 }); k.sing(beat * 3, 65, 0.16, "aah", { vol: 0.6 });
    for (let i = 0; i < 48; i++) {
      const t = start + i * beat / 2 + r() * 0.012, n = root + riff[(i >> 3) % 4];
      [0, 7, 12].forEach(x => k.tone(t, n + x, beat * 0.46, { type: "sawtooth", vol: 0.2, detune: r() * 24 - 12, to: amp, release: 0.02 }));
      k.tone(t, n - 12, beat * 0.45, { type: "triangle", vol: 0.24 });
      if (i % 4 === 0 || i % 8 === 6) k.kick(t, 0.8);
      if (i % 4 === 2) k.snare(t, 0.42);
      k.hat(t, 0.13);
    }
    [1, 4].forEach(bar => [0, 1, 2].forEach(i => k.sing(start + (bar * 4 + i) * beat, 62 + (i === 1 ? 2 : 0), beat * 0.7, pick(["hey", "aah"], r), { vol: 0.8, slide: 59, wobble: 0, attack: 0.01 })));
    const end = start + 24 * beat;
    k.noise(end, 1.6, { freq: 4000, vol: 0.25 }); [0, 1, 6].forEach(x => k.tone(end, root + x, 0.9, { type: "sawtooth", vol: 0.2, to: amp, release: 0.7 }));
    k.tone(end + 0.4, 84, 1.7, { vol: 0.06, attack: 0.8, slide: 88 });
    return end + 2.2;
  },
  // Something droning, something twanging, something backwards, a cuckoo.
  psych(k, r) {
    const beat = 60 / between({ r }, 84, 98), root = 45 + Math.floor(r() * 5), delay = k.echo(beat * 0.5, 0.5);
    const swirl = k.filter("bandpass", 500, 1.4);
    each(9, i => { swirl.frequency.linearRampToValueAtTime(i % 2 ? 1700 : 420, i * beat * 2); });
    [0, 7, 12, 12.1].forEach(n => k.tone(0, root + n, 16 * beat, { type: "sawtooth", vol: 0.13, attack: 1.2, release: 1.2, to: swirl }));
    let step = 7;
    for (let b = 1; b < 15; b += pick([0.5, 0.5, 1, 1.5], r)) {
      step = Math.max(0, Math.min(13, step + pick([-2, -1, 1, 2, 3, -3], r)));
      const n = root + 12 + SCALES.raga[step % 7] + 12 * Math.floor(step / 7), bend = r() < 0.35 ? pick([1, 2, -1], r) : 0;
      k.pluck(b * beat, n, { vol: 0.42, bright: 0.86, len: 1.6, bend }); k.pluck(b * beat, n, { vol: 0.25, bright: 0.86, len: 1.6, bend, to: delay });
    }
    each(16, b => { k.kick(b * beat, b % 4 ? 0.25 : 0.6); if (b % 2) k.hat(b * beat, 0.09, 0.12); if (b % 4 === 3) k.kick(b * beat + beat / 2, 0.35); });
    [3, 7, 11].forEach(b => k.noise(b * beat, 0.1, { type: "bandpass", freq: 700, vol: 0.2, attack: beat * 0.9, slide: 3000 }));
    const end = 16 * beat;
    [0, 0.75].forEach(d => { k.tone(end + d, 79, 0.2, { vol: 0.22, attack: 0.03 }); k.tone(end + d + 0.27, 75, 0.3, { vol: 0.22, attack: 0.03 }); });
    return end + 1.8;
  },
  // Everyone plays a different song. One person claps.
  jazz(k, r) {
    const beat = 60 / between({ r }, 150, 186), root = 38 + Math.floor(r() * 5), changes = pick([[0, 9, 2, 7], [2, 7, 0, 9], [0, 1, 0, 6]], r);
    let step = 5;
    for (let b = 0; b < 24; b++) {
      const t = b * beat, c = changes[(b >> 2) % 4];
      k.pluck(t, root + c + pick(b % 4 ? [3, 4, 5, 7, 10, 11] : [0], r) - (c > 6 ? 12 : 0), { vol: 0.75, bright: 0.5, len: 0.8 });
      k.noise(t, 0.25, { freq: 7500, vol: 0.08 }); if (b % 2) { k.noise(t + beat * 0.66, 0.16, { freq: 7500, vol: 0.06 }); k.hat(t, 0.1); }
      if (r() < 0.42) { const at = t + (r() < 0.5 ? beat * 0.66 : 0); [4, 10, 14, pick([18, 21, 13], r)].forEach(n => k.tone(at, root + 24 + c - (c > 6 ? 12 : 0) + n, 0.3, { type: "triangle", vol: 0.075, release: 0.25 })); }
      if (b > 5 && r() < 0.8) (r() < 0.5 ? [0, 0.33, 0.66] : [0, 0.66]).forEach(d => {
        step = Math.max(0, Math.min(14, step + pick([-2, -1, 1, 2, 4, -4], r)));
        const n = root + 36 + SCALES.blues[step % 6] + 12 * Math.floor(step / 6) + (r() < 0.25 ? 1 : 0);
        k.tone(t + d * beat, n, beat * 0.34, { type: "sawtooth", vol: 0.11, attack: 0.02, wobble: 14, to: k.filter("lowpass", 1600, 3) });
      });
    }
    const end = 24 * beat;
    [0, 4, 6, 10, 13, 15].forEach(n => k.tone(end, root + 24 + n, 1.6, { type: "triangle", vol: 0.08, release: 1.3 }));
    [1.7, 2.3, 2.85].forEach(d => k.clap(end + d, 0.3));
    return end + 3.4;
  },
  // Oohs, finger clicks and a key change that wasn't needed.
  boyband(k, r) {
    const beat = 60 / between({ r }, 82, 94), root = 48 + Math.floor(r() * 4), chords = pick([[0, 7, 9, 5], [0, 9, 5, 7], [5, 7, 0, 9]], r);
    const tune = chords.map(() => [pick([4, 7], r), pick([7, 9, 5], r), pick([4, 2], r)]);
    for (let bar = 0; bar < 6; bar++) {
      const t = bar * 4 * beat - (bar > 3 ? 8 * beat : 0), up = bar > 3 ? 2 : 0;
      if (bar === 2 || bar === 3) continue; // straight to the key change
      const c = chords[bar % 4], shape = c === 9 ? [0, 3, 7] : [0, 4, 7], low = root + up + c - (c > 6 ? 12 : 0);
      shape.forEach((n, i) => { k.tone(t, low + 12 + n, 4 * beat, { type: "triangle", vol: 0.075, attack: 0.1, release: 0.3 }); k.sing(t, low + 12 + n, 3.8 * beat, "ooh", { vol: 0.2, detune: i * 4 }); });
      k.tone(t, low - 12, 3.6 * beat, { vol: 0.32, attack: 0.02 });
      [1, 3].forEach(b => k.noise(t + b * beat, 0.05, { type: "bandpass", freq: 2300, q: 3, vol: 0.7 })); [0, 2.5].forEach(b => k.kick(t + b * beat, 0.6));
      tune[bar % 4].forEach((n, i) => k.sing(t + [0, 1.5, 2.5][i] * beat, root + up + 12 + n, beat * [1.4, 0.9, 1.4][i], "aah", { vol: 0.42, wobble: 38 }));
      if (bar === 1) k.noise(t + 2 * beat, 0.2, { freq: 3000, vol: 0.1, attack: 1.9 * beat }); // wind machine
      if (bar === 4) k.bell(t, 84 + up, 0.05, 2);
    }
    const end = 16 * beat;
    [0, 4, 7, 12].forEach((n, i) => k.sing(end + i * 0.28, root + 2 + 12 + n, 2.4 - i * 0.28, "ooh", { vol: 0.32, wobble: 30 }));
    return end + 2.7;
  },
  // Gets faster until somebody trips over the plug.
  euro(k, r) {
    let beat = 60 / between({ r }, 134, 142), t = 0;
    const root = 45 + Math.floor(r() * 5), chords = pick([[0, 8, 3, 10], [0, 3, 10, 8], [0, 0, 8, 10]], r), riff = Array.from({ length: 8 }, () => pick([0, 1, 2, 3, null, 2], r)), soft = k.filter("lowpass", 2600);
    for (let b = 0; b < 32; b++) {
      const c = chords[(b >> 3) % 4], shape = [3, 8, 10].includes(c) ? [0, 4, 7, 12] : [0, 3, 7, 12], low = root + c - (c > 6 ? 12 : 0);
      k.kick(t, 0.95); k.tone(t + beat / 2, low - 12, beat * 0.4, { type: "sawtooth", vol: 0.3, to: soft }); k.noise(t + beat / 2, 0.08, { freq: 7000, vol: 0.16 });
      if (b % 2) k.clap(t, 0.2);
      if (b > 7) [0, 1].forEach(h => { const n = riff[(b * 2 + h) % 8]; if (n !== null) [-14, 0, 14].forEach(detune => k.tone(t + h * beat / 2, low + 24 + shape[n], beat * 0.42, { type: "sawtooth", vol: 0.055, detune, to: soft })); });
      if (b % 8 === 7) k.sing(t, 64, 0.2, "hey", { vol: 1, slide: 60, wobble: 0, attack: 0.01 });
      t += beat;
      if (b > 15) beat *= 0.975;
    }
    [0, 12, 15.9, 19].forEach(n => k.tone(t, root + 12 + n, 1.1, { type: "sawtooth", vol: 0.1, slide: root - 24 + n / 4, to: soft }));
    k.noise(t + 1.2, 0.05, { type: "bandpass", freq: 500, vol: 0.6 });
    return t + 1.6;
  }
};

// Books a band's whole tune on ctx, starting at 0 on the kit's clock. Returns [length, sources].
function playTune(ctx, out, band) {
  const r = seeded(band.seed ^ 0x50f7), from = ctx.currentTime + 0.08, kit = makeKit(ctx, out, r), late = {};
  // Tunes count from zero, so move every sound to start from now.
  for (const name in kit) late[name] = ["tone", "noise", "pluck", "kick", "snare", "hat", "clap", "bell", "sing"].includes(name) ? (t, ...rest) => kit[name](t + from, ...rest) : kit[name];
  return [TUNES[band.genre](late, r) + 0.08, kit.sources];
}

let sound, playing = null;
function stopTune() {
  if (!playing) return;
  const { fader, sources, timer, done } = playing;
  playing = null;
  clearTimeout(timer);
  fader.gain.setTargetAtTime(0, sound.currentTime, 0.03);
  setTimeout(() => { sources.forEach(s => { try { s.stop(); } catch { /* already finished */ } }); fader.disconnect(); }, 200);
  done();
}
function startTune(band, done) {
  stopTune();
  sound ??= new (window.AudioContext || window.webkitAudioContext)();
  if (navigator.audioSession) navigator.audioSession.type = "playback"; // plays even with an iPhone's silent switch on
  sound.resume();
  const fader = sound.createGain(), limit = sound.createDynamicsCompressor();
  fader.gain.value = 0.7;
  limit.threshold.value = -10; limit.ratio.value = 12;
  limit.connect(fader); fader.connect(sound.destination);
  const [length, sources] = playTune(sound, limit, band);
  playing = { fader, sources, done, timer: setTimeout(stopTune, length * 1000 + 150) };
}
