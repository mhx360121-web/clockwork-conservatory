// Turn-based card combat: energy, draw/discard piles, block, status effects
// (Rot, Exposed, Wilted, Vigor, Thorns, Photosynthesis), enemy intents and
// relic hooks. This module mutates a combat state object and returns a list of
// events ({kind, text, target}) that the renderer turns into floating numbers.

import { cardDef } from "./cards.js";
import { advanceMove, currentMove, spawnEnemy } from "./enemies.js";

export const HAND_LIMIT = 10;
export const BASE_ENERGY = 3;
export const BASE_DRAW = 5;

export function startCombat(run, rng, enemyIds, kind) {
  const combat = {
    kind,
    turn: 0,
    energy: 0,
    maxEnergy: BASE_ENERGY,
    energyNextTurn: 0,
    cardsPlayedThisTurn: 0,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c, freeThisTurn: false }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies: enemyIds.map((id) => spawnEnemy(rng, id, run.floor)),
    playerBlock: 0,
    strength: 0,
    weak: 0,
    vulnerable: 0,
    thorns: 0,
    regen: 0,
    over: false,
    won: false,
    log: [],
  };
  applyOpeningRelics(run, combat);
  return combat;
}

function applyOpeningRelics(run, combat) {
  const has = (id) => run.relics.includes(id);
  if (has("brassKey")) combat.playerBlock += 8;
  if (has("moonPrism")) combat.strength += 1;
  if (has("gardenGloves")) combat.thorns += 2;
  for (const enemy of combat.enemies) {
    if (has("beeSmoker")) enemy.weak += 1;
    if (has("sporeLantern")) enemy.poison += 3;
  }
}

export function beginPlayerTurn(run, combat, rng) {
  const events = [];
  combat.turn += 1;
  combat.cardsPlayedThisTurn = 0;
  if (combat.turn > 1) combat.playerBlock = 0;
  combat.maxEnergy = BASE_ENERGY + (combat.energyPerTurn || 0);
  combat.energy = combat.maxEnergy + combat.energyNextTurn;
  combat.energyNextTurn = 0;
  if (combat.turn === 1 && run.relics.includes("sunDial")) combat.energy += 1;
  if (combat.regen > 0 && run.hp > 0) {
    const healed = healPlayer(run, combat.regen);
    if (healed > 0) events.push({ kind: "heal", text: `+${healed} HP`, target: "player" });
  }
  let drawCount = BASE_DRAW;
  if (combat.turn === 1 && run.relics.includes("seedPouch")) drawCount += 1;
  drawCards(combat, rng, drawCount, events);
  return events;
}

export function drawCards(combat, rng, count, events = [], free = false) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= HAND_LIMIT) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      events.push({ kind: "shuffle", text: "Reshuffled discard pile", target: "player" });
    }
    const card = combat.drawPile.pop();
    card.freeThisTurn = free;
    combat.hand.push(card);
  }
  return events;
}

export function cardCost(instance) {
  if (instance.freeThisTurn) return 0;
  return cardDef(instance).cost;
}

export function canPlay(combat, handIndex) {
  const card = combat.hand[handIndex];
  return !!card && !combat.over && cardCost(card) <= combat.energy;
}

function damageEnemy(run, combat, enemy, raw, events, source) {
  if (enemy.hp <= 0) return;
  let amount = raw;
  if (enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  events.push({
    kind: dealt > 0 ? "damage" : "blocked",
    text: dealt > 0 ? `-${dealt}` : "Blocked",
    target: enemy.uid,
    source,
  });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    events.push({ kind: "death", text: `${enemy.name} composted!`, target: enemy.uid });
  }
}

export function damagePlayer(run, combat, raw, events, attacker) {
  let amount = raw;
  if (combat.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.playerBlock, amount);
  combat.playerBlock -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  events.push({
    kind: dealt > 0 ? "playerDamage" : "blocked",
    text: dealt > 0 ? `-${dealt}` : "Blocked",
    target: "player",
  });
  if (attacker && combat.thorns > 0 && attacker.hp > 0) {
    damageEnemy(run, combat, attacker, combat.thorns, events, "thorns");
  }
  return dealt;
}

