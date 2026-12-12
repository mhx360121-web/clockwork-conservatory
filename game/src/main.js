// The Clockwork Conservatory — a roguelike deckbuilder about climbing a glass
// tower of runaway greenhouse automata, one branching room at a time.
// This module is the state machine: title -> map -> battle / shop / campfire /
// event / treasure -> card reward -> map ... -> boss -> victory or compost.
// Combat rules live in combat.js, data in cards.js/enemies.js, art in art.js.

import { Rng, seedFromUrl, shotFromUrl } from "./rng.js";
import { RELICS, cardDef, priceForCard, randomRelic, rewardPool, startingDeck } from "./cards.js";
import { encounterFor } from "./enemies.js";
import { generateMap, reachableNodes } from "./map.js";
import {
  beginPlayerTurn, canPlay, cardCost, endPlayerTurn, goldReward,
  healPlayer, playCard, startCombat,
} from "./combat.js";
import { cardHtml, enemyHtml, esc, floatersHtml, heroHtml, mapHtml, topBar } from "./render.js";
import { isMuted, setMuted, sfx } from "./audio.js";

const app = document.getElementById("app");
const statusLine = document.getElementById("status");

const EVENTS = [
  {
    title: "The Singing Fountain",
    text: "A brass fountain hums a tune you almost remember. Its water glitters with pollen.",
    choices: [
      { label: "Drink deeply — heal 14 HP", apply: (run) => `You heal ${healPlayer(run, 14)} HP.` },
      { label: "Fill your pockets — gain 45 gold", apply: (run) => { run.gold += 45; return "The fountain pays out in old coins."; } },
    ],
  },
  {
    title: "A Lost Seed Catalog",
    text: "A weathered catalog lists seeds that should not exist. One page is still legible.",
    choices: [
      { label: "Study the page — add a rare card", apply: (run, rng) => {
          const card = rewardPool(rng, 1, true)[0];
          run.deck.push(card);
          return `You add ${cardDef(card).name} to your deck.`;
        } },
      { label: "Sell it to a passing bot — gain 60 gold", apply: (run) => { run.gold += 60; return "The bot pays handsomely and whirs away."; } },
    ],
  },
  {
    title: "The Overgrown Shrine",
    text: "Vines have swallowed a shrine to the First Gardener. Something glints in the roots.",
    choices: [
      { label: "Reach in — lose 8 HP, gain a relic", apply: (run, rng) => {
          run.hp = Math.max(1, run.hp - 8);
          const relic = randomRelic(rng, run.relics);
          if (relic) { run.relics.push(relic); return `Thorns bite, but you claim the ${RELICS[relic].name}.`; }
          run.gold += 50; return "Thorns bite; you find 50 gold instead.";
        } },
      { label: "Leave an offering — pay 30 gold, heal 20 HP", apply: (run) => {
          if (run.gold < 30) return "You cannot afford the offering.";
          run.gold -= 30;
          return `The shrine accepts. You heal ${healPlayer(run, 20)} HP.`;
        } },
    ],
  },
];

let rng;
let run;
let screen = "title"; // title | map | battle | reward | shop | rest | event | treasure | end
let combat = null;
let selectedEnemyUid = null;
let reward = null;
let shopStock = null;
let currentEvent = null;
let overlay = null; // deck | help | upgrade | remove | null
let floaters = [];
let message = "";
let stats = { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0 };

function newRun(seed) {
  rng = new Rng(seed);
  run = {
    seed: String(seed),
    hp: 72, maxHp: 72, gold: 99,
    deck: startingDeck(),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    visited: [],
    floor: 0,
    muted: isMuted(),
  };
  combat = null;
  reward = null;
  overlay = null;
  message = "";
  stats = { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0 };
}

function announce(text) {
  statusLine.textContent = text;
}

