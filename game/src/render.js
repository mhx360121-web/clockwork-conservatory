// Rendering: pure functions from game state to HTML strings. main.js owns the
// state and event delegation; everything visual (cards, intents, the map,
// shop shelves) is composed here so the layout has one home.

import { cardArtSvg, enemyArt, heroArt } from "./art.js";
import { CARD_TYPES, RARITY, RELICS, cardDef } from "./cards.js";
import { intentPreview } from "./enemies.js";
import { NODE_TYPES, floorLabel, nodePosition } from "./map.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

export function hpBar(hp, maxHp, extraClass = "") {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const tone = pct > 50 ? "hp-good" : pct > 25 ? "hp-mid" : "hp-low";
  return `<div class="hp-bar ${extraClass}"><div class="hp-fill ${tone}" style="width:${pct}%"></div>
    <span class="hp-text">♥ ${hp} / ${maxHp}</span></div>`;
}

export function statusChips(statuses) {
  const chips = statuses
    .filter(([, value]) => value > 0)
    .map(([icon, value, label, cls]) =>
      `<span class="chip ${cls || ""}" title="${esc(label)}">${icon} ${value}</span>`)
    .join("");
  return chips ? `<div class="chips">${chips}</div>` : "";
}

export function cardHtml(instance, { index = null, playable = true, cost = null, action = "play-card", extra = "" } = {}) {
  const def = cardDef(instance);
  const shownCost = cost === null ? def.cost : cost;
  const rarity = RARITY[def.rarity];
  return `<button type="button" class="card card-${def.type} ${playable ? "" : "card-unplayable"} ${extra}"
      data-action="${action}" ${index === null ? "" : `data-index="${index}"`}
      style="--rarity:${rarity.color}" aria-label="${esc(def.name)}, cost ${shownCost}. ${esc(def.text)}">
    <span class="card-cost ${shownCost < def.cost ? "cost-free" : ""}">${shownCost}</span>
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art">${cardArtSvg(def.art, def.type)}</span>
    <span class="card-type">${CARD_TYPES[def.type].icon} ${CARD_TYPES[def.type].label} · ${rarity.label}</span>
    <span class="card-text">${esc(def.text)}</span>
    ${index === null ? "" : `<span class="card-key">${index + 1}</span>`}
  </button>`;
}

export function relicBar(run) {
  if (!run.relics.length) return `<span class="relic-empty">No relics yet — beat an elite!</span>`;
  return run.relics.map((id) => {
    const relic = RELICS[id];
    return `<span class="relic" title="${esc(relic.name)} — ${esc(relic.text)}">${relic.icon}</span>`;
  }).join("");
}

export function topBar(run, screenLabel) {
  return `<header class="topbar">
    <div class="brand">🌿 The Clockwork Conservatory</div>
    <div class="top-stats">
      <span class="stat" title="Health">♥ ${run.hp}/${run.maxHp}</span>
      <span class="stat gold" title="Gold">◉ ${run.gold}</span>
      <span class="stat" title="Floor">⌂ Floor ${run.floor + 1} · ${esc(floorLabel(run.floor))}</span>
      <button type="button" class="stat stat-btn" data-action="view-deck" title="View your deck (D)">🂠 Deck ${run.deck.length}</button>
      <span class="stat seed" title="Run seed — replay with ?seed=${esc(run.seed)}">Seed ${esc(run.seed)}</span>
    </div>
    <div class="relics" aria-label="Relics">${relicBar(run)}</div>
    <div class="top-actions">
      <span class="screen-label">${esc(screenLabel)}</span>
      <button type="button" class="icon-btn" data-action="toggle-mute" title="Mute (M)">${run.muted ? "🔇" : "🔊"}</button>
      <button type="button" class="icon-btn" data-action="show-help" title="How to play (H)">?</button>
    </div>
  </header>`;
}

