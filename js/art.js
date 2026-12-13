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
