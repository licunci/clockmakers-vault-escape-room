// The room itself, drawn as one SVG frame: stained glass, painting, clock,
// desk and music box, rug, vent, the keeper's coat, and the door with its
// three locks. Every clickable thing is a hotspot group with a warm glow.

import { DIAL_SYMBOLS } from "./state.js";

function hotspot(id, label, inner) {
  return `<g class="hotspot" data-hotspot="${id}" tabindex="0" role="button" aria-label="${label}">${inner}</g>`;
}

function glowRect(x, y, w, h, rx = 14) {
  return `<rect class="glow" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#ffd97a" stroke-width="3" stroke-dasharray="7 6"/>`;
}

function books(x, y) {
  const colors = ["#7a3b2e", "#2e5a4c", "#31456e", "#8a6420", "#5c2e4e", "#71563a"];
  return colors.map((c, i) =>
    `<rect x="${x + i * 26}" y="${y - (i % 3) * 6}" width="20" height="${74 + (i % 3) * 6}" rx="3" fill="${c}"/>
     <rect x="${x + i * 26 + 3}" y="${y + 10}" width="14" height="4" fill="#d9c9a0" opacity="0.7"/>`).join("");
}

function lockBadge(x, y, open, glyph) {
  const fill = open ? "#7fd4c1" : "#3a2c16";
  const stroke = open ? "#bff3e4" : "#d9a441";
  const text = open ? "#0e241c" : "#ffd97a";
  return `<g><circle cx="${x}" cy="${y}" r="17" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
    <text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" fill="${text}">${open ? "✓" : glyph}</text></g>`;
}