function showFloaters(events) {
  floaters = events
    .filter((e) => ["damage", "playerDamage", "heal", "block", "poison", "status", "blocked"].includes(e.kind))
    .slice(0, 8)
    .map((e, i) => ({
      kind: e.kind,
      text: e.text,
      x: e.target === "player" ? 16 + (i % 3) * 3 : 58 + (i % 3) * 11,
      y: 30 + (i % 4) * 7,
    }));
  if (floaters.length) setTimeout(() => { floaters = []; render(); }, 1150);
}

function playEventSounds(events) {
  for (const e of events) {
    if (e.kind === "play") sfx.cardPlay();
    else if (e.kind === "damage") sfx.attackHit();
    else if (e.kind === "playerDamage") sfx.playerHurt();
    else if (e.kind === "block") sfx.blockGain();
    else if (e.kind === "heal") sfx.heal();
    else if (e.kind === "death") sfx.enemyDie();
    else if (e.kind === "victory") sfx.victory();
    else if (e.kind === "defeat") sfx.defeat();
  }
}

function logEvents(events) {
  const lines = events
    .filter((e) => ["play", "enemyMove", "death", "victory", "defeat", "summon", "shuffle"].includes(e.kind))
    .map((e) => e.text);
  if (lines.length) message = lines.slice(-3).join(" · ");
  for (const e of events) {
    if (e.kind === "damage") stats.damageDealt += Math.abs(parseInt(e.text, 10)) || 0;
  }
}

function enterNode(nodeId) {
  const node = run.map.byId[nodeId];
  run.currentNodeId = nodeId;
  run.visited.push(nodeId);
  run.floor = node.row;
  overlay = null;
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    const kind = node.type;
    combat = startCombat(run, rng, encounterFor(rng, kind, node.row), kind);
    selectedEnemyUid = combat.enemies[0].uid;
    screen = "battle";
    const events = beginPlayerTurn(run, combat, rng);
    message = kind === "boss"
      ? "The Grand Conservator rises from the glass dome. End this."
      : kind === "elite" ? "An elite guardian blocks the way — it guards a relic!"
      : "Enemies stir among the leaves. Check their intents, then play your hand.";
    logEvents(events);
    sfx.powerUp();
  } else if (node.type === "shop") {
    shopStock = {
      cards: rewardPool(rng, 3, true).map((card) => ({
        card, price: priceForCard(card), sold: false,
      })),
      relic: randomRelic(rng, run.relics),
      relicPrice: 160, relicSold: false,
      removePrice: 75, removed: false,
    };
    screen = "shop";
    message = "A vending automaton polishes its wares. Spend wisely.";
  } else if (node.type === "rest") {
    screen = "rest";
    message = "A campfire in a terracotta pot. Rest, or hone a card.";
  } else if (node.type === "event") {
    currentEvent = { ...rng.pick(EVENTS), resolved: "" };
    screen = "event";
    message = "";
  } else if (node.type === "treasure") {
    const relic = randomRelic(rng, run.relics);
    if (relic) run.relics.push(relic);
    const gold = rng.int(30, 60);
    run.gold += gold;
    reward = { treasureRelic: relic, gold };
    screen = "treasure";
    sfx.coin();
  }
  render();
}

function afterCombat() {
  const kind = combat.kind;
  stats.battles += 1;
  if (kind === "elite") stats.elites += 1;
  if (!combat.won) {
    screen = "end";
    render();
    return;
  }
  if (kind === "boss") {
    screen = "end";
    render();
    return;
  }
  const gold = goldReward(run, rng, kind);
  run.gold += gold;
  let relic = null;
  if (kind === "elite") {
    relic = randomRelic(rng, run.relics);
    if (relic) run.relics.push(relic);
  }
  if (run.relics.includes("rainBarrel")) healPlayer(run, 6);
  reward = { gold, relic, cards: rewardPool(rng, 3, kind === "elite"), kind };
  combat = null;
  screen = "reward";
  sfx.coin();
  render();
}

