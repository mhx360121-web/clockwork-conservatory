// Enemy roster for The Clockwork Conservatory: greenhouse pests and automata.
// Each enemy has a readable intent cycle; the UI always previews the next move
// (attack damage, block, buff or debuff) before the player commits energy.

export const ENEMIES = {
  aphid: {
    name: "Brass Aphid", hp: [18, 24], art: "aphid", scale: 0.85,
    moves: [
      { kind: "attack", damage: 6, label: "Bite" },
      { kind: "attack", damage: 4, hits: 2, label: "Nibble twice" },
      { kind: "buff", strength: 2, label: "Sip sap" },
    ],
  },
  snail: {
    name: "Gear Snail", hp: [30, 38], art: "snail", scale: 1,
    moves: [
      { kind: "block", block: 9, label: "Retreat into shell" },
      { kind: "attack", damage: 9, label: "Shell slam" },
      { kind: "attack", damage: 7, weak: 1, label: "Slime trail" },
    ],
  },
  moth: {
    name: "Dustwing Moth", hp: [22, 28], art: "moth", scale: 0.95,
    moves: [
      { kind: "attack", damage: 7, label: "Wing buffet" },
      { kind: "debuff", weak: 2, label: "Dust cloud" },
      { kind: "attack", damage: 5, hits: 2, label: "Flutter strikes" },
    ],
  },
  sproutGolem: {
    name: "Sprout Golem", hp: [40, 50], art: "golem", scale: 1.1,
    moves: [
      { kind: "attack", damage: 11, label: "Root fist" },
      { kind: "buff", strength: 3, label: "Photosynthesize" },
      { kind: "attack", damage: 8, vulnerable: 1, label: "Cracking blow" },
    ],
  },
  wateringBot: {
    name: "Runaway Watering Bot", hp: [34, 42], art: "bot", scale: 1,
    moves: [
      { kind: "attack", damage: 6, hits: 3, label: "Pressure spray" },
      { kind: "block", block: 12, label: "Steam veil" },
      { kind: "attack", damage: 13, label: "Boiler burst" },
    ],
  },
  vineSerpent: {
    name: "Vine Serpent", hp: [36, 44], art: "serpent", scale: 1.05,
    moves: [
      { kind: "attack", damage: 8, poison: 2, label: "Venomous thorns" },
      { kind: "attack", damage: 12, label: "Constrict" },
      { kind: "debuff", vulnerable: 2, label: "Hypnotic bloom" },
    ],
  },
  wasp: {
    name: "Clockwork Wasp", hp: [26, 32], art: "wasp", scale: 0.9,
    moves: [
      { kind: "attack", damage: 5, hits: 3, label: "Triple sting" },
      { kind: "buff", strength: 2, label: "Wind up" },
      { kind: "attack", damage: 14, label: "Diving sting" },
    ],
  },
  mirrorFern: {
    name: "Mirror Fern", hp: [44, 54], art: "fern", scale: 1.1,
    moves: [
      { kind: "block", block: 14, thorns: 3, label: "Glass fronds" },
      { kind: "attack", damage: 10, label: "Light lance" },
      { kind: "attack", damage: 7, weak: 1, label: "Dazzle" },
    ],
  },
  // Elites: bigger, meaner, and they drop a relic.
  hedgeKnight: {
    name: "Hedge Knight", hp: [92, 104], art: "knight", scale: 1.3, elite: true,
    moves: [
      { kind: "attack", damage: 13, label: "Topiary lance" },
      { kind: "block", block: 16, label: "Hedge wall" },
      { kind: "attack", damage: 7, hits: 2, label: "Shear blades" },
      { kind: "buff", strength: 3, label: "Sharpen thorns" },
    ],
  },
  boilerToad: {
    name: "Boiler Toad", hp: [105, 118], art: "toad", scale: 1.35, elite: true,
    moves: [
      { kind: "attack", damage: 9, hits: 2, label: "Steam belch" },
      { kind: "debuff", weak: 2, vulnerable: 1, label: "Soot cloud" },
      { kind: "attack", damage: 18, label: "Boiler leap" },
      { kind: "block", block: 18, label: "Iron hide" },
    ],
  },
  // The boss at the top of the glass tower.
  conservator: {
    name: "The Grand Conservator", hp: [185, 185], art: "conservator", scale: 1.55, boss: true,
    moves: [
      { kind: "attack", damage: 14, label: "Pruning decree" },
      { kind: "summon", label: "Wind the gardeners" },
      { kind: "attack", damage: 8, hits: 3, label: "Gear storm" },
      { kind: "block", block: 22, strength: 2, label: "Glass dome" },
      { kind: "attack", damage: 22, label: "Final harvest" },
      { kind: "debuff", weak: 2, vulnerable: 2, label: "Winter edict" },
    ],
  },
};

