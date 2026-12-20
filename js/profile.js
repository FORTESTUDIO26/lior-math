// פרופילים: שם, לשון פנייה (בת/בן), עיצוב ומועד מבחן — כמה ילדים יכולים להשתמש באותו מכשיר
import { gymnastLeap, gymnastBall, gymnastHoop, soccerKick, soccerBall, soccerGoal, spaceRocket, spacePlanet, spaceMoon, oceanDolphin, oceanFish, oceanStar } from './art.js';

export const THEMES = {
  gym: {
    name: 'התעמלות אומנותית', emoji: '🎀', hero: gymnastLeap, minis: [gymnastBall, gymnastHoop], mid: [gymnastLeap, gymnastHoop, gymnastBall],
    sparks: ['✨', '⭐', '💖', '🎀'], confetti: ['#FFB3D4', '#FF8DBE', '#CDEEFF', '#8FD3F7', '#E4D5FA', '#C7A6F7', '#FFE48A', '#ffffff'],
    praise: 'מדויק כמו תרגיל עם סרט! 🎀',
    medals: { ribbon: ['מדליית הסרט', '🎀'], hoop: ['חישוק הקסם', '⭕'], clubs: ['אלות הדיוק', '💯'], ball: ['כדור האומץ', '🔵'] },
  },
  soccer: {
    name: 'כדורגל', emoji: '⚽', hero: soccerKick, minis: [soccerBall, soccerGoal], mid: [soccerKick, soccerGoal, soccerBall],
    sparks: ['✨', '⭐', '⚽', '💚'], confetti: ['#7DD3A0', '#3FA56B', '#CDEEFF', '#8FD3F7', '#FFF1A8', '#FFE48A', '#ffffff', '#D4F5DC'],
    praise: 'גול מושלם! ⚽',
    medals: { ribbon: ['שריקת הפתיחה', '📣'], hoop: ['נעל הקסם', '👟'], clubs: ['בעיטה מדויקת', '🎯'], ball: ['כדור האומץ', '⚽'] },
  },
  space: {
    name: 'חלל וכוכבים', emoji: '🚀', hero: spaceRocket, minis: [spacePlanet, spaceMoon], mid: [spaceRocket, spacePlanet, spaceMoon],
    sparks: ['✨', '⭐', '🌟', '🚀'], confetti: ['#C9B6FF', '#9B8BEA', '#DCE3FF', '#8FD3F7', '#FFD98A', '#FFC46B', '#ffffff', '#FFD6E8'],
    praise: 'שיגור מושלם! 🚀',
    medals: { ribbon: ['שיגור ראשון', '🚀'], hoop: ['טבעת שבתאי', '🪐'], clubs: ['נחיתה מדויקת', '🎯'], ball: ['מסע לירח', '🌙'] },
  },
  ocean: {
    name: 'ים ודולפינים', emoji: '🐬', hero: oceanDolphin, minis: [oceanFish, oceanStar], mid: [oceanDolphin, oceanStar, oceanFish],
    sparks: ['✨', '⭐', '🫧', '🐬'], confetti: ['#8FD3F7', '#4FB3E8', '#BFF0EA', '#7FD8CB', '#FFB3D4', '#FFE48A', '#ffffff', '#CDEEFF'],
    praise: 'קפיצה מושלמת של דולפין! 🐬',
    medals: { ribbon: ['צלילה ראשונה', '🤿'], hoop: ['צדף הקסם', '🐚'], clubs: ['שחייה מושלמת', '💯'], ball: ['אוצר המעמקים', '💎'] },
  },
};