function doPlayCard(index) {
  if (screen !== "battle" || !combat || combat.over) return;
  if (!canPlay(combat, index)) {
    sfx.denied();
    message = "Not enough energy for that card.";
    render();
    return;
  }
  const events = playCard(run, combat, rng, index, selectedEnemyUid);
  stats.cardsPlayed += 1;
  playEventSounds(events);
  logEvents(events);
  showFloaters(events);
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (living.length && !living.some((e) => e.uid === selectedEnemyUid)) {
    selectedEnemyUid = living[0].uid;
  }
  announce(message);
  if (combat.over) setTimeout(afterCombat, 900);
  render();
}

function doEndTurn() {
  if (screen !== "battle" || !combat || combat.over) return;
  const events = endPlayerTurn(run, combat, rng);
  playEventSounds(events);
  logEvents(events);
  showFloaters(events);
  sfx.turnEnd();
  sfx.draw();
  announce(message);
  if (combat.over) setTimeout(afterCombat, 900);
  render();
}

// ---------- screens ----------

function titleScreen() {
  const preview = ["sunbeam", "sporeCloud", "grandBloom"].map((id, i) =>
    cardHtml({ id, upgraded: i === 2 }, { playable: true, action: "noop", extra: `title-card tc-${i}` })).join("");
  return `<main class="screen title-screen">
    <div class="title-glass" aria-hidden="true"></div>
    <h1 class="game-title">The Clockwork<br/>Conservatory</h1>
    <p class="tagline">A roguelike deckbuilder. Climb the glass tower, prune the automata,
      and dethrone the Grand Conservator — one hand of cards at a time.</p>
    <div class="title-cards">${preview}</div>
    <div class="title-actions">
      <button type="button" class="btn btn-big" data-action="start-run">▶ Start the climb</button>
      <button type="button" class="btn" data-action="show-help">How to play</button>
    </div>
    <p class="controls-hint">Mouse: click cards &amp; enemies · Keys: <b>1–9</b> play card ·
      <b>Space</b> end turn · <b>D</b> deck · <b>M</b> mute · Seed <b>${esc(run.seed)}</b> (?seed= to replay)</p>
  </main>`;
}

function mapScreen() {
  const reachable = reachableNodes(run.map, run.currentNodeId);
  return `${topBar(run, "Choose your route")}
  <main class="screen map-screen">
    <h2 class="screen-title">The tower map — ${run.currentNodeId ? "choose the next room" : "pick a door to begin"}</h2>
    <p class="screen-sub">Glowing rooms are reachable. Elites guard relics; the ♛ at the top ends the run.</p>
    ${mapHtml(run.map, run.currentNodeId, reachable, run.visited)}
  </main>`;
}

function battleScreen() {
  const hand = combat.hand.map((card, i) =>
    cardHtml(card, { index: i, playable: canPlay(combat, i), cost: cardCost(card) })).join("");
  const enemies = combat.enemies.map((e) => enemyHtml(e, e.uid === selectedEnemyUid)).join("");
  return `${topBar(run, combat.kind === "boss" ? "♛ Boss battle" : combat.kind === "elite" ? "♞ Elite battle" : "Battle")}
  <main class="screen battle-screen">
    <div class="battle-field">
      ${heroHtml(run, combat)}
      <div class="vs-badge">⚔<span>Turn ${combat.turn}</span></div>
      <div class="enemies">${enemies}</div>
      ${floatersHtml(floaters)}
    </div>
    <div class="battle-message" role="status">${esc(message)}</div>
    <div class="hand-row">
      <div class="pile" title="Draw pile">
        <div class="pile-card">🂠</div><span>Draw<br/><b>${combat.drawPile.length}</b></span>
      </div>
      <div class="energy-orb" title="Energy: spend it to play cards">
        <span class="energy-num">${combat.energy}</span><span class="energy-max">/ ${combat.maxEnergy}</span>
        <span class="energy-label">ENERGY</span>
      </div>
      <div class="hand">${hand || `<div class="empty-hand">No cards in hand — end your turn.</div>`}</div>
      <div class="pile" title="Discard pile">
        <div class="pile-card pile-discard">🂡</div><span>Discard<br/><b>${combat.discardPile.length}</b></span>
      </div>
      <button type="button" class="btn btn-end" data-action="end-turn">End Turn<br/><small>Space</small></button>
    </div>
    <p class="controls-hint">Click an enemy to target it · <b>1–9</b> play a card · <b>Space</b> end turn ·
      intent badges above enemies show their next move</p>
  </main>`;
}

