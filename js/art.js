// איורים מקוריים בהשראת התעמלות אומנותית (SVG)
let uid = 0;
const id = (p) => `${p}${++uid}`;

export function gymnastLeap(cls = '') {
  const g = id('g'), r = id('r'), l = id('l');
  return `<svg class="gym ${cls}" viewBox="0 0 240 200" aria-hidden="true">
  <defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B7BE3"/><stop offset="1" stop-color="#C9A8F5"/></linearGradient>
    <linearGradient id="${r}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7FB6"/><stop offset=".5" stop-color="#FFB3D4"/><stop offset="1" stop-color="#8ED3F7"/></linearGradient>
    <linearGradient id="${l}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8DBE"/><stop offset="1" stop-color="#E86AA8"/></linearGradient>
  </defs>
  <path class="ribbon-path" d="M179,27 C212,6 232,42 206,58 S158,70 171,98 S226,122 199,150 S138,170 112,186" fill="none" stroke="url(#${r})" stroke-width="5.5" stroke-linecap="round"/>
  <g fill="none" stroke="url(#${g})" stroke-linecap="round" stroke-linejoin="round">
    <path d="M123,98 Q160,112 205,104" stroke-width="9"/>
    <path d="M205,104 l9,-3" stroke-width="5"/>
    <path d="M115,98 Q78,113 41,95" stroke-width="9"/>
    <path d="M41,95 l-8,-6" stroke-width="5"/>
    <path d="M134,61 Q156,42 177,29" stroke-width="6"/>
    <path d="M121,61 Q99,52 78,60" stroke-width="6"/>
    <path d="M128,55 L127,61" stroke-width="7"/>
  </g>
  <path d="M120,58 Q130,53 138,59 L129,100 Q118,103 111,97 Z" fill="url(#${l})"/>
  <path d="M106,94 Q120,110 136,97 L131,92 Q120,99 110,90 Z" fill="#FFC2DD"/>
  <circle cx="128" cy="42" r="12" fill="url(#${g})"/>
  <circle cx="137" cy="32" r="6.5" fill="url(#${g})"/>
  <circle cx="125" cy="72" r="1.8" fill="#fff"/><circle cx="121" cy="84" r="1.4" fill="#fff"/>
  <path d="M177,29 l9,-9" stroke="#6b55a8" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}

export function gymnastBall(cls = '') {
  const g = id('g'), b = id('b'), l = id('l');
  return `<svg class="gym ${cls}" viewBox="0 0 160 220" aria-hidden="true">
  <defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B7BE3"/><stop offset="1" stop-color="#C9A8F5"/></linearGradient>
    <radialGradient id="${b}" cx=".35" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#9AD9FA"/><stop offset="1" stop-color="#5DB6EA"/></radialGradient>
    <linearGradient id="${l}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3F7"/><stop offset="1" stop-color="#5DB6EA"/></linearGradient>
  </defs>
  <g fill="none" stroke="url(#${g})" stroke-linecap="round" stroke-linejoin="round">
    <path d="M77,108 L75,168 L77,204" stroke-width="9"/>
    <path d="M77,204 l2,8" stroke-width="5"/>
    <path d="M84,108 Q108,136 79,148" stroke-width="9"/>
    <path d="M75,66 Q60,44 69,24" stroke-width="6"/>
    <path d="M88,66 Q101,44 93,24" stroke-width="6"/>
    <path d="M81,59 L81,65" stroke-width="7"/>
  </g>
  <path d="M73,63 Q82,58 90,63 L87,110 Q80,113 73,110 Z" fill="url(#${l})"/>
  <path d="M68,106 Q80,121 94,107 L89,102 Q80,110 72,102 Z" fill="#CDEEFF"/>
  <circle cx="81" cy="48" r="11" fill="url(#${g})"/>
  <circle cx="81" cy="34" r="6" fill="url(#${g})"/>
  <circle cx="81" cy="13" r="14" fill="url(#${b})"/>
</svg>`;
}

export function gymnastHoop(cls = '') {
  const g = id('g'), h = id('h'), l = id('l');
  return `<svg class="gym ${cls}" viewBox="0 0 200 220" aria-hidden="true">
  <defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B7BE3"/><stop offset="1" stop-color="#C9A8F5"/></linearGradient>
    <linearGradient id="${h}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8DBE"/><stop offset=".5" stop-color="#C9A8F5"/><stop offset="1" stop-color="#8ED3F7"/></linearGradient>
    <linearGradient id="${l}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7A6F7"/><stop offset="1" stop-color="#A27EE8"/></linearGradient>
  </defs>
  <ellipse cx="128" cy="62" rx="44" ry="46" fill="none" stroke="url(#${h})" stroke-width="7" transform="rotate(-18 128 62)"/>
  <g fill="none" stroke="url(#${g})" stroke-linecap="round" stroke-linejoin="round">
    <path d="M82,118 L80,172 L82,206" stroke-width="9"/>
    <path d="M82,206 l2,8" stroke-width="5"/>
    <path d="M88,116 Q120,110 160,82" stroke-width="9"/>
    <path d="M160,82 l6,-6" stroke-width="5"/>
    <path d="M90,76 Q102,62 98,42" stroke-width="6"/>
    <path d="M77,76 Q56,84 44,74" stroke-width="6"/>
    <path d="M84,68 L84,74" stroke-width="7"/>
  </g>
  <path d="M76,72 Q85,67 93,72 L91,120 Q84,123 77,120 Z" fill="url(#${l})"/>
  <path d="M71,116 Q84,131 98,117 L93,112 Q84,120 75,112 Z" fill="#E4D5FA"/>
  <circle cx="84" cy="56" r="11" fill="url(#${g})"/>
  <circle cx="90" cy="45" r="6" fill="url(#${g})"/>
</svg>`;
}

export function medalSVG(tone = 'gold', icon = '⭐', size = 84) {
  const tones = { gold: ['#FFE48A', '#F2B83B'], silver: ['#F2F4F8', '#B8C0CC'], bronze: ['#F6C79A', '#C98543'], pink: ['#FFD6E8', '#FF8DBE'], lilac: ['#E4D5FA', '#A889E8'], blue: ['#CDEEFF', '#6FC3F0'] }[tone];
  const g = id('m');
  return `<svg class="medal-svg" viewBox="0 0 100 120" width="${size}" height="${size * 1.2}" aria-hidden="true">
  <defs><radialGradient id="${g}" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${tones[0]}"/><stop offset="1" stop-color="${tones[1]}"/></radialGradient></defs>
  <path d="M30,0 L50,42 L38,48 L16,4 Z" fill="#FF9EC8"/><path d="M70,0 L50,42 L62,48 L84,4 Z" fill="#8FD3F7"/>
  <circle cx="50" cy="78" r="34" fill="url(#${g})" stroke="${tones[1]}" stroke-width="3"/>
  <circle cx="50" cy="78" r="26" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="3 4"/>
  <text x="50" y="89" text-anchor="middle" font-size="30">${icon}</text>
</svg>`;
}

export const sparkles = () => `<svg class="sparkles" viewBox="0 0 300 120" aria-hidden="true" preserveAspectRatio="none">
  ${[[20, 20, 7], [260, 30, 9], [150, 12, 5], [80, 95, 6], [210, 92, 7], [290, 100, 4], [8, 80, 4]].map(([x, y, s], i) => `<path class="spk s${i % 3}" d="M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s} Z" fill="#fff"/>`).join('')}
</svg>`;

export const ribbonDivider = () => `<svg class="ribbon-divider" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0,20 C50,0 80,40 130,20 S210,0 260,20 S350,40 400,18" fill="none" stroke="#FF9EC8" stroke-width="3" stroke-linecap="round"/><path d="M0,24 C60,40 90,4 140,22 S220,40 270,22 S360,4 400,24" fill="none" stroke="#B89AF0" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>`;

export const clubsIcon = () => `<svg viewBox="0 0 60 60" width="40" height="40" aria-hidden="true"><g transform="rotate(-20 30 30)"><path d="M22,6 q5,0 5,8 q0,6 -2,12 q4,8 2,22 q-2,6 -5,6 q-3,0 -5,-6 q-2,-14 2,-22 q-2,-6 -2,-12 q0,-8 5,-8z" fill="#E4D5FA" stroke="#9B7BE3" stroke-width="2"/></g><g transform="rotate(20 30 30)"><path d="M38,6 q5,0 5,8 q0,6 -2,12 q4,8 2,22 q-2,6 -5,6 q-3,0 -5,-6 q-2,-14 2,-22 q-2,-6 -2,-12 q0,-8 5,-8z" fill="#FFD6E8" stroke="#FF8DBE" stroke-width="2"/></g></svg>`;

// ===== כדורגל =====
const ballSVG = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#2b2b2b" stroke-width="${r * 0.08}"/>
  <path d="M${cx},${cy - r * 0.32} l${r * 0.3},${r * 0.22} l${-r * 0.11},${r * 0.36} h${-r * 0.38} l${-r * 0.11},${-r * 0.36} z" fill="#2b2b2b"/>
  <path d="M${cx},${cy - r * 0.32} V${cy - r * 0.95} M${cx + r * 0.3},${cy - r * 0.1} L${cx + r * 0.9},${cy - r * 0.3} M${cx + r * 0.19},${cy + r * 0.26} L${cx + r * 0.55},${cy + r * 0.78} M${cx - r * 0.19},${cy + r * 0.26} L${cx - r * 0.55},${cy + r * 0.78} M${cx - r * 0.3},${cy - r * 0.1} L${cx - r * 0.9},${cy - r * 0.3}" stroke="#2b2b2b" stroke-width="${r * 0.07}"/>`;
export function soccerKick(cls = '') {
  const g = id('g'), s = id('s');
  return `<svg class="gym ${cls}" viewBox="0 0 240 200" aria-hidden="true">
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FA56B"/><stop offset="1" stop-color="#7DD3A0"/></linearGradient>
  <linearGradient id="${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FB3E8"/><stop offset="1" stop-color="#2E8FCC"/></linearGradient></defs>
  <path d="M8,185 Q120,170 232,185" stroke="#7DD3A0" stroke-width="6" fill="none" stroke-linecap="round"/>
  <g fill="none" stroke="url(#${g})" stroke-linecap="round" stroke-linejoin="round">
    <path d="M98,112 L84,146 L70,180" stroke-width="10"/><path d="M70,180 h-12" stroke-width="7"/>
    <path d="M110,112 Q138,124 158,150" stroke-width="10"/><path d="M158,150 l10,4" stroke-width="7"/>
    <path d="M94,66 Q74,78 62,96" stroke-width="7"/><path d="M114,66 Q136,58 150,40" stroke-width="7"/>
  </g>
  <path d="M92,62 Q104,56 116,62 L113,114 Q103,118 94,114 Z" fill="url(#${s})"/>
  <text x="104" y="96" font-size="18" font-weight="800" text-anchor="middle" fill="#fff" font-family="Heebo,Arial">10</text>
  <circle cx="104" cy="44" r="13" fill="url(#${g})"/>
  <g class="kick-ball">${ballSVG(190, 140, 17)}</g>
  <path d="M160,128 h-18 M162,140 h-24 M160,152 h-18" stroke="#7DD3A0" stroke-width="3" stroke-linecap="round" opacity=".8"/>
</svg>`;
}
export function soccerBall(cls = '') { return `<svg class="gym ${cls}" viewBox="0 0 120 120" aria-hidden="true">${ballSVG(60, 60, 50)}</svg>`; }
export function soccerGoal(cls = '') {
  return `<svg class="gym ${cls}" viewBox="0 0 200 150" aria-hidden="true">
  <g stroke="#B8C4CC" stroke-width="1.5">${[...Array(9)].map((_, i) => `<line x1="${30 + i * 18}" y1="30" x2="${30 + i * 18}" y2="130"/>`).join('')}${[...Array(6)].map((_, i) => `<line x1="20" y1="${40 + i * 18}" x2="180" y2="${40 + i * 18}"/>`).join('')}</g>
  <path d="M20,135 V25 H180 V135" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M20,135 V25 H180 V135" fill="none" stroke="#3FA56B" stroke-width="3"/>
  ${ballSVG(130, 112, 18)}
</svg>`;
}

// ===== חלל =====
export function spaceRocket(cls = '') {
  const b = id('b'), f = id('f'), p = id('p');
  return `<svg class="gym ${cls}" viewBox="0 0 240 200" aria-hidden="true">
  <defs><linearGradient id="${b}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#D9DDF5"/></linearGradient>
  <linearGradient id="${f}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD166"/><stop offset="1" stop-color="#FF8C69"/></linearGradient>
  <radialGradient id="${p}" cx=".35" cy=".35"><stop offset="0" stop-color="#C9B6FF"/><stop offset="1" stop-color="#7C6BD6"/></radialGradient></defs>
  <circle cx="58" cy="140" r="34" fill="url(#${p})"/><ellipse cx="58" cy="140" rx="56" ry="12" fill="none" stroke="#FFC46B" stroke-width="5" transform="rotate(-18 58 140)"/>
  ${[[20, 30], [200, 170], [210, 40], [150, 20], [110, 180], [30, 80]].map(([x, y]) => `<path d="M${x},${y - 6} L${x + 2},${y - 2} L${x + 6},${y} L${x + 2},${y + 2} L${x},${y + 6} L${x - 2},${y + 2} L${x - 6},${y} L${x - 2},${y - 2}Z" fill="#FFD166"/>`).join('')}
  <g transform="rotate(35 150 95)" class="rocket">
    <path class="flame" d="M138,150 Q150,190 162,150 Z" fill="url(#${f})"/>
    <path d="M150,30 Q178,62 174,140 H126 Q122,62 150,30 Z" fill="url(#${b})" stroke="#7C6BD6" stroke-width="3"/>
    <circle cx="150" cy="84" r="13" fill="#8FD3F7" stroke="#7C6BD6" stroke-width="3"/>
    <path d="M126,112 L106,150 L127,140 Z M174,112 L194,150 L173,140 Z" fill="#FF8DBE" stroke="#7C6BD6" stroke-width="3" stroke-linejoin="round"/>
    <path d="M150,30 Q162,42 167,56 H133 Q138,42 150,30 Z" fill="#FF8DBE"/>
  </g>
</svg>`;
}
export function spacePlanet(cls = '') {
  const p = id('p');
  return `<svg class="gym ${cls}" viewBox="0 0 140 120" aria-hidden="true"><defs><radialGradient id="${p}" cx=".35" cy=".35"><stop offset="0" stop-color="#FFE3A8"/><stop offset="1" stop-color="#FFA96B"/></radialGradient></defs>
  <circle cx="70" cy="60" r="36" fill="url(#${p})"/><ellipse cx="70" cy="60" rx="64" ry="14" fill="none" stroke="#9B8BEA" stroke-width="6" transform="rotate(-15 70 60)"/>
  <circle cx="58" cy="50" r="6" fill="#FFC98A"/><circle cx="82" cy="70" r="4" fill="#FFC98A"/></svg>`;
}
export function spaceMoon(cls = '') {
  return `<svg class="gym ${cls}" viewBox="0 0 120 120" aria-hidden="true"><path d="M78,14 A48,48 0 1,0 104,92 A38,38 0 1,1 78,14 Z" fill="#FFD98A"/><circle cx="52" cy="70" r="6" fill="#F5C46A"/><circle cx="40" cy="44" r="4" fill="#F5C46A"/><path d="M96,30 l3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 7,-3z" fill="#B8A6F5"/></svg>`;
}

// ===== ים =====
export function oceanDolphin(cls = '') {
  const d = id('d'), w = id('w');
  return `<svg class="gym ${cls}" viewBox="0 0 240 200" aria-hidden="true">
  <defs><linearGradient id="${d}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA9E6"/><stop offset="1" stop-color="#9AD3F5"/></linearGradient>
  <linearGradient id="${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3F7"/><stop offset="1" stop-color="#4FB3E8"/></linearGradient></defs>
  <g class="dolphin">
    <path d="M40,130 Q60,40 150,44 Q196,48 214,76 Q200,74 190,80 Q170,62 140,66 Q96,72 74,126 Z" fill="url(#${d})"/>
    <path d="M118,52 L126,24 L144,48 Z" fill="#5AA9E6"/>
    <path d="M44,128 L22,118 L30,142 L52,138 Z" fill="#5AA9E6"/>
    <path d="M110,92 L96,112 L124,100 Z" fill="#5AA9E6"/>
    <path d="M80,118 Q100,80 150,74 Q120,90 100,124 Z" fill="#E6F5FF"/>
    <circle cx="186" cy="66" r="4" fill="#1d1d1d"/><path d="M200,78 Q206,80 212,78" stroke="#1d1d1d" stroke-width="2" fill="none"/>
  </g>
  <path d="M0,160 Q30,145 60,160 T120,160 T180,160 T240,160 V200 H0 Z" fill="url(#${w})"/>
  <path d="M0,175 Q30,162 60,175 T120,175 T180,175 T240,175" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>
  ${[[200, 120, 5], [214, 104, 3.5], [30, 90, 4], [18, 74, 2.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#5AA9E6" stroke-width="2"/>`).join('')}
</svg>`;
}
export function oceanFish(cls = '') {
  const f = id('f');
  return `<svg class="gym ${cls}" viewBox="0 0 140 100" aria-hidden="true"><defs><linearGradient id="${f}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB86B"/><stop offset="1" stop-color="#FF8DBE"/></linearGradient></defs>
  <path d="M20,50 Q60,10 104,50 Q60,90 20,50 Z" fill="url(#${f})"/><path d="M100,50 L132,26 L126,50 L132,74 Z" fill="#FF8DBE"/>
  <path d="M52,30 Q56,50 52,70 M68,26 Q72,50 68,74" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/><circle cx="36" cy="46" r="5" fill="#1d1d1d"/><circle cx="37.5" cy="44.5" r="1.6" fill="#fff"/></svg>`;
}
export function oceanStar(cls = '') {
  return `<svg class="gym ${cls}" viewBox="0 0 120 120" aria-hidden="true"><path d="M60,8 L73,45 L112,46 L81,70 L92,108 L60,86 L28,108 L39,70 L8,46 L47,45 Z" fill="#FFB3D4" stroke="#FF8DBE" stroke-width="4" stroke-linejoin="round"/>
  ${[[60, 32], [86, 52], [74, 84], [46, 84], [34, 52], [60, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff"/>`).join('')}</svg>`;
}