const PKEY = 'lior-math-profiles';
const DEFAULT_DATE = '2026-12-29';
export const stateKey = (id) => (id === 'p1' ? 'lior-math-v1' : 'lior-math-v1-' + id);
let store;
try { store = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch { store = null; }
if (!store || !Array.isArray(store.list)) {
  store = { list: [], cur: null };
  // מעבר מגרסה קודמת: ההתקדמות של ליאור נשמרת ומשויכת לפרופיל שלה
  try {
    const old = JSON.parse(localStorage.getItem('lior-math-v1') || 'null');
    if (old && (old.answered > 0 || old.stars > 0 || Object.keys(old.subs || {}).length)) { store.list.push({ id: 'p1', name: 'ליאור', g: 'f', theme: 'gym', date: DEFAULT_DATE }); store.cur = 'p1'; }
  } catch { /* */ }
  saveStore();
}
function saveStore() { try { localStorage.setItem(PKEY, JSON.stringify(store)); } catch { /* */ } }

export const profiles = () => store.list;
export const cur = () => store.list.find((p) => p.id === store.cur) || null;
export const theme = () => THEMES[cur()?.theme] || THEMES.gym;
export const cleanName = (s) => String(s || '').replace(/[<>{}|&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
export function upsert(p) {
  if (!p.id) { let n = 1; while (store.list.some((x) => x.id === 'p' + n)) n++; p.id = 'p' + n; store.list.push(p); }
  else Object.assign(store.list.find((x) => x.id === p.id), p);
  store.cur = p.id; saveStore(); applyTheme(); return p;
}
export function switchTo(id) { store.cur = id; saveStore(); applyTheme(); }
export function removeProfile(id) {
  store.list = store.list.filter((p) => p.id !== id);
  try { localStorage.removeItem(stateKey(id)); } catch { /* */ }
  if (store.cur === id) store.cur = store.list[0]?.id || null;
  saveStore(); applyTheme();
}
export const DEFAULT_TEST_DATE = DEFAULT_DATE;
// תאריך מבחן — חצות לפי שעון ישראל (UTC+2 בחורף, UTC+3 בקיץ)
export function examTime(p = cur()) {
  if (!p || !p.date) return null;
  const [y, m, d] = p.date.split('-').map(Number); if (!y || !m || !d) return null;
  const guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  const offH = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', hour: 'numeric', hourCycle: 'h23' }).format(new Date(guess)));
  return guess - offH * 36e5;
}

// ===== לשון פנייה ושם: {נקבה|זכר}, {N} = שם, {E} = סמל העיצוב =====
const TOK = /\{([^{}|]*)\|([^{}|]*)\}|\{N\}|\{E\}/g;
export function gx(s, p = cur()) {
  if (typeof s !== 'string' || s.indexOf('{') < 0) return s;
  const male = p?.g === 'm', th = THEMES[p?.theme] || THEMES.gym;
  return s.replace(TOK, (m, f, mm) => (m === '{N}' ? (p?.name || '') : m === '{E}' ? th.emoji : male ? mm : f));
}
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
function fixNode(n) {
  if (n.nodeType === 3) { if (n.nodeValue.indexOf('{') >= 0) { const v = gx(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } return; }
  if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
  for (const a of ATTRS) { const v = n.getAttribute(a); if (v && v.indexOf('{') >= 0) n.setAttribute(a, gx(v)); }
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let x; while ((x = w.nextNode())) {
    if (x.nodeType === 3) { if (x.nodeValue.indexOf('{') >= 0) x.nodeValue = gx(x.nodeValue); }
    else for (const a of ATTRS) { const v = x.getAttribute(a); if (v && v.indexOf('{') >= 0) x.setAttribute(a, gx(v)); }
  }
}
export function startGx() {
  fixNode(document.body);
  new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') fixNode(m.target); else m.addedNodes.forEach(fixNode); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
}
export function setTitle(t) { document.title = gx(t); }
export function applyTheme(id) {
  const t = id || cur()?.theme || 'gym';
  document.documentElement.dataset.theme = t;
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc) mc.content = { gym: '#E4D5FA', soccer: '#D4F5DC', space: '#DCE3FF', ocean: '#CDEEFF' }[t] || '#E4D5FA';
}
applyTheme();