function rewardScreen() {
  const cards = reward.cards.map((card, i) =>
    cardHtml(card, { index: i, action: "take-reward-card", extra: "reward-card" })).join("");
  return `${topBar(run, "Victory spoils")}
  <main class="screen reward-screen">
    <h2 class="screen-title">🌸 Victory! Choose a card for your deck</h2>
    <p class="screen-sub">You looted <b class="gold">◉ ${reward.gold} gold</b>
      ${reward.relic ? ` and claimed the <b>${RELICS[reward.relic].icon} ${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}` : ""}.
      A lean deck beats a fat one: skipping is allowed.</p>
    <div class="reward-cards">${cards}</div>
    <button type="button" class="btn" data-action="skip-reward">Skip — keep the deck lean</button>
  </main>`;
}

function shopScreen() {
  const items = shopStock.cards.map((item, i) => `
    <div class="shop-item">
      ${cardHtml(item.card, { index: i, action: "buy-card", playable: !item.sold && run.gold >= item.price })}
      <div class="price ${run.gold >= item.price ? "" : "price-short"}">${item.sold ? "SOLD" : `◉ ${item.price}`}</div>
    </div>`).join("");
  const relicItem = shopStock.relic ? `
    <div class="shop-item">
      <button type="button" class="relic-card" data-action="buy-relic"
        ${shopStock.relicSold || run.gold < shopStock.relicPrice ? "disabled" : ""}>
        <span class="relic-big">${RELICS[shopStock.relic].icon}</span>
        <span class="card-name">${esc(RELICS[shopStock.relic].name)}</span>
        <span class="card-text">${esc(RELICS[shopStock.relic].text)}</span>
      </button>
      <div class="price">${shopStock.relicSold ? "SOLD" : `◉ ${shopStock.relicPrice}`}</div>
    </div>` : "";
  return `${topBar(run, "Shop")}
  <main class="screen shop-screen">
    <h2 class="screen-title">⚖ The Vending Automaton</h2>
    <p class="screen-sub">${esc(message)} You carry <b class="gold">◉ ${run.gold} gold</b>.</p>
    <div class="shop-row">${items}${relicItem}</div>
    <div class="shop-actions">
      <button type="button" class="btn" data-action="open-remove"
        ${shopStock.removed || run.gold < shopStock.removePrice ? "disabled" : ""}>
        ✂ Remove a card from your deck — ◉ ${shopStock.removePrice}</button>
      <button type="button" class="btn btn-big" data-action="leave-shop">Leave shop →</button>
    </div>
  </main>`;
}

function restScreen() {
  const healAmount = Math.round(run.maxHp * 0.3 * (run.relics.includes("crystalVial") ? 1.5 : 1));
  return `${topBar(run, "Campfire")}
  <main class="screen rest-screen">
    <div class="campfire" aria-hidden="true">♨</div>
    <h2 class="screen-title">A quiet campfire</h2>
    <p class="screen-sub">${esc(message)}</p>
    <div class="choice-row">
      <button type="button" class="btn btn-big" data-action="rest-heal">♥ Rest — heal ${healAmount} HP</button>
      <button type="button" class="btn btn-big" data-action="open-upgrade">⚒ Upgrade a card (+)</button>
    </div>
  </main>`;
}

function eventScreen() {
  const ev = currentEvent;
  const body = ev.resolved
    ? `<p class="event-result">${esc(ev.resolved)}</p>
       <button type="button" class="btn btn-big" data-action="leave-event">Climb on →</button>`
    : `<div class="choice-row">${ev.choices.map((choice, i) =>
        `<button type="button" class="btn btn-big" data-action="event-choice" data-index="${i}">${esc(choice.label)}</button>`).join("")}</div>`;
  return `${topBar(run, "Mystery room")}
  <main class="screen event-screen">
    <div class="event-mark" aria-hidden="true">?</div>
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="screen-sub event-text">${esc(ev.text)}</p>
    ${body}
  </main>`;
}

