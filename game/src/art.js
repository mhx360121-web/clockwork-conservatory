// Original SVG artwork drawn in code: the gardener, every enemy, and a small
// emblem for each card. No image files, no borrowed art — just shapes, gears
// and greenhouse glass, tinted per creature so intents stay readable.

const GEAR = (cx, cy, r, fill, teeth = 8) => {
  let spokes = "";
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * r * 0.78, y1 = cy + Math.sin(a) * r * 0.78;
    const x2 = cx + Math.cos(a) * r * 1.12, y2 = cy + Math.sin(a) * r * 1.12;
    spokes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${fill}" stroke-width="${(r * 0.34).toFixed(1)}" stroke-linecap="round"/>`;
  }
  return `${spokes}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.42).toFixed(1)}" fill="#16241c"/>`;
};

const EYE = (x, y, r = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff7e0"/><circle cx="${x}" cy="${y}" r="${(r * 0.55).toFixed(1)}" fill="#1b2a20"/>`;

const LEAF = (x, y, s, rot, fill) =>
  `<path d="M0 0 Q ${s} ${-s * 0.7} ${s * 1.7} 0 Q ${s} ${s * 0.7} 0 0" fill="${fill}" transform="translate(${x} ${y}) rotate(${rot})"/>`;

export function heroArt() {
  return `<svg viewBox="0 0 200 220" class="creature-svg" aria-hidden="true">
    <ellipse cx="100" cy="204" rx="58" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M62 198 L74 108 Q100 92 126 108 L138 198 Z" fill="#2e6b4f"/>
    <path d="M74 108 Q100 92 126 108 L122 150 Q100 140 78 150 Z" fill="#3d8a66"/>
    <rect x="88" y="150" width="24" height="34" rx="4" fill="#8a5a33"/>
    <circle cx="100" cy="72" r="30" fill="#f2c79b"/>
    <path d="M64 66 Q100 18 136 66 Q118 52 100 54 Q82 52 64 66Z" fill="#c98f3d"/>
    <rect x="60" y="62" width="80" height="9" rx="4" fill="#a8742c"/>
    ${EYE(88, 74, 4.5)}${EYE(112, 74, 4.5)}
    <path d="M90 90 Q100 97 110 90" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${LEAF(100, 34, 13, -70, "#57b06e")}${LEAF(104, 36, 11, -15, "#7cc98a")}
    <path d="M126 116 L164 84" stroke="#f2c79b" stroke-width="11" stroke-linecap="round"/>
    <g transform="translate(168 78) rotate(24)">
      <path d="M0 0 L34 -16 L30 2 L4 8Z" fill="#cfd8dc"/>
      <path d="M0 10 L32 22 L26 6 L2 2Z" fill="#b8c4c9"/>
      <circle cx="2" cy="5" r="4" fill="#8a5a33"/>
    </g>
    <path d="M74 118 L44 148" stroke="#f2c79b" stroke-width="11" stroke-linecap="round"/>
    ${GEAR(40, 156, 13, "#c98f3d")}
    <circle cx="100" cy="124" r="7" fill="#f2c14e"/>
  </svg>`;
}

const ENEMY_ART = {
  aphid: (c) => `
    <ellipse cx="100" cy="128" rx="52" ry="44" fill="${c}"/>
    <path d="M52 118 Q100 84 148 118" stroke="#00000033" stroke-width="7" fill="none"/>
    <path d="M56 140 Q100 112 144 140" stroke="#00000033" stroke-width="7" fill="none"/>
    <circle cx="100" cy="74" r="27" fill="${c}"/>
    <path d="M84 52 Q66 26 48 22 M116 52 Q134 26 152 22" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${EYE(88, 72, 6)}${EYE(112, 72, 6)}
    <path d="M88 90 Q100 84 112 90" stroke="#1b2a20" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${GEAR(100, 128, 17, "#c98f3d")}
    <path d="M56 162 L38 188 M84 168 L76 194 M120 168 L128 194 M146 160 L164 186" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
  snail: (c) => `
    <path d="M28 178 Q30 138 84 132 L150 132 Q176 132 178 156 Q178 178 150 178Z" fill="#a8c69a"/>
    <circle cx="92" cy="98" r="62" fill="${c}"/>
    <circle cx="92" cy="98" r="44" fill="#00000022"/>
    <circle cx="92" cy="98" r="27" fill="${c}"/>
    ${GEAR(92, 98, 15, "#f2c14e")}
    <path d="M152 132 Q160 96 176 84 M138 132 Q140 100 128 84" stroke="#a8c69a" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${EYE(178, 80, 7)}${EYE(126, 80, 7)}
    <path d="M150 160 Q164 168 176 160" stroke="#4a6b4f" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  moth: (c) => `
    <ellipse cx="52" cy="96" rx="46" ry="62" fill="${c}" transform="rotate(-24 52 96)"/>
    <ellipse cx="148" cy="96" rx="46" ry="62" fill="${c}" transform="rotate(24 148 96)"/>
    <ellipse cx="56" cy="150" rx="32" ry="40" fill="#00000026" transform="rotate(-18 56 150)"/>
    <ellipse cx="144" cy="150" rx="32" ry="40" fill="#00000026" transform="rotate(18 144 150)"/>
    <circle cx="48" cy="82" r="11" fill="#f2c14e"/><circle cx="152" cy="82" r="11" fill="#f2c14e"/>
    <ellipse cx="100" cy="118" rx="24" ry="58" fill="#6b5a7a"/>
    <circle cx="100" cy="56" r="22" fill="#7d6a8f"/>
    <path d="M88 40 Q70 14 52 12 M112 40 Q130 14 148 12" stroke="#7d6a8f" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${EYE(91, 54, 5.5)}${EYE(109, 54, 5.5)}
    ${GEAR(100, 118, 13, "#c9a7eb")}`,
  golem: (c) => `
    <rect x="56" y="92" width="88" height="86" rx="20" fill="${c}"/>
    <rect x="70" y="40" width="60" height="56" rx="16" fill="${c}"/>
    <path d="M56 104 L24 150 M144 104 L176 150" stroke="${c}" stroke-width="24" stroke-linecap="round"/>
    <path d="M78 178 L74 202 M122 178 L126 202" stroke="${c}" stroke-width="20" stroke-linecap="round"/>
    ${LEAF(100, 40, 16, -80, "#57b06e")}${LEAF(104, 42, 13, -20, "#7cc98a")}${LEAF(96, 42, 12, -140, "#3d8a66")}
    ${EYE(86, 68, 6)}${EYE(114, 68, 6)}
    <path d="M84 86 L116 86" stroke="#1b2a20" stroke-width="5" stroke-linecap="round"/>
    ${GEAR(100, 132, 19, "#8a5a33")}
    <circle cx="72" cy="112" r="7" fill="#57b06e"/><circle cx="130" cy="158" r="6" fill="#57b06e"/>`,
  bot: (c) => `
    <rect x="58" y="78" width="84" height="92" rx="18" fill="${c}"/>
    <rect x="70" y="34" width="60" height="48" rx="14" fill="#9fb6bd"/>
    <circle cx="100" cy="58" r="13" fill="#7fd4c1"/><circle cx="100" cy="58" r="6" fill="#123"/>
    <path d="M58 108 L22 84 M142 108 L178 84" stroke="${c}" stroke-width="15" stroke-linecap="round"/>
    <path d="M14 70 L34 92 L8 96Z" fill="#c98f3d"/><path d="M186 70 L166 92 L192 96Z" fill="#c98f3d"/>
    <rect x="78" y="170" width="14" height="30" fill="#6e868e"/><rect x="108" y="170" width="14" height="30" fill="#6e868e"/>
    ${GEAR(100, 122, 20, "#f2c14e")}
    <circle cx="74" cy="94" r="5" fill="#ff6e7a"/><circle cx="126" cy="94" r="5" fill="#57b06e"/>`,
  serpent: (c) => `
    <path d="M40 186 Q30 120 84 116 Q140 112 132 66 Q128 38 156 34" stroke="${c}" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M40 186 Q30 120 84 116 Q140 112 132 66" stroke="#00000022" stroke-width="30" fill="none" stroke-dasharray="10 16" stroke-linecap="round"/>
    <ellipse cx="158" cy="36" rx="24" ry="18" fill="${c}"/>
    ${EYE(150, 30, 5)}${EYE(168, 30, 5)}
    <path d="M176 42 L196 48 M196 48 L188 40 M196 48 L188 56" stroke="#ff6e7a" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${LEAF(84, 104, 13, -60, "#57b06e")}${LEAF(126, 84, 11, -110, "#7cc98a")}${LEAF(52, 150, 12, -30, "#3d8a66")}
    <circle cx="100" cy="46" r="10" fill="#e58bb1"/><circle cx="100" cy="46" r="4" fill="#f2c14e"/>`,
  wasp: (c) => `
    <ellipse cx="100" cy="128" rx="40" ry="56" fill="${c}"/>
    <path d="M64 108 Q100 124 136 108 M62 140 Q100 156 138 140" stroke="#2a2118" stroke-width="13" fill="none"/>
    <path d="M100 184 L88 208 L112 208Z" fill="#2a2118"/>
    <ellipse cx="46" cy="72" rx="42" ry="18" fill="#dff3f7" opacity=".75" transform="rotate(-28 46 72)"/>
    <ellipse cx="154" cy="72" rx="42" ry="18" fill="#dff3f7" opacity=".75" transform="rotate(28 154 72)"/>
    <circle cx="100" cy="62" r="27" fill="#3a2f22"/>
    ${EYE(88, 58, 7)}${EYE(112, 58, 7)}
    <path d="M86 38 Q72 16 56 14 M114 38 Q128 16 144 14" stroke="#3a2f22" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${GEAR(100, 124, 12, "#fff3d6")}`,
  fern: (c) => `
    <path d="M100 196 Q96 130 100 76" stroke="#2e6b4f" stroke-width="10" fill="none"/>
    ${[0, 1, 2, 3, 4].map((i) => {
      const y = 168 - i * 24, s = 34 - i * 4;
      return LEAF(98, y, s, 180 + 28, c) + LEAF(102, y, s, -28, c);
    }).join("")}
    <circle cx="100" cy="58" r="24" fill="${c}"/>
    ${EYE(90, 56, 5.5)}${EYE(110, 56, 5.5)}
    <path d="M90 72 Q100 66 110 72" stroke="#1b2a20" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="40" r="6" fill="#dff3f7" opacity=".85"/>
    <path d="M64 198 L136 198 L128 168 L72 168Z" fill="#8a5a33"/>
    <rect x="70" y="176" width="60" height="7" fill="#6e4525"/>`,
  knight: (c) => `
    <path d="M58 196 L66 104 Q100 88 134 104 L142 196Z" fill="${c}"/>
    <circle cx="100" cy="66" r="34" fill="${c}"/>
    <path d="M66 60 Q100 24 134 60 L126 44 Q100 30 74 44Z" fill="#2e6b4f"/>
    ${LEAF(100, 30, 15, -80, "#57b06e")}${LEAF(106, 32, 12, -25, "#7cc98a")}
    <rect x="76" y="62" width="48" height="9" rx="4" fill="#16241c"/>
    <circle cx="88" cy="66" r="3.5" fill="#f2c14e"/><circle cx="112" cy="66" r="3.5" fill="#f2c14e"/>
    <path d="M134 112 L182 66" stroke="#c98f3d" stroke-width="8" stroke-linecap="round"/>
    <path d="M182 66 L196 40 L172 52Z" fill="#cfd8dc"/>
    <path d="M40 108 Q22 140 40 176 Q58 188 66 168 L64 116Z" fill="#2e6b4f"/>
    ${GEAR(100, 140, 17, "#f2c14e")}
    <circle cx="78" cy="118" r="6" fill="#e58bb1"/><circle cx="124" cy="124" r="6" fill="#e58bb1"/>`,
  toad: (c) => `
    <ellipse cx="100" cy="140" rx="72" ry="54" fill="${c}"/>
    <circle cx="66" cy="84" r="19" fill="${c}"/><circle cx="134" cy="84" r="19" fill="${c}"/>
    ${EYE(66, 82, 8)}${EYE(134, 82, 8)}
    <path d="M52 146 Q100 176 148 146" stroke="#1b2a20" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="166" rx="40" ry="24" fill="#e8dcc0"/>
    <rect x="82" y="96" width="36" height="30" rx="8" fill="#6e868e"/>
    ${GEAR(100, 111, 11, "#f2c14e")}
    <path d="M84 96 L84 70 M116 96 L116 70" stroke="#6e868e" stroke-width="9" stroke-linecap="round"/>
    <circle cx="52" cy="120" r="8" fill="#00000026"/><circle cx="150" cy="128" r="7" fill="#00000026"/>
    <path d="M36 188 Q58 176 76 188 M124 188 Q144 176 166 188" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  conservator: (c) => `
    <path d="M44 204 L58 96 Q100 74 142 96 L156 204Z" fill="${c}"/>
    <path d="M58 96 Q100 74 142 96 L136 150 Q100 134 64 150Z" fill="#00000030"/>
    <circle cx="100" cy="58" r="34" fill="#e9d8b8"/>
    <path d="M58 52 Q100 2 142 52 Q120 34 100 36 Q80 34 58 52Z" fill="#2e6b4f"/>
    ${GEAR(100, 20, 15, "#f2c14e")}
    ${EYE(86, 58, 5.5)}${EYE(114, 58, 5.5)}
    <path d="M84 80 Q100 72 116 80" stroke="#5a4632" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 92 Q100 118 130 92 L124 128 Q100 112 76 128Z" fill="#d8e6da"/>
    <path d="M142 108 L184 70" stroke="#e9d8b8" stroke-width="12" stroke-linecap="round"/>
    ${GEAR(188, 62, 16, "#c98f3d")}
    <path d="M58 110 L20 146" stroke="#e9d8b8" stroke-width="12" stroke-linecap="round"/>
    ${LEAF(18, 150, 15, 30, "#57b06e")}
    <circle cx="100" cy="168" r="13" fill="#ff6e7a"/><circle cx="100" cy="168" r="6" fill="#f2c14e"/>
    ${GEAR(74, 190, 10, "#c98f3d")}${GEAR(126, 190, 10, "#c98f3d")}`,
};

const ENEMY_COLORS = {
  aphid: "#7fae5c", snail: "#b5793f", moth: "#a58bc2", golem: "#7a8a6d",
  bot: "#7e9aa3", serpent: "#4f9e6e", wasp: "#e8b93e", fern: "#5fae8a",
  knight: "#4a7a58", toad: "#6e9e7a", conservator: "#3d5a6e",
};

export function enemyArt(artKey) {
  const draw = ENEMY_ART[artKey] || ENEMY_ART.aphid;
  const color = ENEMY_COLORS[artKey] || "#7fae5c";
  return `<svg viewBox="0 0 200 220" class="creature-svg" aria-hidden="true">
    <ellipse cx="100" cy="206" rx="62" ry="10" fill="rgba(0,0,0,.35)"/>
    ${draw(color)}
  </svg>`;
}

// One small emblem per card, drawn from the same shape vocabulary.
const CARD_GLYPHS = {
  shears: "✂", bark: "▦", sprout: "🌱", thorn: "♆", tea: "☕", spore: "✿",
  glass: "◆", can: "☂", gear: "⚙", trellis: "▤", sun: "☀", hedge: "❧",
  root: "♜", bee: "🐝", vine: "❦", leaf: "🍃", briar: "✜", bag: "✚",
  knife: "🗡", hail: "❄", bloom: "❀", oak: "🌳", orchid: "⚘", wheel: "☸",
  vault: "⚿",
};

export function cardGlyph(artKey) {
  return CARD_GLYPHS[artKey] || "✿";
}

export function cardArtSvg(artKey, type) {
  const hues = { attack: ["#7a3b2e", "#c96f4a"], skill: ["#2e6b4f", "#57b06e"], power: ["#4a3d7a", "#8a76c9"] };
  const [deep, bright] = hues[type] || hues.skill;
  return `<svg viewBox="0 0 160 92" class="card-art-svg" aria-hidden="true">
    <defs><linearGradient id="g-${artKey}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bright}"/><stop offset="1" stop-color="${deep}"/>
    </linearGradient></defs>
    <rect width="160" height="92" fill="url(#g-${artKey})"/>
    <path d="M0 92 Q40 40 80 66 Q120 92 160 44 L160 92Z" fill="rgba(0,0,0,.22)"/>
    <circle cx="128" cy="22" r="13" fill="rgba(255,244,200,.85)"/>
    ${LEAF(18, 76, 17, -35, "rgba(255,255,255,.35)")}
    ${LEAF(126, 80, 15, 195, "rgba(0,0,0,.25)")}
    <text x="80" y="62" text-anchor="middle" font-size="42" fill="#fff7e0">${cardGlyph(artKey)}</text>
  </svg>`;
}
