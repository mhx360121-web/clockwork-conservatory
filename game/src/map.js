// The climb: a branching map of rooms up the glass tower of the conservatory.
// Rows run bottom (row 0) to top (the boss). Edges only ever go one row up, so
// the player always sees the road ahead and plans a route through elites,
// shops and campfires before committing.

export const NODE_TYPES = {
  battle: { icon: "⚔", label: "Battle", color: "#e8e3d3" },
  elite: { icon: "♞", label: "Elite", color: "#f2c14e" },
  shop: { icon: "⚖", label: "Shop", color: "#7fd4c1" },
  rest: { icon: "♨", label: "Campfire", color: "#ff9e6e" },
  event: { icon: "?", label: "Mystery", color: "#c9a7eb" },
  treasure: { icon: "✦", label: "Treasure", color: "#ffd97a" },
  boss: { icon: "♛", label: "The Grand Conservator", color: "#ff6e7a" },
};

export const MAP_ROWS = 9; // rows 0..7 are choices, row 8 is the boss

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    if (row === MAP_ROWS - 1) {
      rows.push([{ id: `r${row}n0`, row, col: 0, type: "boss", next: [] }]);
      continue;
    }
    const count = row === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let col = 0; col < count; col++) {
      nodes.push({ id: `r${row}n${col}`, row, col, type: pickType(rng, row), next: [] });
    }
    rows.push(nodes);
  }
  // Guarantee a campfire and a shop on the row before the boss: a fair run
  // always offers one last chance to heal, upgrade or spend.
  const preBoss = rows[MAP_ROWS - 2];
  preBoss[0].type = "rest";
  if (preBoss.length > 1) preBoss[preBoss.length - 1].type = "shop";
  // Guarantee at least one elite worth hunting in the middle rows.
  if (!rows.flat().some((n) => n.type === "elite")) {
    rows[4][0].type = "elite";
  }
  // Wire edges: each node connects to 1-2 nodes in the next row near its column,
  // and every node in the next row ends up reachable from somewhere below.
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const span = above.length - 1;
      const centre = here.length === 1 ? span / 2 : (node.col / (here.length - 1)) * span;
      const targets = new Set();
      targets.add(Math.round(centre));
      if (rng.chance(0.55)) {
        const neighbour = Math.round(centre) + (rng.chance(0.5) ? -1 : 1);
        if (neighbour >= 0 && neighbour < above.length) targets.add(neighbour);
      }
      node.next = [...targets].sort((a, b) => a - b).map((i) => above[i].id);
    }
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.reduce((best, n) =>
          Math.abs(n.col - target.col) < Math.abs(best.col - target.col) ? n : best, here[0]);
        nearest.next.push(target.id);
        nearest.next.sort();
      }
    }
  }
  return { rows, byId: Object.fromEntries(rows.flat().map((n) => [n.id, n])) };
}

function pickType(rng, row) {
  if (row === 0) return "battle";
  if (row === 1) return rng.weighted([["battle", 7], ["event", 2], ["shop", 1]]);
  return rng.weighted([
    ["battle", 44],
    ["elite", row >= 3 ? 13 : 4],
    ["shop", 11],
    ["rest", 12],
    ["event", 13],
    ["treasure", 7],
  ]);
}

// Nodes the player may move to right now: row 0 at the start, else the current
// node's outgoing edges.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  return map.byId[currentId].next.slice();
}

// Human name for a floor, shown in the top bar and the run summary.
export function floorLabel(row) {
  const names = [
    "the potting shed", "the fern gallery", "the orchid arcade",
    "the boiler landing", "the mirrorfern maze", "the wasp roost",
    "the hedge terraces", "the dome antechamber", "the glass dome",
  ];
  return names[Math.min(row, names.length - 1)];
}

// Layout helper for rendering: x in [0,1] across the row, y in [0,1] bottom-up.
export function nodePosition(map, node) {
  const rowNodes = map.rows[node.row];
  const x = rowNodes.length === 1 ? 0.5 : 0.16 + ((node.col + 0.5) / rowNodes.length) * 0.68;
  const y = node.row / (MAP_ROWS - 1);
  return { x, y };
}
