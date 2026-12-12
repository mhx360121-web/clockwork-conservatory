// Card and relic definitions for The Clockwork Conservatory.
// Cards are data, not code: combat.js interprets the effect fields, so new cards
// are one object literal. `up` holds the upgraded values shown with a "+" suffix.

export const RARITY = {
  starter: { label: "Starter", color: "#9db8a4" },
  common: { label: "Common", color: "#cfe3d2" },
  uncommon: { label: "Uncommon", color: "#7fd4c1" },
  rare: { label: "Rare", color: "#f2c14e" },
};

export const CARD_TYPES = {
  attack: { label: "Attack", icon: "⚔" },
  skill: { label: "Skill", icon: "✿" },
  power: { label: "Power", icon: "⚙" },
};

// Effect fields understood by combat: damage, hits, block, draw, energy, heal,
// poison (Rot), vulnerable (Exposed), weak (Wilted), strength (Vigor),
// thorns, regen (Photosynthesis), exhaustSelf, allEnemies, strengthLossless.
export const CARDS = {
  pruningShears: {
    name: "Pruning Shears", cost: 1, type: "attack", rarity: "starter", art: "shears",
    text: "Deal 6 damage.", damage: 6, up: { damage: 9, text: "Deal 9 damage." },
  },
  barkShield: {
    name: "Bark Shield", cost: 1, type: "skill", rarity: "starter", art: "bark",
    text: "Gain 5 Block.", block: 5, up: { block: 8, text: "Gain 8 Block." },
  },
  seedlingStrike: {
    name: "Seedling Strike", cost: 0, type: "attack", rarity: "common", art: "sprout",
    text: "Deal 4 damage. Draw 1 card.", damage: 4, draw: 1,
    up: { damage: 6, text: "Deal 6 damage. Draw 1 card." },
  },
  thornLash: {
    name: "Thorn Lash", cost: 1, type: "attack", rarity: "common", art: "thorn",
    text: "Deal 3 damage twice.", damage: 3, hits: 2,
    up: { damage: 4, text: "Deal 4 damage twice." },
  },
  compostTea: {
    name: "Compost Tea", cost: 1, type: "skill", rarity: "common", art: "tea",
    text: "Gain 4 Block. Draw 2 cards.", block: 4, draw: 2,
    up: { block: 7, text: "Gain 7 Block. Draw 2 cards." },
  },
  sporeCloud: {
    name: "Spore Cloud", cost: 1, type: "skill", rarity: "common", art: "spore",
    text: "Apply 4 Rot to ALL enemies.", poison: 4, allEnemies: true,
    up: { poison: 6, text: "Apply 6 Rot to ALL enemies." },
  },
  glassShard: {
    name: "Glass Shard", cost: 1, type: "attack", rarity: "common", art: "glass",
    text: "Deal 8 damage. Apply 1 Exposed.", damage: 8, vulnerable: 1,
    up: { damage: 11, vulnerable: 2, text: "Deal 11 damage. Apply 2 Exposed." },
  },
  wateringCan: {
    name: "Watering Can", cost: 1, type: "skill", rarity: "common", art: "can",
    text: "Heal 4 HP. Gain 3 Block.", heal: 4, block: 3, exhaustSelf: true,
    up: { heal: 7, block: 5, text: "Heal 7 HP. Gain 5 Block." },
  },
  gearToss: {
    name: "Gear Toss", cost: 1, type: "attack", rarity: "common", art: "gear",
    text: "Deal 7 damage. Gain 1 Energy next turn.", damage: 7, energyNext: 1,
    up: { damage: 10, text: "Deal 10 damage. Gain 1 Energy next turn." },
  },
  trellisGuard: {
    name: "Trellis Guard", cost: 2, type: "skill", rarity: "common", art: "trellis",
    text: "Gain 12 Block.", block: 12, up: { block: 16, text: "Gain 16 Block." },
  },
  sunbeam: {
    name: "Sunbeam Lens", cost: 2, type: "attack", rarity: "uncommon", art: "sun",
    text: "Deal 14 damage.", damage: 14, up: { damage: 19, text: "Deal 19 damage." },
  },
  hedgeMaze: {
    name: "Hedge Maze", cost: 2, type: "skill", rarity: "uncommon", art: "hedge",
    text: "Gain 9 Block. Apply 2 Wilted to ALL enemies.", block: 9, weak: 2, allEnemies: true,
    up: { block: 12, weak: 3, text: "Gain 12 Block. Apply 3 Wilted to ALL enemies." },
  },
  rootSnare: {
    name: "Root Snare", cost: 1, type: "skill", rarity: "uncommon", art: "root",
    text: "Apply 2 Exposed and 2 Wilted.", vulnerable: 2, weak: 2,
    up: { vulnerable: 3, weak: 3, text: "Apply 3 Exposed and 3 Wilted." },
  },
  pollinator: {
    name: "Clockwork Bee", cost: 1, type: "attack", rarity: "uncommon", art: "bee",
    text: "Deal 2 damage 3 times. Gain 1 Vigor.", damage: 2, hits: 3, strength: 1,
    up: { damage: 3, text: "Deal 3 damage 3 times. Gain 1 Vigor." },
  },
  overgrowth: {
    name: "Overgrowth", cost: 1, type: "power", rarity: "uncommon", art: "vine",
    text: "Gain 2 Vigor.", strength: 2, up: { strength: 3, text: "Gain 3 Vigor." },
  },
  photosynthesis: {
    name: "Photosynthesis", cost: 1, type: "power", rarity: "uncommon", art: "leaf",
    text: "Gain 2 Photosynthesis: heal 2 HP each turn.", regen: 2,
    up: { regen: 3, text: "Gain 3 Photosynthesis: heal 3 HP each turn." },
  },
  briarArmor: {
    name: "Briar Armor", cost: 1, type: "power", rarity: "uncommon", art: "briar",
    text: "Gain 3 Thorns: attackers take 3 damage.", thorns: 3,
    up: { thorns: 5, text: "Gain 5 Thorns: attackers take 5 damage." },
  },
  fertilizer: {
    name: "Miracle Fertilizer", cost: 0, type: "skill", rarity: "uncommon", art: "bag",
    text: "Gain 2 Energy. Exhaust.", energy: 2, exhaustSelf: true,
    up: { energy: 3, text: "Gain 3 Energy. Exhaust." },
  },
  graftingKnife: {
    name: "Grafting Knife", cost: 1, type: "attack", rarity: "uncommon", art: "knife",
    text: "Deal 5 damage. Apply 5 Rot.", damage: 5, poison: 5,
    up: { damage: 7, poison: 8, text: "Deal 7 damage. Apply 8 Rot." },
  },
  hailstorm: {
    name: "Hailstorm", cost: 2, type: "attack", rarity: "rare", art: "hail",
    text: "Deal 9 damage to ALL enemies.", damage: 9, allEnemies: true,
    up: { damage: 13, text: "Deal 13 damage to ALL enemies." },
  },
  grandBloom: {
    name: "Grand Bloom", cost: 2, type: "skill", rarity: "rare", art: "bloom",
    text: "Draw 3 cards. Gain 1 Energy.", draw: 3, energy: 1,
    up: { draw: 4, text: "Draw 4 cards. Gain 1 Energy." },
  },
  ancientOak: {
    name: "Ancient Oak", cost: 3, type: "skill", rarity: "rare", art: "oak",
    text: "Gain 20 Block. Heal 6 HP.", block: 20, heal: 6,
    up: { block: 26, heal: 9, text: "Gain 26 Block. Heal 9 HP." },
  },
  midnightOrchid: {
    name: "Midnight Orchid", cost: 2, type: "attack", rarity: "rare", art: "orchid",
    text: "Deal 16 damage. Apply 3 Exposed.", damage: 16, vulnerable: 3,
    up: { damage: 22, text: "Deal 22 damage. Apply 3 Exposed." },
  },
  perpetualMotion: {
    name: "Perpetual Motion", cost: 2, type: "power", rarity: "rare", art: "wheel",
    text: "Gain 1 extra Energy every turn.", energyPerTurn: 1,
    up: { cost: 1, text: "Gain 1 extra Energy every turn." },
  },
  seedVault: {
    name: "Seed Vault", cost: 1, type: "skill", rarity: "rare", art: "vault",
    text: "Draw 2 cards. They cost 0 this turn.", draw: 2, freeDraw: true, exhaustSelf: true,
    up: { draw: 3, text: "Draw 3 cards. They cost 0 this turn." },
  },
};

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!base) throw new Error("unknown card " + instance.id);
  if (!instance.upgraded) return { ...base, id: instance.id, upgraded: false };
  return { ...base, ...(base.up || {}), id: instance.id, upgraded: true, name: base.name + "+" };
}