export function healPlayer(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function playCard(run, combat, rng, handIndex, targetUid) {
  const events = [];
  const instance = combat.hand[handIndex];
  if (!instance || !canPlay(combat, handIndex)) return events;
  const def = cardDef(instance);
  combat.energy -= cardCost(instance);
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayedThisTurn += 1;
  events.push({ kind: "play", text: def.name, target: "player", cardType: def.type });

  const living = combat.enemies.filter((e) => e.hp > 0);
  const chosen = living.find((e) => e.uid === targetUid) || living[0];
  const targets = def.allEnemies ? living : chosen ? [chosen] : [];

  if (def.damage) {
    const perHit = Math.max(0, def.damage + combat.strength - (combat.weak > 0 ? Math.ceil(def.damage * 0.25) : 0));
    for (const enemy of targets) {
      for (let hit = 0; hit < (def.hits || 1); hit++) {
        damageEnemy(run, combat, enemy, perHit, events, "card");
      }
    }
  }
  for (const enemy of targets) {
    if (def.poison) { enemy.poison += def.poison; events.push({ kind: "status", text: `Rot ${def.poison}`, target: enemy.uid }); }
    if (def.vulnerable) { enemy.vulnerable += def.vulnerable; events.push({ kind: "status", text: `Exposed ${def.vulnerable}`, target: enemy.uid }); }
    if (def.weak) { enemy.weak += def.weak; events.push({ kind: "status", text: `Wilted ${def.weak}`, target: enemy.uid }); }
  }
  if (def.block) {
    combat.playerBlock += def.block;
    events.push({ kind: "block", text: `+${def.block} Block`, target: "player" });
  }
  if (def.heal) {
    const healed = healPlayer(run, def.heal);
    events.push({ kind: "heal", text: `+${healed} HP`, target: "player" });
  }
  if (def.strength) { combat.strength += def.strength; events.push({ kind: "status", text: `Vigor +${def.strength}`, target: "player" }); }
  if (def.thorns) { combat.thorns += def.thorns; events.push({ kind: "status", text: `Thorns ${def.thorns}`, target: "player" }); }
  if (def.regen) { combat.regen += def.regen; events.push({ kind: "status", text: `Photosynthesis ${def.regen}`, target: "player" }); }
  if (def.energy) combat.energy += def.energy;
  if (def.energyNext) combat.energyNextTurn += def.energyNext;
  if (def.energyPerTurn) combat.energyPerTurn = (combat.energyPerTurn || 0) + def.energyPerTurn;
  if (def.draw) drawCards(combat, rng, def.draw, events, !!def.freeDraw);
  if (run.relics.includes("metronome") && combat.cardsPlayedThisTurn % 3 === 0) {
    drawCards(combat, rng, 1, events);
    events.push({ kind: "status", text: "Metronome: draw 1", target: "player" });
  }

  if (def.type === "power" || def.exhaustSelf) combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);
  checkCombatEnd(run, combat, events);
  return events;
}

export function endPlayerTurn(run, combat, rng) {
  const events = [];
  // Unplayed cards are discarded; free-cost flags expire with the turn.
  for (const card of combat.hand) {
    card.freeThisTurn = false;
    combat.discardPile.push(card);
  }
  combat.hand = [];
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vulnerable > 0) combat.vulnerable -= 1;

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || run.hp <= 0) continue;
    // Rot ticks at the start of the enemy's turn, ignoring block.
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      events.push({ kind: "poison", text: `Rot -${enemy.poison}`, target: enemy.uid });
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) {
        enemy.hp = 0;
        events.push({ kind: "death", text: `${enemy.name} rotted away!`, target: enemy.uid });
        continue;
      }
    }
    enemy.block = 0;
    const move = currentMove(enemy);
    events.push({ kind: "enemyMove", text: `${enemy.name}: ${move.label}`, target: enemy.uid });
    if (move.kind === "attack") {
      const perHit = Math.max(0, Math.floor((move.damage + enemy.strength) * (enemy.weak > 0 ? 0.75 : 1)));
      for (let hit = 0; hit < (move.hits || 1) && run.hp > 0; hit++) {
        damagePlayer(run, combat, perHit, events, enemy);
      }
      if (move.weak) combat.weak += move.weak;
      if (move.vulnerable) combat.vulnerable += move.vulnerable;
      if (move.poison) {
        run.hp -= move.poison;
        events.push({ kind: "poison", text: `Rot -${move.poison}`, target: "player" });
      }
    } else if (move.kind === "block") {
      enemy.block += move.block;
      if (move.thorns) enemy.thorns += move.thorns;
      if (move.strength) enemy.strength += move.strength;
      events.push({ kind: "block", text: `+${move.block} Block`, target: enemy.uid });
    } else if (move.kind === "buff") {
      enemy.strength += move.strength || 0;
      events.push({ kind: "status", text: `Vigor +${move.strength || 0}`, target: enemy.uid });
    } else if (move.kind === "debuff") {
      if (move.weak) combat.weak += move.weak;
      if (move.vulnerable) combat.vulnerable += move.vulnerable;
      events.push({ kind: "status", text: "Debuffed!", target: "player" });
    } else if (move.kind === "summon") {
      const living = combat.enemies.filter((e) => e.hp > 0).length;
      if (living < 3) {
        const helper = spawnEnemy(rng, rng.pick(["aphid", "wasp"]), run.floor);
        helper.summoned = true;
        combat.enemies.push(helper);
        events.push({ kind: "summon", text: `${helper.name} joins!`, target: helper.uid });
      } else {
        enemy.strength += 2;
        events.push({ kind: "status", text: "Vigor +2", target: enemy.uid });
      }
    }
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    advanceMove(enemy);
  }
  checkCombatEnd(run, combat, events);
  if (!combat.over) events.push(...beginPlayerTurn(run, combat, rng));
  return events;
}

export function checkCombatEnd(run, combat, events = []) {
  if (combat.over) return events;
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    events.push({ kind: "defeat", text: "The conservatory claims another gardener…", target: "player" });
  } else if (combat.enemies.every((e) => e.hp <= 0)) {
    combat.over = true;
    combat.won = true;
    events.push({ kind: "victory", text: "Victory!", target: "player" });
  }
  return events;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function goldReward(run, rng, kind) {
  const base = kind === "boss" ? 120 : kind === "elite" ? rng.int(55, 80) : rng.int(18, 32);
  const bonus = run.relics.includes("goldenTrowel") ? 1.4 : 1;
  return Math.round(base * bonus);
}