function treasureScreen() {
  return `${topBar(run, "Treasure")}
  <main class="screen event-screen">
    <div class="event-mark" aria-hidden="true">✦</div>
    <h2 class="screen-title">A gardener's cache!</h2>
    <p class="screen-sub">You find <b class="gold">◉ ${reward.gold} gold</b>
      ${reward.treasureRelic ? `and the <b>${RELICS[reward.treasureRelic].icon} ${esc(RELICS[reward.treasureRelic].name)}</b> — ${esc(RELICS[reward.treasureRelic].text)}` : ""}.</p>
    <button type="button" class="btn btn-big" data-action="leave-event">Climb on →</button>
  </main>`;
}

function endScreen() {
  const won = combat && combat.won;
  return `${topBar(run, won ? "Victory" : "Run over")}
  <main class="screen end-screen">
    <div class="end-mark" aria-hidden="true">${won ? "🌸" : "🍂"}</div>
    <h2 class="screen-title end-title">${won ? "The conservatory blooms again!" : "Composted…"}</h2>
    <p class="screen-sub">${won
      ? "The Grand Conservator winds down, and sunlight pours through unbroken glass. The tower is yours."
      : "Your shears clatter to the moss. The tower keeps its secrets — this time."}</p>
    <div class="run-stats">
      <span>Floor reached <b>${run.floor + 1}</b></span>
      <span>Battles won <b>${stats.battles}</b></span>
      <span>Elites felled <b>${stats.elites}</b></span>
      <span>Cards played <b>${stats.cardsPlayed}</b></span>
      <span>Damage dealt <b>${stats.damageDealt}</b></span>
      <span>Deck size <b>${run.deck.length}</b></span>
      <span>Seed <b>${esc(run.seed)}</b></span>
    </div>
    <div class="title-actions">
      <button type="button" class="btn btn-big" data-action="start-run">↻ New run</button>
      <button type="button" class="btn" data-action="replay-seed">Replay seed ${esc(run.seed)}</button>
    </div>
  </main>`;
}

function overlayHtml() {
  if (!overlay) return "";
  if (overlay === "help") {
    return `<div class="overlay" data-action="close-overlay">
      <div class="overlay-panel" role="dialog" aria-label="How to play">
        <h2>How to play</h2>
        <ul class="help-list">
          <li><b>Climb:</b> pick glowing rooms on the map. ⚔ battle · ♞ elite (relic!) · ⚖ shop · ♨ campfire · ? mystery · ✦ treasure · ♛ boss.</li>
          <li><b>Battle:</b> you draw 5 cards and get 3 ⚡ energy each turn. Click a card (or press 1–9) to play it on the targeted enemy; click an enemy to retarget.</li>
          <li><b>Intents:</b> the badge above each enemy previews its next move — ⚔ damage, 🛡 block, ⬆ buff, ☠ debuff. Block before the big hits land.</li>
          <li><b>Statuses:</b> ☠ Rot damages each turn · ◎ Exposed takes +50% damage · 🍂 Wilted deals −25% · 💪 Vigor adds damage · ✜ Thorns punish attackers.</li>
          <li><b>Build:</b> after each battle draft 1 of 3 cards (or skip). Shops sell cards/relics and card removal; campfires heal or upgrade a card (+).</li>
          <li><b>Keys:</b> 1–9 play card · Space/Enter end turn · D deck · H help · M mute · Esc close.</li>
        </ul>
        <button type="button" class="btn btn-big" data-action="close-overlay">Back to the garden</button>
      </div>
    </div>`;
  }
  const titles = {
    deck: `Your deck (${run.deck.length} cards)`,
    upgrade: "Choose a card to upgrade",
    remove: "Choose a card to remove forever",
  };
  const action = overlay === "upgrade" ? "upgrade-card" : overlay === "remove" ? "remove-card" : "noop";
  const cards = run.deck.map((card, i) =>
    cardHtml(card, {
      index: i, action, extra: "deck-card",
      playable: overlay !== "upgrade" || !card.upgraded,
    })).join("");
  return `<div class="overlay">
    <div class="overlay-panel overlay-wide" role="dialog" aria-label="${esc(titles[overlay])}">
      <h2>${esc(titles[overlay])}</h2>
      <div class="deck-grid">${cards}</div>
      <button type="button" class="btn" data-action="close-overlay">Close (Esc)</button>
    </div>
  </div>`;
}