const NORMAL_POOLS = [
  ["aphid", "aphid"],
  ["aphid", "moth"],
  ["snail"],
  ["moth", "moth"],
  ["sproutGolem"],
  ["aphid", "snail"],
  ["wasp"],
  ["wateringBot"],
  ["vineSerpent"],
  ["moth", "wasp"],
  ["mirrorFern"],
  ["sproutGolem", "aphid"],
  ["wateringBot", "moth"],
  ["vineSerpent", "aphid"],
];

export function encounterFor(rng, kind, floor) {
  if (kind === "boss") return ["conservator"];
  if (kind === "elite") return [rng.pick(["hedgeKnight", "boilerToad"])];
  // Early floors stay gentle; deeper floors unlock the nastier pairings.
  const unlocked = NORMAL_POOLS.slice(0, Math.min(NORMAL_POOLS.length, 5 + floor * 2));
  return rng.pick(unlocked).slice();
}

export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const hpBonus = def.boss ? 0 : Math.max(0, floor - 2) * 2;
  const maxHp = rng.int(def.hp[0], def.hp[1]) + hpBonus;
  return {
    uid: id + "-" + Math.floor(rng.next() * 1e9),
    id,
    name: def.name,
    art: def.art,
    scale: def.scale,
    elite: !!def.elite,
    boss: !!def.boss,
    hp: maxHp,
    maxHp,
    block: 0,
    strength: 0,
    poison: 0,
    vulnerable: 0,
    weak: 0,
    thorns: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    summoned: false,
  };
}

export function currentMove(enemy) {
  return ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
}

export function advanceMove(enemy) {
  enemy.moveIndex = (enemy.moveIndex + 1) % ENEMIES[enemy.id].moves.length;
}

export function isBossKind(kind) {
  return kind === "boss";
}

// The intent preview the player plans around: icon, headline number, tooltip.
export function intentPreview(enemy) {
  const move = currentMove(enemy);
  const dmg = (base) => Math.max(0, Math.floor((base + enemy.strength) * (enemy.weak > 0 ? 0.75 : 1)));
  if (move.kind === "attack") {
    const per = dmg(move.damage);
    const hits = move.hits || 1;
    return {
      icon: "⚔",
      headline: hits > 1 ? `${per}×${hits}` : String(per),
      label: move.label,
      detail: `${move.label}: ${per} damage${hits > 1 ? `, ${hits} times` : ""}` +
        (move.weak ? `, applies ${move.weak} Wilted` : "") +
        (move.vulnerable ? `, applies ${move.vulnerable} Exposed` : "") +
        (move.poison ? `, applies ${move.poison} Rot` : ""),
      danger: per * hits,
    };
  }
  if (move.kind === "block") {
    return { icon: "🛡", headline: String(move.block), label: move.label,
      detail: `${move.label}: gains ${move.block} Block`, danger: 0 };
  }
  if (move.kind === "buff") {
    return { icon: "⬆", headline: "+" + (move.strength || 0), label: move.label,
      detail: `${move.label}: gains ${move.strength || 0} Vigor`, danger: 0 };
  }
  if (move.kind === "debuff") {
    return { icon: "☠", headline: "!", label: move.label,
      detail: `${move.label}: debuffs you`, danger: 4 };
  }
  return { icon: "✦", headline: "?", label: move.label,
    detail: `${move.label}: something is coming`, danger: 6 };
}