export function startingDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: "pruningShears", upgraded: false });
  for (let i = 0; i < 4; i++) deck.push({ id: "barkShield", upgraded: false });
  deck.push({ id: "sporeCloud", upgraded: false });
  deck.push({ id: "seedlingStrike", upgraded: false });
  return deck;
}

export function rewardPool(rng, count, allowRare) {
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const [id, def] of Object.entries(CARDS)) {
    if (byRarity[def.rarity]) byRarity[def.rarity].push(id);
  }
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rng.weighted([
      ["common", 58],
      ["uncommon", 32],
      ["rare", allowRare ? 10 : 2],
    ]);
    const id = rng.pick(byRarity[rarity]);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen.map((id) => ({ id, upgraded: false }));
}

export const RELICS = {
  brassKey: { name: "Brass Winding Key", icon: "⚿", text: "Start each combat with 8 Block." },
  sunDial: { name: "Pocket Sundial", icon: "☀", text: "Gain 1 extra Energy on turn 1." },
  seedPouch: { name: "Embroidered Seed Pouch", icon: "❀", text: "Draw 1 extra card on turn 1." },
  goldenTrowel: { name: "Golden Trowel", icon: "♠", text: "Earn 40% more gold from battles." },
  rainBarrel: { name: "Rain Barrel", icon: "☂", text: "Heal 6 HP after each combat." },
  ironTrellis: { name: "Iron Trellis", icon: "▦", text: "Gain +12 Max HP." },
  beeSmoker: { name: "Bee Smoker", icon: "♨", text: "Enemies start combat with 1 Wilted." },
  moonPrism: { name: "Moon Prism", icon: "◆", text: "Start each combat with 1 Vigor." },
  sporeLantern: { name: "Spore Lantern", icon: "✦", text: "Enemies start combat with 3 Rot." },
  gardenGloves: { name: "Thornproof Gloves", icon: "✋", text: "Gain 2 Thorns in every combat." },
  metronome: { name: "Gardener's Metronome", icon: "♪", text: "Every 3rd card each turn draws 1 card." },
  crystalVial: { name: "Crystal Vial", icon: "⚗", text: "Resting heals 50% more." },
};

// Shop pricing by rarity, shared by the shop screen and any future vendor.
export function priceForCard(instance) {
  const rarity = cardDef(instance).rarity;
  return rarity === "rare" ? 150 : rarity === "uncommon" ? 95 : 55;
}

export function randomRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