function render() {
  const screens = {
    title: titleScreen, map: mapScreen, battle: battleScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, event: eventScreen, treasure: treasureScreen, end: endScreen,
  };
  app.innerHTML = (screens[screen] || titleScreen)() + overlayHtml();
}

// ---------- input ----------

app.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  const index = Number(el.dataset.index);
  switch (action) {
    case "start-run":
      newRun(String(Math.floor(Math.random() * 900000) + 100000));
      screen = "map";
      sfx.powerUp();
      break;
    case "replay-seed":
      newRun(run.seed);
      screen = "map";
      break;
    case "show-help": overlay = "help"; break;
    case "view-deck": overlay = "deck"; break;
    case "close-overlay":
      if (event.target === el || el.tagName === "BUTTON") overlay = null;
      break;
    case "toggle-mute":
      run.muted = setMuted(!isMuted());
      break;
    case "choose-node":
      sfx.click();
      enterNode(el.dataset.id);
      return;
    case "select-enemy": {
      const enemy = combat && combat.enemies.find((e) => e.uid === el.dataset.uid);
      if (enemy && enemy.hp > 0) { selectedEnemyUid = enemy.uid; sfx.click(); }
      break;
    }
    case "play-card": doPlayCard(index); return;
    case "end-turn": doEndTurn(); return;
    case "take-reward-card": {
      const card = reward.cards[index];
      run.deck.push(card);
      message = `${cardDef(card).name} joins your deck (${run.deck.length} cards).`;
      reward = null;
      screen = "map";
      sfx.powerUp();
      break;
    }
    case "skip-reward":
      reward = null;
      screen = "map";
      break;
    case "buy-card": {
      const item = shopStock.cards[index];
      if (!item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(item.card);
        message = `Bought ${cardDef(item.card).name}.`;
        sfx.coin();
      } else sfx.denied();
      break;
    }
    case "buy-relic":
      if (!shopStock.relicSold && run.gold >= shopStock.relicPrice) {
        run.gold -= shopStock.relicPrice;
        shopStock.relicSold = true;
        run.relics.push(shopStock.relic);
        if (shopStock.relic === "ironTrellis") { run.maxHp += 12; run.hp += 12; }
        message = `The ${RELICS[shopStock.relic].name} is yours.`;
        sfx.coin();
      } else sfx.denied();
      break;
    case "open-remove": overlay = "remove"; break;
    case "remove-card": {
      if (run.gold >= shopStock.removePrice && !shopStock.removed) {
        const [removed] = run.deck.splice(index, 1);
        run.gold -= shopStock.removePrice;
        shopStock.removed = true;
        message = `${cardDef(removed).name} is composted. Deck: ${run.deck.length} cards.`;
        sfx.cardPlay();
      }
      overlay = null;
      break;
    }
    case "leave-shop": screen = "map"; break;
    case "rest-heal": {
      const amount = Math.round(run.maxHp * 0.3 * (run.relics.includes("crystalVial") ? 1.5 : 1));
      const healed = healPlayer(run, amount);
      message = `You rest and heal ${healed} HP.`;
      sfx.heal();
      screen = "map";
      break;
    }
    case "open-upgrade": overlay = "upgrade"; break;
    case "upgrade-card":
      if (!run.deck[index].upgraded) {
        run.deck[index].upgraded = true;
        message = `${cardDef(run.deck[index]).name} honed at the campfire.`;
        sfx.powerUp();
        overlay = null;
        screen = "map";
      } else sfx.denied();
      break;
    case "event-choice": {
      const choice = currentEvent.choices[index];
      currentEvent.resolved = choice.apply(run, rng);
      if (run.relics.includes("ironTrellis") && run.maxHp === 72) { /* relic hp handled on gain paths */ }
      sfx.coin();
      break;
    }
    case "leave-event": screen = "map"; break;
    default: break;
  }
  render();
});