export function enemyHtml(enemy, selected) {
  const intent = intentPreview(enemy);
  const dead = enemy.hp <= 0;
  return `<div class="enemy ${dead ? "enemy-dead" : ""} ${selected ? "enemy-selected" : ""} ${enemy.boss ? "enemy-boss" : ""}"
      data-action="select-enemy" data-uid="${enemy.uid}" role="button" tabindex="0"
      aria-label="${esc(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} health. Intent: ${esc(intent.detail)}">
    <div class="intent intent-${intent.danger >= 12 ? "high" : intent.danger > 0 ? "mid" : "low"}"
         title="${esc(intent.detail)}">
      <span class="intent-icon">${intent.icon}</span>
      <span class="intent-num">${esc(intent.headline)}</span>
      <span class="intent-label">${esc(intent.label)}</span>
    </div>
    <div class="creature" style="--scale:${enemy.scale}">${enemyArt(enemy.art)}</div>
    <div class="enemy-name">${enemy.elite ? "♞ " : enemy.boss ? "♛ " : ""}${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    ${statusChips([
      ["🛡", enemy.block, "Block absorbs damage", "chip-block"],
      ["☠", enemy.poison, "Rot: takes this much damage each turn", "chip-poison"],
      ["◎", enemy.vulnerable, "Exposed: takes 50% more damage", "chip-vuln"],
      ["🍂", enemy.weak, "Wilted: deals 25% less damage", "chip-weak"],
      ["💪", enemy.strength, "Vigor: bonus attack damage", "chip-str"],
      ["✜", enemy.thorns, "Thorns: attackers take damage", "chip-thorns"],
    ])}
    ${selected && !dead ? `<div class="target-marker">▼ target</div>` : ""}
  </div>`;
}

export function heroHtml(run, combat) {
  return `<div class="hero">
    <div class="creature">${heroArt()}</div>
    <div class="enemy-name">You, the Gardener</div>
    ${hpBar(run.hp, run.maxHp)}
    ${statusChips([
      ["🛡", combat.playerBlock, "Block absorbs damage this turn", "chip-block"],
      ["💪", combat.strength, "Vigor: bonus attack damage", "chip-str"],
      ["🍂", combat.weak, "Wilted: your attacks deal less", "chip-weak"],
      ["◎", combat.vulnerable, "Exposed: you take 50% more damage", "chip-vuln"],
      ["✜", combat.thorns, "Thorns: attackers take damage", "chip-thorns"],
      ["☀", combat.regen, "Photosynthesis: heal each turn", "chip-regen"],
    ])}
  </div>`;
}

export function mapHtml(map, currentId, reachable, visited) {
  const width = 860, height = 448;
  const pos = (node) => {
    const { x, y } = nodePosition(map, node);
    return { x: x * width, y: height - 30 - y * (height - 94) };
  };
  let edges = "";
  for (const node of map.rows.flat()) {
    const from = pos(node);
    for (const nextId of node.next) {
      const to = pos(map.byId[nextId]);
      const lit = node.id === currentId && reachable.includes(nextId);
      const walked = visited.includes(node.id) && visited.includes(nextId);
      edges += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"
        class="map-edge ${lit ? "edge-lit" : ""} ${walked ? "edge-walked" : ""}"/>`;
    }
  }
  let nodes = "";
  for (const node of map.rows.flat()) {
    const { x, y } = pos(node);
    const meta = NODE_TYPES[node.type];
    const isReachable = reachable.includes(node.id);
    const isCurrent = node.id === currentId;
    const isVisited = visited.includes(node.id);
    const r = node.type === "boss" ? 30 : 21;
    nodes += `<g class="map-node ${isReachable ? "node-reachable" : ""} ${isCurrent ? "node-current" : ""} ${isVisited ? "node-visited" : ""}"
        ${isReachable ? `data-action="choose-node" data-id="${node.id}"` : ""} transform="translate(${x} ${y})">
      <circle r="${r}" fill="#1d3327" stroke="${meta.color}" stroke-width="${isReachable ? 3.5 : 2}"/>
      <text y="7" text-anchor="middle" font-size="${node.type === "boss" ? 26 : 19}" fill="${meta.color}">${meta.icon}</text>
      ${node.type === "boss" ? `<text y="${-r - 8}" text-anchor="middle" class="map-boss-label">THE GRAND CONSERVATOR ♛</text>` : ""}
      <title>${meta.label}${isReachable ? " — click to travel" : ""}</title>
    </g>`;
  }
  const legend = Object.entries(NODE_TYPES)
    .filter(([key]) => key !== "boss")
    .map(([, meta]) => `<span class="legend-item" style="color:${meta.color}">${meta.icon} ${meta.label}</span>`)
    .join("");
  return `<div class="map-wrap">
    <svg class="map-svg" viewBox="0 0 ${width} ${height}" role="img"
      aria-label="Map of the conservatory tower: branching rooms climb to the boss at the top">
      ${edges}${nodes}
    </svg>
    <div class="map-legend">${legend}</div>
  </div>`;
}

export function floatersHtml(floaters) {
  return floaters.map((f) =>
    `<div class="floater floater-${f.kind}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</div>`).join("");
}
