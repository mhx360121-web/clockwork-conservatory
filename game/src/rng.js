// Deterministic seeded random number generation for The Clockwork Conservatory.
// Every run, map, shuffle and enemy pattern flows from one seed, so a run can be
// replayed exactly with ?seed=<number> and screenshots are stable between visits.

export function hashSeed(text) {
  // FNV-1a style hash: turns any seed string into a 32-bit unsigned integer.
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seed) {
    this.state = (typeof seed === "number" ? seed >>> 0 : hashSeed(seed)) || 1;
    this.seedLabel = String(seed);
  }

  // mulberry32: small, fast, good enough distribution for card shuffles.
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  chance(probability) {
    return this.next() < probability;
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  // Weighted pick: entries are [value, weight] pairs.
  weighted(pairs) {
    let total = 0;
    for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [value, w] of pairs) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return pairs[pairs.length - 1][0];
  }

  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  sample(list, count) {
    return this.shuffle(list).slice(0, count);
  }

  // An independent stream derived from this one, for one-off rolls that must
  // not disturb the main sequence (event flavour, name picking).
  fork(label) {
    return new Rng(hashSeed(this.seedLabel + ":" + label) ^ this.state);
  }
}

export function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const raw = params.get("seed");
  if (raw !== null && raw !== "") return raw;
  // A fresh run gets a readable seed the player can share or replay.
  return String(Math.floor(Math.random() * 900000) + 100000);
}

export function shotFromUrl() {
  const params = new URLSearchParams(location.search);
  return params.get("shot") || "";
}