export function renderRoom(state) {
  const f = state.flags;
  const locks = state.locks;
  const dialGlyphs = state.dial.map((i) => DIAL_SYMBOLS[i]);
  const hourAngle = ((state.clock.hour % 12) + state.clock.minute / 60) * 30;
  const minuteAngle = state.clock.minute * 6;
  const doorLight = locks.keypad && locks.dial && locks.key;

  return `
  <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-label="The clockmaker's vault">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#33505a"/><stop offset="0.55" stop-color="#24383e"/><stop offset="1" stop-color="#18262a"/>
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5a4026"/><stop offset="1" stop-color="#2e1f10"/>
      </linearGradient>
      <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#6e4a26"/><stop offset="0.5" stop-color="#855c30"/><stop offset="1" stop-color="#5c3d1e"/>
      </linearGradient>
      <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffd97a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="night" cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stop-color="#2c4a72"/><stop offset="1" stop-color="#101d30"/>
      </radialGradient>
      <linearGradient id="brassPlate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e8bc5e"/><stop offset="1" stop-color="#9c742a"/>
      </linearGradient>
    </defs>

    <rect x="0" y="0" width="1280" height="540" fill="url(#wall)"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<line x1="${i * 180}" y1="0" x2="${i * 180}" y2="540" stroke="#000" stroke-opacity="0.14" stroke-width="10"/>`).join("")}
    <rect x="0" y="516" width="1280" height="26" fill="#12201f"/>
    <polygon points="0,540 1280,540 1280,720 0,720" fill="url(#floor)"/>
    ${[0, 1, 2, 3, 4].map((i) => `<line x1="0" y1="${576 + i * 36}" x2="1280" y2="${576 + i * 36}" stroke="#000" stroke-opacity="0.28" stroke-width="3"/>`).join("")}
    <ellipse cx="640" cy="300" rx="620" ry="330" fill="url(#lampGlow)"/>

    ${hotspot("window", "Stained-glass window", `
      <g>
        <path d="M70 470 L70 150 Q70 60 165 60 Q260 60 260 150 L260 470 Z" fill="url(#night)" stroke="#0f1c1e" stroke-width="10"/>
        <path d="M70 470 L70 150 Q70 60 165 60 Q260 60 260 150 L260 470" fill="none" stroke="#d9a441" stroke-width="3"/>
        <line x1="165" y1="62" x2="165" y2="470" stroke="#0f1c1e" stroke-width="7"/>
        <line x1="72" y1="265" x2="258" y2="265" stroke="#0f1c1e" stroke-width="7"/>
        <circle cx="118" cy="150" r="34" fill="#f3e9d2"/>
        <circle cx="134" cy="140" r="30" fill="#1d3350"/>
        <text x="118" y="238" text-anchor="middle" font-size="30" fill="#ffd97a">☾</text>
        <text x="212" y="170" text-anchor="middle" font-size="44" fill="#ffe9a8">★</text>
        <circle cx="212" cy="350" r="30" fill="#e8a13c"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="${212 + 38 * Math.cos(a * Math.PI / 180)}" y1="${350 + 38 * Math.sin(a * Math.PI / 180)}" x2="${212 + 50 * Math.cos(a * Math.PI / 180)}" y2="${350 + 50 * Math.sin(a * Math.PI / 180)}" stroke="#e8a13c" stroke-width="5" stroke-linecap="round"/>`).join("")}
        <text x="118" y="420" text-anchor="middle" font-size="15" fill="#9fc6d8" font-style="italic">moon · star · sun</text>
        ${glowRect(58, 48, 214, 434, 90)}
      </g>`)}

    ${hotspot("painting", "Painting above the desk", `
      <g>
        <rect x="330" y="92" width="238" height="176" rx="8" fill="#4a3418" stroke="#d9a441" stroke-width="4"/>
        <rect x="346" y="108" width="206" height="144" fill="#20303c"/>
        <circle cx="449" cy="160" r="42" fill="#e9dcbc"/>
        <circle cx="449" cy="160" r="42" fill="none" stroke="#8a6420" stroke-width="4"/>
        <line x1="449" y1="160" x2="434" y2="132" stroke="#2e2113" stroke-width="6" stroke-linecap="round"/>
        <line x1="449" y1="160" x2="462" y2="128" stroke="#2e2113" stroke-width="4" stroke-linecap="round"/>
        <text x="449" y="236" text-anchor="middle" font-size="17" fill="#d9c9a0" font-style="italic">“the keeper's hour”</text>
        ${glowRect(322, 84, 254, 192)}
      </g>`)}

    ${hotspot("clock", "Wall clock", `
      <g>
        <rect x="624" y="70" width="118" height="238" rx="16" fill="#4a3016" stroke="#d9a441" stroke-width="3"/>
        <circle cx="683" cy="150" r="52" fill="#efe3c2" stroke="#8a6420" stroke-width="5"/>
        ${[0, 90, 180, 270].map((a) => `<circle cx="${683 + 42 * Math.sin(a * Math.PI / 180)}" cy="${150 - 42 * Math.cos(a * Math.PI / 180)}" r="4" fill="#5c4212"/>`).join("")}
        <line x1="683" y1="150" x2="${683 + 28 * Math.sin(hourAngle * Math.PI / 180)}" y2="${150 - 28 * Math.cos(hourAngle * Math.PI / 180)}" stroke="#2e2113" stroke-width="7" stroke-linecap="round"/>
        <line x1="683" y1="150" x2="${683 + 42 * Math.sin(minuteAngle * Math.PI / 180)}" y2="${150 - 42 * Math.cos(minuteAngle * Math.PI / 180)}" stroke="#2e2113" stroke-width="4" stroke-linecap="round"/>
        <circle cx="683" cy="150" r="6" fill="#8a6420"/>
        <rect x="656" y="222" width="54" height="62" rx="6" fill="#2e1f10" stroke="#8a6420" stroke-width="2"/>
        <line x1="683" y1="228" x2="683" y2="262" stroke="#d9a441" stroke-width="3"/>
        <circle cx="683" cy="270" r="11" fill="url(#brassPlate)"/>
        ${f.gearTaken ? "" : `<text x="683" y="332" text-anchor="middle" font-size="14" fill="#c9b896" font-style="italic">stopped</text>`}
        ${glowRect(616, 62, 134, 254, 18)}
      </g>`)}

    <g>
      <rect x="792" y="120" width="150" height="10" fill="#4a3016"/>
      ${books(798, 42)}
      <rect x="792" y="252" width="150" height="10" fill="#4a3016"/>
      <circle cx="832" cy="222" r="24" fill="none" stroke="#d9a441" stroke-width="5"/>
      <circle cx="832" cy="222" r="9" fill="#d9a441"/>
      <rect x="878" y="196" width="44" height="56" rx="6" fill="#31456e"/>
      <text x="900" y="232" text-anchor="middle" font-size="22" fill="#d9c9a0">◷</text>
    </g>

    ${hotspot("musicbox", "Desk and music box", `
      <g>
        <rect x="318" y="430" width="330" height="22" rx="6" fill="#5c3d1e"/>
        <rect x="336" y="452" width="26" height="96" fill="#432b12"/>
        <rect x="604" y="452" width="26" height="96" fill="#432b12"/>
        <rect x="430" y="458" width="118" height="52" rx="6" fill="#4a3016" stroke="#8a6420" stroke-width="2"/>
        <circle cx="489" cy="484" r="7" fill="url(#brassPlate)"/>
        <rect x="356" y="392" width="86" height="14" fill="#7a3b2e"/>
        <rect x="362" y="378" width="74" height="14" fill="#2e5a4c"/>
        <g>
          <rect x="478" y="382" width="128" height="50" rx="9" fill="#6e2f3a" stroke="#d9a441" stroke-width="3"/>
          <path d="M478 392 Q542 352 606 392" fill="#84384a" stroke="#d9a441" stroke-width="3"/>
          <text x="542" y="418" text-anchor="middle" font-size="24" fill="#ffd97a">♪ ♫</text>
          <circle cx="618" cy="406" r="10" fill="none" stroke="#d9a441" stroke-width="4"/>
          ${f.gearFitted ? `<text x="542" y="372" text-anchor="middle" font-size="20" fill="#7fd4c1">⚙</text>` : ""}
        </g>
        <g>
          <rect x="636" y="398" width="10" height="34" fill="#e9dcbc"/>
          <ellipse cx="641" cy="388" rx="13" ry="20" fill="#ffb84d" opacity="0.9"/>
          <ellipse cx="641" cy="388" rx="34" ry="34" fill="url(#lampGlow)"/>
        </g>
        ${glowRect(310, 344, 346, 210)}
      </g>`)}

    ${hotspot("rug", "Rug", `
      <g>
        <polygon points="380,650 830,650 890,706 320,706" fill="#6e2f3a"/>
        <polygon points="404,658 806,658 848,698 362,698" fill="none" stroke="#d9a441" stroke-width="3" stroke-dasharray="10 7"/>
        <text x="605" y="688" text-anchor="middle" font-size="20" fill="#e8c9a0" opacity="0.8">☾ ★ ☀</text>
        ${f.rugLifted
          ? `<polygon points="380,650 520,650 470,706 320,706" fill="#84384a"/>
             ${state.inventory.includes("screwdriver") || f.ventOpen ? "" : `<text x="430" y="672" font-size="30">🪛</text>`}`
          : `<polygon points="380,650 470,650 420,686 350,686" fill="#7d3542"/>`}
        ${glowRect(312, 642, 586, 72, 20)}
      </g>`)}

    ${hotspot("vent", "Wall vent", `
      <g>
        <rect x="96" y="540" width="150" height="104" rx="10" fill="#22333a" stroke="#7d99a3" stroke-width="3"/>
        ${f.ventOpen
          ? `<rect x="108" y="552" width="126" height="80" fill="#06090b"/>
             ${state.inventory.includes("brassKey") || locks.key ? "" : `<text x="171" y="606" text-anchor="middle" font-size="40">🗝</text>`}
             <rect x="96" y="540" width="150" height="104" rx="10" fill="none" stroke="#7d99a3" stroke-width="3" transform="rotate(-7 96 644)"/>`
          : [0, 1, 2, 3].map((i) => `<line x1="112" y1="${566 + i * 20}" x2="230" y2="${566 + i * 20}" stroke="#7d99a3" stroke-width="6" stroke-linecap="round"/>`).join("") +
            [[108, 552], [234, 552], [108, 632], [234, 632]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#c9d6da"/><line x1="${x - 4}" y1="${y}" x2="${x + 4}" y2="${y}" stroke="#33454d" stroke-width="2"/>`).join("")}
        ${glowRect(88, 532, 166, 120)}
      </g>`)}

    ${hotspot("coat", "Keeper's coat", `
      <g>
        <line x1="946" y1="196" x2="946" y2="560" stroke="#432b12" stroke-width="9" stroke-linecap="round"/>
        <path d="M946 196 q-40 -26 -58 4 M946 196 q40 -26 58 4" fill="none" stroke="#432b12" stroke-width="8" stroke-linecap="round"/>
        <path d="M902 214 q44 -22 88 0 l16 190 q-60 22 -120 0 Z" fill="#3c4a3a" stroke="#232e22" stroke-width="3"/>
        <line x1="946" y1="222" x2="946" y2="402" stroke="#232e22" stroke-width="4"/>
        <rect x="904" y="330" width="34" height="30" rx="5" fill="#2e3a2c" stroke="#57684f" stroke-width="2"/>
        ${f.noteTaken ? "" : `<rect x="912" y="318" width="20" height="16" fill="#efe3c2" transform="rotate(-8 922 326)"/>`}
        <ellipse cx="946" cy="566" rx="52" ry="10" fill="#000" opacity="0.35"/>
        ${glowRect(878, 168, 136, 252, 40)}
      </g>`)}

    ${hotspot("door", "The vault door", `
      <g>
        <rect x="1024" y="66" width="218" height="540" rx="14" fill="#2e1f10"/>
        <rect x="1040" y="82" width="186" height="508" rx="10" fill="url(#doorWood)" stroke="#d9a441" stroke-width="3"/>
        ${[1078, 1133, 1188].map((x) => `<line x1="${x}" y1="86" x2="${x}" y2="586" stroke="#000" stroke-opacity="0.25" stroke-width="5"/>`).join("")}
        ${doorLight ? `<rect class="door-open-glow" x="1048" y="90" width="170" height="492" rx="8" fill="#ffe9a8"/>` : ""}
        <text x="1133" y="126" text-anchor="middle" font-size="19" letter-spacing="4" fill="#f3e9d2">VAULT</text>
        ${glowRect(1016, 58, 234, 556, 16)}
      </g>`)}

    ${hotspot("keypad", "Keypad lock", `
      <g>
        <rect x="1062" y="150" width="142" height="104" rx="12" fill="#1c2426" stroke="${locks.keypad ? "#7fd4c1" : "#d9a441"}" stroke-width="3"/>
        <rect x="1076" y="164" width="114" height="30" rx="6" fill="#0d1f1a"/>
        <text x="1133" y="188" text-anchor="middle" font-size="21" letter-spacing="6" fill="#7fd4c1" font-family="monospace">${locks.keypad ? "OPEN" : "• • • •"}</text>
        ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
          `<circle cx="${1096 + c * 37}" cy="${214 + r * 15}" r="5.5" fill="#c9b896"/>`).join("")).join("")}
        ${lockBadge(1192, 150, locks.keypad, "⌨")}
        ${glowRect(1054, 142, 158, 120)}
      </g>`)}

    ${hotspot("dial", "Dial-ring lock", `
      <g>
        <rect x="1052" y="282" width="162" height="104" rx="12" fill="#241a0e" stroke="${locks.dial ? "#7fd4c1" : "#d9a441"}" stroke-width="3"/>
        ${dialGlyphs.map((glyph, i) => `
          <circle cx="${1088 + i * 45}" cy="334" r="21" fill="url(#brassPlate)" stroke="#5c4212" stroke-width="3"/>
          <text x="${1088 + i * 45}" y="344" text-anchor="middle" font-size="24" fill="#2e2113">${glyph}</text>`).join("")}
        ${lockBadge(1202, 282, locks.dial, "◎")}
        ${glowRect(1044, 274, 178, 120)}
      </g>`)}

    ${hotspot("keyhole", "Brass keyhole", `
      <g>
        <path d="M1133 424 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" fill="url(#brassPlate)" stroke="#5c4212" stroke-width="4"/>
        <circle cx="1133" cy="412" r="15" fill="#171008"/>
        <polygon points="1124,420 1142,420 1138,452 1128,452" fill="#171008"/>
        ${locks.key ? `<text x="1168" y="448" font-size="34" transform="rotate(24 1168 448)">🗝</text>` : ""}
        ${lockBadge(1172, 392, locks.key, "◆")}
        ${glowRect(1078, 368, 110, 112, 30)}
      </g>`)}

    <g>
      <line x1="683" y1="0" x2="683" y2="46" stroke="#432b12" stroke-width="5"/>
      <path d="M640 84 L683 42 L726 84 Z" fill="#2e5a4c" stroke="#d9a441" stroke-width="2"/>
      <circle cx="683" cy="90" r="13" fill="#ffd97a"/>
      <ellipse cx="683" cy="120" rx="180" ry="90" fill="url(#lampGlow)"/>
    </g>
    <text x="36" y="696" font-size="15" fill="#9fc6d8" font-style="italic">clues hide in plain sight</text>
  </svg>`;
}