document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "Escape") { overlay = null; render(); return; }
  if (key === "m" || key === "M") { run.muted = setMuted(!isMuted()); render(); return; }
  if (key === "h" || key === "H") { overlay = overlay === "help" ? null : "help"; render(); return; }
  if (key === "d" || key === "D") { overlay = overlay === "deck" ? null : "deck"; render(); return; }
  if (screen === "title" && (key === "Enter" || key === " ")) {
    event.preventDefault();
    screen = "map";
    render();
    return;
  }
  if (screen === "battle" && !overlay) {
    if (key >= "1" && key <= "9") { doPlayCard(Number(key) - 1); return; }
    if (key === " " || key === "Enter" || key === "e" || key === "E") {
      event.preventDefault();
      doEndTurn();
    }
    if (key === "Tab") {
      event.preventDefault();
      const living = combat.enemies.filter((e) => e.hp > 0);
      const at = living.findIndex((e) => e.uid === selectedEnemyUid);
      if (living.length) selectedEnemyUid = living[(at + 1) % living.length].uid;
      render();
    }
  }
});

// ---------- screenshot staging (?shot=battle|map|reward|title) ----------

function stageShot(shot) {
  newRun("20261213");
  run.gold = 187;
  run.relics = ["brassKey", "sporeLantern", "metronome"];
  run.deck.push(
    { id: "sunbeam", upgraded: true }, { id: "thornLash", upgraded: false },
    { id: "hedgeMaze", upgraded: false }, { id: "pollinator", upgraded: false },
    { id: "grandBloom", upgraded: false },
  );
  run.hp = 54;
  if (shot === "title") { screen = "title"; return; }
  // Walk two rooms so the map shows a travelled path and a live choice.
  const first = run.map.rows[0][1];
  run.visited.push(first.id);
  run.currentNodeId = first.id;
  run.floor = 2;
  const second = first.next
    .map((id) => run.map.byId[id])
    .sort((a, b) => Math.abs(a.col - 1) - Math.abs(b.col - 1))[0];
  run.visited.push(second.id);
  run.currentNodeId = second.id;
  if (shot === "map") { screen = "map"; return; }
  if (shot === "reward") {
    reward = {
      gold: 64, relic: "moonPrism", kind: "elite",
      cards: [{ id: "midnightOrchid", upgraded: false }, { id: "hailstorm", upgraded: false }, { id: "perpetualMotion", upgraded: false }],
    };
    screen = "reward";
    return;
  }
  // Default: a mid-battle tableau — hand, energy, intents, statuses all live.
  combat = startCombat(run, rng, ["hedgeKnight", "wasp"], "elite");
  combat.enemies[0].hp = 68;
  combat.enemies[0].poison = 5;
  combat.enemies[0].vulnerable = 2;
  combat.enemies[0].moveIndex = 0; // Topiary Lance, 13 damage
  combat.enemies[1].hp = 21;
  combat.enemies[1].moveIndex = 0; // Triple sting, 5x3
  selectedEnemyUid = combat.enemies[0].uid;
  screen = "battle";
  beginPlayerTurn(run, combat, rng);
  combat.hand = [
    { id: "sunbeam", upgraded: true }, { id: "sporeCloud", upgraded: false },
    { id: "barkShield", upgraded: true }, { id: "thornLash", upgraded: false },
    { id: "grandBloom", upgraded: false },
  ];
  combat.energy = 3;
  combat.playerBlock = 8;
  combat.strength = 1;
  message = "Hedge Knight winds up a Topiary Lance for 13 — block, or finish it with Sunbeam Lens+?";
}

newRun(seedFromUrl());
const shot = shotFromUrl();
if (shot) stageShot(shot);
render();
announce("The Clockwork Conservatory. Press Start the climb, or H for help.");
