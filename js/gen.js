// מחוללי תרגילים מבוקרים — כיתה ה׳ — ללא AI, עם מגבלות מתמטיות ברורות
import { fmt, M, F, MX, pie, fbar, mixedPics, numberLine, quad, sideName, twoLines, rectFig, barChart } from './visuals.js';
import { vertSlot, divSteps } from './vertical.js';

// ---------- אקראיות ----------
let RNG = Math.random;
export function setRng(fn) { RNG = fn; }
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const r = (a, b) => a + Math.floor(RNG() * (b - a + 1));
const pick = (arr) => arr[Math.floor(RNG() * arr.length)];
const chance = (p) => RNG() < p;
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RNG() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
const X = '×', D = '÷', MI = '−';

// ---------- שברים ----------
export function frac(p, q) { const g = gcd(p, q) || 1; return { p: p / g, q: q / g }; }
export function fracHTML(p, q, simplify = false) {
  if (simplify) ({ p, q } = frac(p, q));
  if (q === 1) return `${p}`;
  if (p >= q) { const w = Math.floor(p / q), n = p % q; return n === 0 ? `${w}` : MX(w, n, q); }
  return F(p, q);
}
const fracRaw = (p, q) => F(p, q); // תמיד כשבר (גם מדומה)

// ---------- בניית שאלה ----------
let QID = 0;
function Q(o) {
  return Object.assign({ id: `q${Date.now().toString(36)}${(QID++).toString(36)}`, type: 'num', prompt: '', visual: '', inter: null, choices: null, unit: '', hints: [], solution: '', steps: null, guide: '' }, o);
}
// בחירה מרובה: correct + מסיחים ייחודיים
function mcQ(o, correct, distract) {
  const seen = new Set([String(correct)]); const ds = [];
  for (const d of distract) { const k = String(d); if (!seen.has(k) && d !== null && d !== undefined && !(typeof d === 'number' && (d < 0 || !Number.isFinite(d)))) { seen.add(k); ds.push(d); } }
  const choices = shuffle([correct, ...ds.slice(0, o.nChoices || 3)]);
  const fmtc = o.fmtChoice || ((c) => (typeof c === 'number' ? M(fmt(c)) : c));
  return Q({ ...o, type: 'mc', choices: choices.map(fmtc), answer: { kind: 'mc', correct: choices.indexOf(correct) }, answerText: fmtc(correct) });
}
function numQ(o, value) { return Q({ ...o, type: 'num', answer: { kind: 'num', value }, answerText: M(fmt(value)) + (o.unit ? ' ' + o.unit : '') }); }
function fracQ(o, p, q, opts = {}) { return Q({ ...o, type: 'frac', answer: { kind: 'frac', p, q, ...opts }, answerText: M(fracHTML(p, q, true)) + (o.unit ? ' ' + o.unit : '') }); }
const lines = (arr) => `<div class="eqlines" dir="ltr">${arr.map((l) => `<div>${l}</div>`).join('')}</div>`;
const P = (s) => `<p>${s}</p>`;

// ---------- הקשרים לבעיות מילוליות ----------
const NAMES = ['רוני', 'נועה', 'מאיה', 'תמר', 'שירה', 'יעל', 'אגם', 'הילה'];

// =====================================================================
// פרק א׳ – כפל וחילוק
// =====================================================================
function mulWord(a, b) {
  const t = pick([
    () => [`בכל קבוצת התעמלות יש ${a} מתעמלות. בתחרות השתתפו ${b} קבוצות. כמה מתעמלות השתתפו בתחרות?`, 'מתעמלות'],
    () => [`כרטיס כניסה לתחרות התעמלות עולה ${a} שקלים. כמה שקלים יעלו ${b} כרטיסים?`, 'שקלים'],
    () => [`באולם יש ${b} שורות של כיסאות, ובכל שורה ${a} כיסאות. כמה כיסאות יש באולם?`, 'כיסאות'],
    () => [`במחסן יש ${b} ארגזים, ובכל ארגז ${a} כדורי התעמלות. כמה כדורים יש במחסן?`, 'כדורים'],
    () => [`לטיול השנתי יצאו ${b} אוטובוסים, ובכל אוטובוס ${a} נוסעים. כמה נוסעים יצאו לטיול?`, 'נוסעים'],
  ]);
  return t();
}
function mulDistractors(a, b) {
  const res = a * b, out = [];
  const bs = String(b);
  if (bs.length === 1) {
    out.push(Number(String(a).split('').map((d) => (Number(d) * b) % 10).join(''))); // שכחה של העברה
  } else {
    out.push(a * Number(bs[1]) + a * Number(bs[0])); // שכחת האפס
  }
  out.push(res + 10, res - 10, res + 100, res - 100);
  return shuffle(out.filter((x) => x > 0 && x !== res));
}
function mulVertical(L) {
  let a, b;
  if (L === 1) { if (chance(0.5)) { a = r(11, 49); b = r(2, 6); } else { a = r(1, 3) * 100 + r(0, 3) * 10 + r(1, 3); b = r(2, 3); } }
  else if (L === 2) { if (chance(0.55)) { a = r(101, 499); b = r(3, 9); } else { a = r(12, 49); b = r(11, 29); if (b % 10 === 0) b++; } }
  else { const k = r(1, 3); if (k === 1) { a = r(101, 399); b = r(12, 35); if (b % 10 === 0) b++; } else if (k === 2) { a = r(1001, 2999); b = r(2, 6); } else { a = r(112, 489); b = r(4, 9); } }
  const res = a * b, word = L >= 2 && chance(0.25), two = b >= 10;
  const vert = { op: 'mul', a, b };
  const hints = two
    ? ['במחברת: קודם {כופלות|כופלים} את כל המספר העליון בספרת האחדות של המספר התחתון.', 'בשורה השנייה {כופלות|כופלים} בספרת העשרות — ולכן {כותבות|כותבים} קודם 0 במקום האחדות.', 'בסוף {מחברות|מחברים} את שתי השורות במאונך.']
    : ['במחברת: {מתחילות|מתחילים} מימין, מספרת האחדות.', 'אם יוצא מספר דו-ספרתי — {כותבות|כותבים} את האחדות, ואת העשרות {מעבירות|מעבירים}: {כותבות|כותבים} אותן קטן מעל הספרה הבאה.', 'אל {תשכחי|תשכח} להוסיף את מה שהעברת!'];
  const solution = `<p>כך {פותרות|פותרים} במאונך, שלב אחר שלב:</p>${vertSlot(vert)}<p class="ans-line">התשובה: ${M(fmt(res))}</p>`;
  let prompt = `{פתרי|פתור} במאונך: ${M(`${a} ${X} ${b} = ?`)}`, unit = '';
  if (word) { const [txt, u] = mulWord(a, b); prompt = txt; unit = u; }
  if (!word && L >= 2 && chance(0.3)) return mcQ({ sub: 'mul_vertical', level: L, prompt: `מה התוצאה של ${M(`${a} ${X} ${b}`)}?`, hints, solution, vert }, res, mulDistractors(a, b));
  return numQ({ sub: 'mul_vertical', level: L, prompt, hints, solution, unit, vert }, res);
}

function mulDist(L) {
  let a, b; const kind = L === 1 ? pick(['calc', 'calc', 'fill', 'part']) : L === 2 ? pick(['calc3', 'calc3', 'split', 'fill']) : pick(['mc', 'split', 'calc3', 'split']);
  if (kind === 'calc' || kind === 'fill' || kind === 'part' || kind === 'mc') {
    a = r(12, 49); if (a % 10 === 0) a++; b = r(3, 9);
    const T = a - (a % 10), U = a % 10, res = a * b;
    const sol = lines([`${a} ${X} ${b}`, `= (${T} ${X} ${b}) + (${U} ${X} ${b})`, `= ${T * b} + ${U * b}`, `= ${res}`]);
    const solution = `<p>{מפרקות|מפרקים} את ${a} לעשרות ויחידות: ${M(`${a} = ${T} + ${U}`)}, {וכופלות|וכופלים} כל חלק ב-${b}:</p>${sol}`;
    const hints = [`{פרקי|פרק} את ${a} ל-${T} ול-${U}.`, `{חשבי|חשוב} ${M(`${T} ${X} ${b}`)} ו-${M(`${U} ${X} ${b}`)}.`, '{חברי|חבר} את שתי התוצאות.'];
        if (kind === 'calc') { const vert = { op: 'dist', a, b, s: 'a' }; return numQ({ sub: 'mul_dist', level: L, prompt: `{פתרי|פתור} בעזרת חוק הפילוג (פירוק המספר): ${M(`${a} ${X} ${b} = ?`)}`, hints, solution: `<p>{מפרקות|מפרקים}, {כופלות|כופלים} כל חלק, {ומחברות|ומחברים}:</p>${vertSlot(vert)}`, vert }, res); }
    if (kind === 'fill') return numQ({ sub: 'mul_dist', level: L, prompt: `איזה מספר חסר במקום סימן השאלה?${lines([`${a} ${X} ${b} = (${T} ${X} ${b}) + (<span class="qbox">?</span> ${X} ${b})`])}`, hints: [`${a} מתפרק ל-${T} ועוד מספר נוסף.`, `${M(`${T} + ? = ${a}`)}`], solution }, U);
    if (kind === 'part') return numQ({ sub: 'mul_dist', level: L, prompt: `{השלימי|השלם} את המספר החסר:${lines([`${a} ${X} ${b} = (${T} ${X} ${b}) + (${U} ${X} ${b})`, `= ${T * b} + <span class="qbox">?</span>`])}`, hints: [`המספר החסר הוא התוצאה של ${M(`${U} ${X} ${b}`)}.`], solution }, U * b);
    // mc — איזה ביטוי שווה
    const correct = M(`(${T} ${X} ${b}) + (${U} ${X} ${b})`);
    const ds = [M(`(${T} ${X} ${b}) + ${U}`), M(`(${T} ${X} ${U}) + (${b} ${X} ${U})`), M(`(${T} + ${b}) ${X} (${U} + ${b})`)];
    return mcQ({ sub: 'mul_dist', level: L, prompt: `איזה ביטוי שווה ל-${M(`${a} ${X} ${b}`)}?`, hints: [`{פרקי|פרק} את ${a} ל-${T} ול-${U}. צריך לכפול <b>כל</b> חלק ב-${b}.`], solution, fmtChoice: (c) => c }, correct, ds);
  }
  if (kind === 'calc3') {
    a = r(1, 4) * 100 + r(1, 9) * 10 + r(1, 9); b = r(2, 6);
    const H = Math.floor(a / 100) * 100, T = Math.floor((a % 100) / 10) * 10, U = a % 10, res = a * b;
    const solution = `<p>{מפרקות|מפרקים} את ${a} למאות, עשרות ויחידות:</p>${lines([`${a} ${X} ${b}`, `= (${H} ${X} ${b}) + (${T} ${X} ${b}) + (${U} ${X} ${b})`, `= ${H * b} + ${T * b} + ${U * b}`, `= ${fmt(res)}`])}`;
        const vert = { op: 'dist', a, b, s: 'a' };
    return numQ({ sub: 'mul_dist', level: L, prompt: `{פרקי|פרק} את המספר {ופתרי|ופתור}: ${M(`${a} ${X} ${b} = ?`)}`, hints: [`${M(`${a} = ${H} + ${T} + ${U}`)}`, `{כפלי|כפול} כל חלק ב-${b} {וחברי|וחבר}.`], solution: `<p>{מפרקות|מפרקים} למאות, עשרות ואחדות:</p>${vertSlot(vert)}`, vert }, res);
  }
  // split — פירוק הכופל הדו-ספרתי
  a = L === 3 ? r(101, 199) : r(13, 49); b = r(12, 29); if (b % 10 === 0) b++;
  const T = b - (b % 10), U = b % 10, res = a * b;
  const solution = `<p>{מפרקות|מפרקים} את ${b} ל-${T} ול-${U}:</p>${lines([`${a} ${X} ${b}`, `= (${a} ${X} ${T}) + (${a} ${X} ${U})`, `= ${fmt(a * T)} + ${a * U}`, `= ${fmt(res)}`])}`;
  const vert = { op: 'dist', a, b, s: 'b' };
  return numQ({ sub: 'mul_dist', level: L, prompt: `{פתרי|פתור} בעזרת פירוק ${b} ל-${T} ול-${U}: ${M(`${a} ${X} ${b} = ?`)}`, hints: [`${M(`${a} ${X} ${T}`)}: {כופלות|כופלים} ב-${T / 10} {ומוסיפות|ומוסיפים} 0.`, `ואז ${M(`${a} ${X} ${U}`)}, {ומחברות|ומחברים}.`], solution: `<p>{מפרקות|מפרקים} את ${b} ל-${T} ול-${U}:</p>${vertSlot(vert)}`, vert }, res);
}

function divNumbers(L, short) {
  let d, q, tries = 0;
  for (;;) {
    tries++;
    if (L === 1) { d = r(2, 5); q = r(11, 49); if (String(q).includes('0')) continue; }
    else if (L === 2) {
      if (!short && chance(0.3)) { d = pick([11, 12, 13, 14, 15]); q = r(12, 66); }
      else { d = r(3, 9); q = r(34, 249); }
    } else {
      if (!short && chance(0.35)) { d = pick([12, 13, 14, 15, 16, 20, 25]); q = r(12, 79); }
      else { d = r(2, 9); q = r(101, 1249); }
    }
    const N = q * d;
    const maxN = L === 3 ? 9999 : 999;
    if (N > maxN || N < 20) continue;
    if (L === 2 && N < 100) continue;
    return { d, q, N };
  }
}
function divWord(N, d, q) {
  return pick([
    () => [`${N} מתעמלות התחלקו שווה בשווה ל-${d} קבוצות. כמה מתעמלות בכל קבוצה?`, 'מתעמלות'],
    () => [`בחנות יש ${N} כדורי התעמלות. מסדרים אותם בקופסאות, ${d} כדורים בכל קופסה. כמה קופסאות צריך?`, 'קופסאות'],
    () => [`${d} חברות קנו יחד מתנה למאמנת ב-${N} שקלים, וחילקו את המחיר שווה בשווה. כמה שילמה כל אחת?`, 'שקלים'],
    () => [`לטיול יצאו ${N} תלמידים, ב-${d} אוטובוסים עם מספר שווה של תלמידים. כמה תלמידים בכל אוטובוס?`, 'תלמידים'],
  ])();
}
function divGen(L, short) {
  const sub = short ? 'div_short' : 'div_long';
  const { d, q, N } = divNumbers(L, short);
  const { steps: st } = divSteps(N, d);
  const vert = { op: short ? 'sdiv' : 'ldiv', a: N, b: d };
  const solution = `<p>${short ? 'בחילוק קצר (צרפתי) {כותבות|כותבים} את ספרות התוצאה למעלה, ואת השארית {כותבות|כותבים} קטן ליד הספרה הבאה:' : 'בחילוק ארוך: {מחלקות|מחלקים}, {כופלות|כופלים}, {מחסרות|מחסרים} {ומורידות|ומורידים} את הספרה הבאה (חץ) — שוב ושוב.'}</p>${vertSlot(vert)}<p>בדיקה בכפל: ${M(`${q} ${X} ${d} = ${fmt(N)}`)} ✔</p>`;
  const hints = [`{התחילי|התחל} משמאל: כמה פעמים ${d} נכנס ב-${st[0].cur}?`, `אפשר להיעזר בלוח הכפל: {חפשי|חפש} בשורה של ${d > 10 ? 'המספר' : d} את המספר הקרוב ביותר שאינו גדול יותר.`, short ? 'אם נשאר משהו — {כתבי|כתוב} אותו קטן ליד הספרה הבאה, {וחלקי|וחלק} את המספר החדש.' : 'אחרי כל חיסור — {מורידות|מורידים} את הספרה הבאה למטה.', `בסוף {בדקי|בדוק} בכפל: התוצאה ${X} ${d} {צריכה|צריך} לצאת ${fmt(N)}.`];
  let prompt = `{פתרי|פתור} ${short ? 'בחילוק קצר' : 'בחילוק ארוך'}: ${M(`${N} ${D} ${d} = ?`)}`, unit = '';
  if (L >= 2 && chance(0.25)) { const [t, u] = divWord(N, d, q); prompt = t; unit = u; }
  if (L >= 2 && !unit && chance(0.25)) {
    const noZero = Number(String(q).replace(/0/g, ''));
    return mcQ({ sub, level: L, prompt: `מה התוצאה של ${M(`${N} ${D} ${d}`)}?`, hints, solution, vert }, q, [noZero, q + 10, q - 10, q + 1, q * 10].filter((x) => x > 0 && x !== q));
  }
  return numQ({ sub, level: L, prompt, hints, solution, unit, vert }, q);
}

// =====================================================================
// פרק ב׳ – ארבע פעולות חשבון
// =====================================================================
function addSub(L) {
  let a, b, op = chance(0.5) ? '+' : '-', word = false;
  if (L === 1) { if (op === '+') { a = r(1000, 6999); b = r(1000, 9999 - a); } else { a = r(3000, 9999); b = r(1000, a - 500); } }
  else if (L === 2) { if (op === '+') { a = r(100000, 649999); b = r(100000, 999999 - a); } else { a = r(300000, 999999); b = r(100000, a - 10000); } }
  else {
    const k = r(1, 3);
    if (k === 1) { op = '-'; a = pick([200000, 300000, 500000, 700000, 800000, 1000000, 600000]); b = r(100001, a - 50001); }
    else { if (op === '+') { a = r(10000, 699999); b = r(10000, 999999 - a); } else { a = r(100000, 999999); b = r(10000, a - 1000); } word = true; }
  }
  const res = op === '+' ? a + b : a - b;
  if (res > 1000000 || res < 0) return addSub(L);
  let prompt = `{פתרי|פתור}: ${M(`${fmt(a)} ${op === '+' ? '+' : MI} ${fmt(b)} = ?`)}`, unit = '';
  if (word) {
    const n = pick(NAMES);
    const t = op === '+'
      ? pick([[`בתחרות ההתעמלות הארצית צפו ${fmt(a)} צופים ביום הראשון ו-${fmt(b)} צופים ביום השני. כמה צופים צפו בסך הכול?`, 'צופים'], [`ספריית העיר קיבלה ${fmt(a)} ספרים בשנה שעברה ו-${fmt(b)} ספרים השנה. כמה ספרים קיבלה בסך הכול?`, 'ספרים']])
      : pick([[`בעיר גרים ${fmt(a)} תושבים. ${fmt(b)} מהם ילדים. כמה תושבים אינם ילדים?`, 'תושבים'], [`בקופת הספורט היו ${fmt(a)} שקלים. קנו ציוד התעמלות ב-${fmt(b)} שקלים. כמה שקלים נשארו?`, 'שקלים'], [`${n} ספרה שבשנה יש ${fmt(a)} דקות אימון אפשריות. כבר עברו ${fmt(b)} דקות. כמה דקות נשארו?`, 'דקות']]);
    [prompt, unit] = t;
  }
  const vert = { op: op === '+' ? 'add' : 'sub', a, b };
  const solution = `<p>{כותבות|כותבים} במאונך — אחדות מתחת לאחדות, עשרות מתחת לעשרות — {ופותרות|ופותרים} מימין לשמאל:</p>${vertSlot(vert)}<p>בדיקה: ${op === '+' ? M(`${fmt(res)} ${MI} ${fmt(b)} = ${fmt(a)}`) : M(`${fmt(res)} + ${fmt(b)} = ${fmt(a)}`)} ✔</p>`;
  const hints = ['{כתבי|כתוב} את המספרים במאונך, כך שהאחדות יהיו מתחת לאחדות.', op === '+' ? '{התחילי|התחל} מהאחדות. אם יצא 10 או יותר — {העבירי|העבר} 1 לעמודה הבאה ({כתבי|כתוב} אותו קטן למעלה).' : '{התחילי|התחל} מהאחדות. אם הספרה למעלה קטנה מדי — {פרטי|פרוט} מהעמודה שמשמאל: {מחקי|מחק} את הספרה {וכתבי|וכתוב} מעליה את הספרה החדשה.', op === '+' ? 'בדיקה: תוצאה פחות אחד המספרים {צריכה|צריך} לתת את המספר השני.' : 'בדיקה: התוצאה ועוד המספר שחיסרת צריכים לתת את המספר הראשון.'];
  return numQ({ sub: 'addsub', level: L, prompt, unit, hints, solution, vert }, res);
}

// ---- סדר פעולות: ביטוי = מערך; סוגריים = מערך מקונן ----
const isOp = (t) => t === '+' || t === '-' || t === '*' || t === '/';
function apply(a, op, b) { if (op === '+') return a + b; if (op === '-') return a - b; if (op === '*') return a * b; if (b === 0 || a % b !== 0) return NaN; return a / b; }
// צעד אחד של חישוב. מחזיר {tokens, a, op, b, val} או null
export function reduceStep(t) {
  for (let i = 0; i < t.length; i++) {
    if (Array.isArray(t[i])) {
      const inner = t[i];
      if (inner.length === 1) { const c = t.slice(); c[i] = inner[0]; return reduceStep(c); }
      const s = reduceStep(inner);
      const c = t.slice(); c[i] = s.tokens.length === 1 ? s.tokens[0] : s.tokens;
      return { ...s, tokens: c };
    }
  }
  let idx = t.findIndex((x) => x === '*' || x === '/');
  if (idx < 0) idx = t.findIndex((x) => x === '+' || x === '-');
  if (idx < 0) return null;
  const a = t[idx - 1], op = t[idx], b = t[idx + 1], val = apply(a, op, b);
  const c = t.slice(); c.splice(idx - 1, 3, val);
  return { tokens: c, a, op, b, val };
}
export function evalSteps(t) {
  const out = []; let cur = t;
  while (!(cur.length === 1 && !Array.isArray(cur[0]))) {
    const s = reduceStep(cur); if (!s) break;
    if (!Number.isInteger(s.val) || s.val < 0) return null;
    out.push(s); cur = s.tokens;
  }
  return out;
}
const opSym = { '+': '+', '-': MI, '*': X, '/': D };
export function exprStr(t) { return t.map((x) => (Array.isArray(x) ? `(${exprStr(x)})` : isOp(x) ? ` ${opSym[x]} ` : fmt(x))).join(''); }
function exprVal(t) { const s = evalSteps(t); if (!s) return null; return s.length ? s[s.length - 1].tokens[0] : t[0]; }
const ORDER_T = {
  1: [
    () => [r(5, 60), '+', r(2, 9), '*', r(2, 9)],
    () => { const b = r(2, 9), c = r(2, 9); return [b * c + r(1, 40), '-', b, '*', c]; },
    () => { const c = r(2, 9); return [r(5, 60), '+', c * r(2, 10), '/', c]; },
    () => { const c = r(2, 9), k = r(2, 10); return [k + r(1, 60), '-', c * k, '/', c]; },
    () => [r(2, 9), '*', r(2, 9), '+', r(3, 50)],
    () => { const c = r(2, 9); return [c * r(2, 10), '/', c, '+', r(3, 50)]; },
  ],
  2: [
    () => [r(2, 9), '*', r(2, 9), '+', r(2, 9), '*', r(2, 9)],
    () => [r(3, 9), '*', r(3, 9), '-', r(2, 5), '*', r(2, 5)],
    () => [r(10, 80), '+', r(2, 9), '*', r(2, 9), '-', r(1, 20)],
    () => { const c = r(2, 9); return [c * r(2, 10), '/', c, '+', r(2, 9), '*', r(2, 9)]; },
    () => { const c = r(2, 9); return [r(40, 100), '-', c * r(2, 9), '/', c, '+', r(1, 20)]; },
    () => [r(2, 9), '*', r(2, 9), '/', pick([2, 3, 4, 6])],
    () => [r(30, 90), '-', r(5, 25), '+', r(5, 30)],
  ],
  3: [
    () => { const e = r(2, 6); return [r(20, 80), '+', r(2, 9), '*', r(2, 9), '-', e * r(2, 9), '/', e]; },
    () => [r(40, 100), '-', r(10, 30), '+', r(5, 20)],
    () => { const b = pick([2, 3, 4, 5, 6]); return [b * r(2, 10), '/', b, '*', r(2, 9)]; },
    () => { const e = r(2, 5); return [r(3, 9), '*', r(3, 9), '-', r(2, 20), '+', e * r(2, 9), '/', e]; },
    () => [r(2, 9), '*', r(10, 30), '-', r(2, 9), '*', r(2, 9)],
    () => { const c = r(2, 8); return [r(50, 200), '-', r(2, 9), '*', r(2, 9), '+', c * r(2, 12), '/', c]; },
  ],
};
const PAREN_T = {
  1: [
    () => [[r(2, 20), '+', r(2, 20)], '*', r(2, 6)],
    () => { const a = r(10, 30); return [[a, '-', r(1, a - 2)], '*', r(2, 5)]; },
    () => { const c = r(2, 9), s = c * r(2, 10), a = r(1, s - 1); return [[a, '+', s - a], '/', c]; },
    () => [r(2, 9), '*', [r(2, 15), '+', r(2, 15)]],
  ],
  2: [
    () => [r(2, 9), '*', [r(2, 20), '+', r(2, 20)]],
    () => { const b = r(5, 30), c = r(5, 30); return [b + c + r(1, 60), '-', [b, '+', c]]; },
    () => { const c = r(2, 9), s = c * r(2, 12), a = r(1, s - 1); return [[a, '+', s - a], '/', c, '+', r(2, 30)]; },
    () => { const b = r(10, 30); return [r(5, 40), '+', [b, '-', r(1, b - 2)], '*', r(2, 6)]; },
    () => { const c = r(2, 9), s = c * r(2, 10), b = r(1, 30); return [[s + b, '-', b], '/', c]; },
  ],
  3: [
    () => { const c = r(8, 20); return [[r(2, 12), '+', r(2, 12)], '*', [c, '-', r(2, c - 2)]]; },
    () => { const k = r(2, 6), b = r(k + 1, k + 20); return [k * r(2, 12), '/', [b, '-', b - k]]; },
    () => { const d = r(2, 6); let prod; const a = r(2, 9), b = r(3, 9); prod = a * b; const c = prod % d; return [[a, '*', b, '-', c], '/', d]; },
    () => [r(50, 120), '-', [r(2, 9), '+', r(2, 9)], '*', r(2, 5)],
    () => [[r(20, 60), '-', r(2, 19)], '+', r(2, 9), '*', [r(1, 5), '+', r(1, 5)]],
  ],
};
function stepsToSolution(t, st) {
  const ls = [exprStr(t)];
  for (const s of st) ls.push('= ' + exprStr(s.tokens));
  const expl = st.map((s, i) => `<li>${M(`${fmt(s.a)} ${opSym[s.op]} ${fmt(s.b)} = ${fmt(s.val)}`)}${i === 0 ? ' — {מתחילות|מתחילים} כאן' : ''}</li>`).join('');
  return `${lines(ls)}<ol>${expl}</ol>`;
}
function exprWord(L) {
  // בעיה מילולית עם שילוב פעולות
  const n = pick(NAMES);
  return pick([
    () => { const a = r(3, 6), p = r(12, 25), c = r(20, 45); return { t: [a, '*', p, '+', c], text: `${n} קנתה ${a} סרטי התעמלות ב-${p} שקלים כל אחד, ועוד חישוק ב-${c} שקלים. כמה שקלים שילמה בסך הכול?`, unit: 'שקלים' }; },
    () => { const g = r(3, 6), k = r(4, 9), x = r(2, 8); return { t: [g, '*', k, '-', x], text: `בחוג יש ${g} קבוצות של ${k} מתעמלות. ${x} מתעמלות לא הגיעו לאימון. כמה מתעמלות הגיעו?`, unit: 'מתעמלות' }; },
    () => { const d = r(3, 6), s = d * r(5, 12), e = r(5, 20); return { t: [s, '/', d, '+', e], text: `${s} מדבקות חולקו שווה בשווה בין ${d} חברות. אחר כך ${n} קיבלה עוד ${e} מדבקות. כמה מדבקות יש לה עכשיו?`, unit: 'מדבקות' }; },
    () => { const a = r(10, 25), b = r(10, 25), d = pick([2, 4, 5]); const tot = a + b; if (tot % d) return null; return { t: [[a, '+', b], '/', d], text: `בכיתה ה׳1 יש ${a} תלמידים ובכיתה ה׳2 יש ${b} תלמידים. לטיול חילקו את כולם ל-${d} קבוצות שוות. כמה תלמידים בכל קבוצה?`, unit: 'תלמידים' }; },
    () => { const p = r(15, 40), q = r(2, 5), m = 200; if (p * q > m) return null; return { t: [m, '-', p, '*', q], text: `ל${n} היו ${m} שקלים. היא קנתה ${q} חולצות התעמלות, כל אחת ב-${p} שקלים. כמה שקלים נשארו לה?`, unit: 'שקלים' }; },
  ])();
}
function orderGen(L, paren) {
  const sub = paren ? 'paren' : 'order';
  // בעיות מילוליות
  if (L >= 2 && chance(0.2)) {
    let w = null; while (!w || (paren !== w.t.some(Array.isArray))) { w = exprWord(L); if (w && !paren && w.t.some(Array.isArray)) w = null; else if (w && paren && !w.t.some(Array.isArray)) w = null; if (w && !evalSteps(w.t)) w = null; }
    const st = evalSteps(w.t); const v = exprVal(w.t);
    return numQ({ sub, level: L, vert: { op: 'order', t: w.t }, prompt: w.text, unit: w.unit, hints: [`התרגיל המתאים: ${M(exprStr(w.t))}`, '{זכרי|זכור} את סדר הפעולות: סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור.'], solution: `<p>{כותבות|כותבים} תרגיל: ${M(exprStr(w.t))}</p>${stepsToSolution(w.t, st)}<p>התשובה: ${fmt(v)} ${w.unit}</p>` }, v);
  }
  // שאלת "באיזו פעולה מתחילים"
  if (chance(L === 1 ? 0.2 : 0.12)) {
    let t, st;
    do { t = pick((paren ? PAREN_T : ORDER_T)[L])(); st = evalSteps(t); } while (!st || st.length < 2);
    const first = st[0];
    const correct = M(`${fmt(first.a)} ${opSym[first.op]} ${fmt(first.b)}`);
    const ds = [];
    for (const s of st.slice(1)) ds.push(M(`${fmt(s.a)} ${opSym[s.op]} ${fmt(s.b)}`));
    // מסיחים: פעולות "שכנות" בביטוי המקורי
    const flat = t.flat(3);
    for (let i = 1; i < flat.length - 1; i++) if (isOp(flat[i])) ds.push(M(`${fmt(flat[i - 1])} ${opSym[flat[i]]} ${fmt(flat[i + 1])}`));
    return mcQ({ sub, level: L, vert: { op: 'order', t, first: 1 }, prompt: `בתרגיל ${M(exprStr(t))} — איזה חישוב עושים <b>ראשון</b>?`, fmtChoice: (c) => c, hints: ['קודם מה שבתוך הסוגריים.', 'אחר כך כפל וחילוק — משמאל לימין.', 'בסוף חיבור וחיסור — משמאל לימין.'], solution: `<p>לפי סדר הפעולות {מתחילות|מתחילים} ב-${correct}.</p>${stepsToSolution(t, st)}` }, correct, ds);
  }
  // הצבת סוגריים (רמה 3)
  if (paren && L === 3 && chance(0.2)) {
    let a, b, c, v1, v2;
    do { a = r(2, 9); b = r(2, 9); c = r(2, 9); v1 = (a + b) * c; v2 = a + b * c; } while (v1 === v2);
    const correct = M(`(${a} + ${b}) ${X} ${c}`);
    return mcQ({ sub, level: L, prompt: `באיזה תרגיל התוצאה היא ${M(fmt(v1))}?`, fmtChoice: (x) => x, hints: ['{חשבי|חשוב} כל אפשרות לפי סדר הפעולות.', '{שימי|שים} לב: סוגריים משנים את הסדר!'], solution: lines([`(${a} + ${b}) ${X} ${c} = ${a + b} ${X} ${c} = ${v1}`, `${a} + ${b} ${X} ${c} = ${a} + ${b * c} = ${v2}`]) }, correct, [M(`${a} + ${b} ${X} ${c}`), M(`${a} + (${b} ${X} ${c})`), M(`${a} ${X} ${b} + ${c}`)].filter((x) => x !== correct));
  }
  let t, st, v;
  for (let i = 0; i < 400; i++) { t = pick((paren ? PAREN_T : ORDER_T)[L])(); st = evalSteps(t); if (!st || st.length === 0) continue; v = exprVal(t); if (v !== null && v <= 1000 && t.flat(3).every((x) => isOp(x) || (Number.isInteger(x) && x > 0))) break; }
  const steps = st.map((s) => ({ label: `${M(`${fmt(s.a)} ${opSym[s.op]} ${fmt(s.b)}`)} = ?`, value: s.val }));
  const solution = `<p>סדר הפעולות: <b>סוגריים ← כפל וחילוק (משמאל לימין) ← חיבור וחיסור (משמאל לימין)</b>.</p>${stepsToSolution(t, st)}<p>התשובה: ${M(fmt(v))}</p>`;
  const hints = [paren ? '{התחילי|התחל} במה שבתוך הסוגריים.' : '{חפשי|חפש} קודם כפל או חילוק.', `החישוב הראשון: ${M(`${fmt(st[0].a)} ${opSym[st[0].op]} ${fmt(st[0].b)}`)}.`, 'חיבור וחיסור עושים בסוף, משמאל לימין.'];
  return numQ({ sub, level: L, vert: { op: 'order', t }, prompt: `{פתרי|פתור} לפי סדר הפעולות: ${M(exprStr(t) + ' = ?')}`, hints, solution }, v);
}

// =====================================================================
// פרק ג׳ – שברים
// =====================================================================
function fracIdentify(L) {
  const kinds = L === 1 ? ['what', 'what', 'shade', 'mcf'] : L === 2 ? ['what', 'shade', 'not', 'pics', 'mcf'] : ['equiv', 'equiv', 'howmany', 'not', 'pics', 'shade'];
  const k = pick(kinds);
  const nPool = L === 1 ? [2, 3, 4, 5, 6, 8] : L === 2 ? [3, 4, 5, 6, 8, 10] : [4, 6, 8, 10, 12];
  const n = pick(nPool), s = r(1, n - 1), shape = pick(['pie', 'bar']);
  const draw = (cnt, opt) => (shape === 'pie' ? pie(n, [...Array(cnt).keys()], opt) : fbar(n, [...Array(cnt).keys()], opt));
  const scatter = (cnt) => shuffle([...Array(n).keys()]).slice(0, cnt);
  const H = ['{ספרי|ספור} לכמה חלקים <b>שווים</b> מחולקת הצורה — זה המכנה (המספר למטה).', '{ספרי|ספור} כמה חלקים צבועים — זה המונה (המספר למעלה).'];
  if (k === 'what' || k === 'not') {
    const parts = L >= 2 ? scatter(s) : [...Array(s).keys()];
    const vis = shape === 'pie' ? pie(n, parts) : fbar(n, parts);
    const val = k === 'what' ? s : n - s;
    return fracQ({ sub: 'frac_identify', level: L, vert: { op: 'fid', mode: k, n, s, shape, parts }, prompt: k === 'what' ? 'איזה חלק מהצורה צבוע?' : 'איזה חלק מהצורה <b>אינו</b> צבוע?', visual: vis, hints: k === 'what' ? H : ['{ספרי|ספור} לכמה חלקים שווים מחולקת הצורה.', '{ספרי|ספור} כמה חלקים <b>לבנים</b>.'], solution: `<p>הצורה מחולקת ל-${n} חלקים שווים, ${k === 'what' ? `${s} מהם צבועים` : `${n - s} מהם לבנים`}.</p><p>לכן התשובה: ${M(F(val, n))}${gcd(val, n) > 1 ? ` (אפשר גם לצמצם: ${M(fracHTML(val, n, true))})` : ''}</p>` }, val, n);
  }
  if (k === 'shade') {
    return Q({ sub: 'frac_identify', level: L, type: 'shade', prompt: `{לחצי|לחץ} על החלקים כדי לצבוע ${M(F(s, n))} מה${shape === 'pie' ? 'עיגול' : 'מלבן'}.`, inter: { shape, parts: n }, answer: { kind: 'shade', count: s }, answerText: `${s} חלקים מתוך ${n}`, hints: [`המכנה ${n} אומר שהצורה מחולקת ל-${n} חלקים שווים.`, `המונה ${s} אומר כמה חלקים לצבוע.`], solution: `<p>צריך לצבוע ${s} חלקים מתוך ${n}:</p>${draw(s)}` });
  }
  if (k === 'mcf') {
    const vis = draw(s);
    return mcQ({ sub: 'frac_identify', level: L, vert: { op: 'fid', mode: 'mcf', n, s, shape }, prompt: 'איזה שבר מתאים לציור?', visual: vis, fmtChoice: (c) => M(c), hints: H, solution: `<p>${s} חלקים צבועים מתוך ${n} חלקים שווים: ${M(F(s, n))}</p>` }, F(s, n), [F(n - s, n), F(n, s), F(s, n + 1), F(s + 1, n)].filter((x) => x !== F(s, n)));
  }
  if (k === 'pics') {
    const opts = shuffle([s, n - s, Math.max(1, s - 1), Math.min(n - 1, s + 1)].filter((v, i, a) => a.indexOf(v) === i));
    const choices = opts.map((c) => (shape === 'pie' ? pie(n, [...Array(c).keys()], { size: 90 }) : fbar(n, [...Array(c).keys()], { width: 150, height: 34 })));
    return Q({ sub: 'frac_identify', level: L, type: 'mc', prompt: `באיזה ציור צבוע ${M(F(s, n))}?`, choices, answer: { kind: 'mc', correct: opts.indexOf(s) }, answerText: choices[opts.indexOf(s)], picChoices: true, hints: H, solution: `<p>צריך ציור עם ${n} חלקים שווים, ש-${s} מהם צבועים.</p>${draw(s)}` });
  }
  // equiv / howmany — הרחבת שברים
  const base = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]);
  const mults = [2, 3, 4].filter((m) => base[1] * m <= 12);
  const m = pick(mults), N = base[1] * m, need = base[0] * m;
  if (k === 'equiv') {
    return Q({ sub: 'frac_identify', level: L, type: 'shade', prompt: `ה${shape === 'pie' ? 'עיגול' : 'מלבן'} מחולק ל-${N} חלקים. {צבעי|צבע} ${M(F(base[0], base[1]))} ממנו.`, inter: { shape, parts: N }, answer: { kind: 'shade', count: need }, answerText: `${need} חלקים מתוך ${N}`, hints: [`${M(F(base[0], base[1]))} שווה ל-? חלקים מתוך ${N}.`, `{הרחיבי|הרחב}: {כפלי|כפול} את המונה ואת המכנה ב-${m}.`], solution: `<p>{מרחיבות|מרחיבים} את השבר פי ${m}: ${M(`${F(base[0], base[1])} = ${F(need, N)}`)}. לכן {צובעות|צובעים} ${need} חלקים.</p>${shape === 'pie' ? pie(N, [...Array(need).keys()]) : fbar(N, [...Array(need).keys()])}` });
  }
  return numQ({ sub: 'frac_identify', level: L, vert: { op: 'fid', mode: 'howmany', b: base, N, m, shape: 'pie' }, prompt: `עיגול מחולק ל-${N} חלקים שווים. כמה חלקים צריך לצבוע כדי שיהיה צבוע ${M(F(base[0], base[1]))} מהעיגול?`, unit: 'חלקים', hints: [`{הרחיבי|הרחב} את ${M(F(base[0], base[1]))} כך שהמכנה יהיה ${N}.`, `${M(`${base[1]} ${X} ${m} = ${N}`)}, אז גם המונה כפול ${m}.`], solution: `<p>${M(`${F(base[0], base[1])} = ${F(need, N)}`)} — כפלנו מונה ומכנה ב-${m}.</p>${pie(N, [...Array(need).keys()])}` }, need);
}

function fracNumberLine(L) {
  let max = 1, div, tick, label;
  if (L === 1) { div = pick([2, 3, 4, 5]); tick = r(1, div - 1); }
  else if (L === 2) { div = pick([3, 4, 5, 6, 8, 10]); tick = r(1, div - 1); }
  else { max = pick([2, 3]); div = pick([2, 3, 4, 5]); do { tick = r(1, max * div - 1); } while (tick % div === 0); }
  const w = Math.floor(tick / div), n = tick % div;
  label = w ? MX(w, n, div) : F(n, div);
  const mode = pick(['mark', 'read', 'mark']);
  // שבר שקול בישר (רמה 2): "סמני 1/2" על ישר המחולק לשמיניות
  if (L === 2 && chance(0.3)) {
    const [p, q] = pick([[1, 2, 8], [1, 2, 6], [1, 2, 4], [1, 2, 10], [1, 3, 6], [2, 3, 6], [1, 4, 8], [3, 4, 8], [1, 5, 10]].map((x) => x)).slice(0, 2);
    const d2 = pick([q * 2, q * 3].filter((x) => x <= 10)) || q * 2; const t2 = (p * d2) / q;
    return Q({ sub: 'frac_numberline', level: L, type: 'nl', prompt: `הישר מחולק ל-${d2} חלקים בין 0 ל-1. {לחצי|לחץ} על המקום של ${M(F(p, q))}.`, inter: { max: 1, div: d2 }, answer: { kind: 'nl', tick: t2 }, answerText: `השנתה ה-${t2} (${M(F(t2, d2))})`, hints: [`${M(F(p, q))} = ? חלקים מתוך ${d2}`, `{הרחיבי|הרחב}: ${M(`${F(p, q)} = ${F(t2, d2)}`)}`], solution: `<p>${M(`${F(p, q)} = ${F(t2, d2)}`)}, לכן {סופרות|סופרים} ${t2} קפיצות מ-0.</p>${numberLine({ max: 1, div: d2, mark: t2 })}` });
  }
  const hints = [`בין 0 ל-1 יש ${div} קפיצות שוות — כל קפיצה היא ${M(F(1, div))}.`, max > 1 ? `קודם {מגיעות|מגיעים} לשלם (${w}), ואז {סופרות|סופרים} עוד ${n} קפיצות.` : `{ספרי|ספור} ${n} קפיצות מ-0.`];
  const sol = `<p>כל קפיצה היא ${M(F(1, div))}. ${w ? `מ-${w} ` : 'מ-0 '}{סופרות|סופרים} ${n} קפיצות {ומגיעות|ומגיעים} ל-${M(label)}.</p>${numberLine({ max, div, mark: tick })}`;
  if (mode === 'mark') return Q({ sub: 'frac_numberline', level: L, type: 'nl', prompt: `{לחצי|לחץ} על ישר המספרים במקום של ${M(label)}.`, inter: { max, div }, answer: { kind: 'nl', tick }, answerText: M(label), hints, solution: sol });
  return fracQ({ sub: 'frac_numberline', level: L, prompt: 'איזה מספר מסומן על ישר המספרים?', visual: numberLine({ max, div, mark: tick }), hints, solution: sol }, tick, div);
}

function fracSame(L) {
  let n, a, b, op = chance(0.5) ? '+' : '-';
  n = pick(L === 1 ? [3, 4, 5, 6, 7, 8] : [5, 6, 7, 8, 9, 10, 12]);
  if (op === '+') { if (L === 1) { a = r(1, n - 2); b = r(1, n - 1 - a); } else { a = r(1, n - 1); b = r(1, n - 1); } }
  else { a = r(2, n - 1); b = r(1, a - 1); }
  // שלושה מחוברים ברמה 3
  if (L === 3 && chance(0.4)) {
    const x = r(2, n - 1), y = r(1, n - 1), z = r(1, Math.min(n - 1, x + y - 1));
    const v = x + y - z;
    return fracQ({ sub: 'frac_same', level: L, prompt: `{פתרי|פתור}: ${M(`${F(x, n)} + ${F(y, n)} ${MI} ${F(z, n)} = ?`)}`, hints: ['המכנה שווה בכל השברים — הוא לא משתנה.', `{חשבי|חשוב} רק את המונים: ${M(`${x} + ${y} ${MI} ${z}`)}`], solution: `<p>המכנה נשאר ${n}. {מחשבות|מחשבים} את המונים משמאל לימין:</p>${lines([`${x} + ${y} ${MI} ${z} = ${x + y} ${MI} ${z} = ${v}`, `${F(x, n)} + ${F(y, n)} ${MI} ${F(z, n)} = ${F(v, n)}${v >= n ? ' = ' + fracHTML(v, n) : ''}`])}`, steps: [{ label: `מונה: ${M(`${x} + ${y} ${MI} ${z}`)} = ?`, value: v }] }, v, n);
  }
  const v = op === '+' ? a + b : a - b;
  const sym = op === '+' ? '+' : MI;
  const word = L >= 2 && chance(0.25);
  let prompt = `{פתרי|פתור}: ${M(`${F(a, n)} ${sym} ${F(b, n)} = ?`)}`;
  if (word) prompt = op === '+' ? `${pick(NAMES)} אכלה ${M(F(a, n))} מהפיצה וחברתה אכלה ${M(F(b, n))} מהפיצה. איזה חלק מהפיצה אכלו יחד?` : `בבקבוק היה ${M(F(a, n))} ליטר מים. ${pick(NAMES)} שתתה ${M(F(b, n))} ליטר. כמה ליטר נשארו?`;
  const res = v >= n && v % n !== 0 ? ` = ${fracHTML(v, n)}` : v % n === 0 ? ` = ${v / n}` : '';
  return fracQ({ sub: 'frac_same', level: L, vert: { op: 'frac', x: [0, a, n], y: [0, b, n], o: op }, prompt, unit: word && op === '-' ? 'ליטר' : '', hints: ['כשהמכנים שווים — המכנה נשאר כמו שהוא.', `${op === '+' ? '{מחברות|מחברים}' : '{מחסרות|מחסרים}'} רק את המונים: ${M(`${a} ${sym} ${b}`)}`], solution: `<p>המכנים שווים (${n}), לכן ${op === '+' ? '{מחברות|מחברים}' : '{מחסרות|מחסרים}'} את המונים והמכנה נשאר:</p>${lines([`${F(a, n)} ${sym} ${F(b, n)} = ${F(v, n)}${res}`])}${fbar(n, [...Array(v > n ? n : v).keys()], { width: 240, height: 40 })}${gcd(v, n) > 1 && v % n ? `<p>אפשר לצמצם: ${M(`${F(v, n)} = ${fracHTML(v, n, true)}`)} — שתי התשובות נכונות.</p>` : ''}`, steps: [{ label: `מונה: ${M(`${a} ${sym} ${b}`)} = ?`, value: v }] }, v, n);
}

const PAIRS1 = [[2, 4], [2, 6], [3, 6], [4, 8], [2, 8], [5, 10], [4, 12], [3, 12], [6, 12], [2, 10]];
const PAIRS2 = [[2, 3], [3, 4], [2, 5], [4, 6], [3, 2], [4, 3]];
function diffFracSolution(a, d1, b, d2, op) {
  const L = lcm(d1, d2), A = a * (L / d1), B = b * (L / d2), v = op === '+' ? A + B : A - B, sym = op === '+' ? '+' : MI;
  const ex = (x, d) => (d === L ? `${F(x, d)} נשאר כמו שהוא` : `${M(`${F(x, d)} = ${F((x * L) / d, L)}`)} ({כופלות|כופלים} מונה ומכנה ב-${L / d})`);
  return {
    L, A, B, v,
    html: `<p>המכנה המשותף הוא <b>${L}</b>.</p><ul><li>${ex(a, d1)}</li><li>${ex(b, d2)}</li></ul>${lines([`${F(a, d1)} ${sym} ${F(b, d2)}`, `= ${F(A, L)} ${sym} ${F(B, L)}`, `= ${F(v, L)}${v > L ? ' = ' + fracHTML(v, L) : v === L ? ' = 1' : ''}`])}<div class="pics col" dir="ltr">${fbar(d1, [...Array(a).keys()], { width: 240, height: 30 })}${fbar(L, [...Array(A).keys()], { width: 240, height: 30 })}</div>${gcd(v, L) > 1 && v % L ? `<p>אפשר גם לצמצם: ${M(`${F(v, L)} = ${fracHTML(v, L, true)}`)}</p>` : ''}`,
  };
}
function fracDiff(L) {
  // תרגיל הרחבה
  if (L <= 2 && chance(0.25)) {
    const d = pick([2, 3, 4, 5, 6]), a = r(1, d - 1), m = pick([2, 3, 4].filter((x) => d * x <= 12)), N = d * m;
    return numQ({ sub: 'frac_diff', level: L, prompt: `{השלימי|השלם} את המונה החסר: ${M(`${F(a, d)} = ${F('<span class="qbox">?</span>', N)}`)}`, hints: [`בכמה כפלנו את המכנה? ${M(`${d} ${X} ? = ${N}`)}`, '{כופלות|כופלים} גם את המונה באותו מספר.'], solution: `<p>${M(`${d} ${X} ${m} = ${N}`)}, לכן גם ${M(`${a} ${X} ${m} = ${a * m}`)}:</p>${lines([`${F(a, d)} = ${F(a * m, N)}`])}<div class="pics col" dir="ltr">${fbar(d, [...Array(a).keys()], { width: 240, height: 30 })}${fbar(N, [...Array(a * m).keys()], { width: 240, height: 30 })}</div><p>החלק הצבוע זהה — רק חתכנו לחתיכות קטנות יותר.</p>` }, a * m);
  }
  let pool = L === 1 ? PAIRS1 : L === 2 ? [...PAIRS1, ...PAIRS2, ...PAIRS2] : [...PAIRS1, ...PAIRS2];
  let d1, d2, a, b, op, tries = 0;
  for (;;) {
    tries++;
    [d1, d2] = pick(pool); if (chance(0.5)) [d1, d2] = [d2, d1];
    a = r(1, d1 - 1); b = r(1, d2 - 1); op = chance(0.5) ? '+' : '-';
    const Lc = lcm(d1, d2), A = a * (Lc / d1), B = b * (Lc / d2);
    if (op === '-' && A <= B) { if (B > A) { [d1, d2, a, b] = [d2, d1, b, a]; } else continue; }
    const v = op === '+' ? A + B : Math.abs(A - B);
    if (L === 1 && op === '+' && v > Lc) continue;
    if (Lc > 12) continue;
    break;
  }
  const s = diffFracSolution(a, d1, b, d2, op);
  const sym = op === '+' ? '+' : MI;
  let prompt = `{פתרי|פתור}: ${M(`${F(a, d1)} ${sym} ${F(b, d2)} = ?`)}`, unit = '';
  if (L >= 2 && chance(0.25)) {
    if (op === '+') { prompt = `${pick(NAMES)} התאמנה ${M(F(a, d1))} שעה עם חישוק ועוד ${M(F(b, d2))} שעה עם סרט. כמה זמן התאמנה בסך הכול?`; unit = 'שעה'; }
    else { prompt = `${pick(NAMES)} קיבלה ${M(F(a, d1))} מטר סרט קישוט, והשתמשה ב-${M(F(b, d2))} מטר. כמה מטר סרט נשאר לה?`; unit = 'מטר'; }
  }
  return fracQ({ sub: 'frac_diff', level: L, vert: { op: 'frac', x: [0, a, d1], y: [0, b, d2], o: op }, prompt, unit, hints: ['המכנים שונים — צריך קודם למצוא מכנה משותף.', `המכנה המשותף: המספר הקטן ביותר שגם ${d1} וגם ${d2} נכנסים בו — ${s.L}.`, `{הרחיבי|הרחב} את שני השברים למכנה ${s.L} ואז ${op === '+' ? '{חברי|חבר}' : '{חסרי|חסר}'} את המונים.`], solution: s.html, steps: [{ label: 'מה המכנה המשותף?', value: s.L }, { label: `${M(F(a, d1))} = ? חלקים מתוך ${s.L} (המונה החדש)`, value: s.A }, { label: `${M(F(b, d2))} = ? חלקים מתוך ${s.L} (המונה החדש)`, value: s.B }, { label: `המונה של התוצאה: ${M(`${s.A} ${sym} ${s.B}`)} = ?`, value: s.v }] }, s.v, s.L);
}

function fracMixed(L) {
  // ציור → מספר מעורב
  if (L === 1 && chance(0.3)) {
    const d = pick([2, 3, 4, 5, 6]), w = r(1, 3), n = r(1, d - 1);
    return fracQ({ sub: 'frac_mixed', level: L, prompt: 'איזה מספר מעורב מתאים לציור? ({כתבי|כתוב} שלם ושבר)', visual: mixedPics(w, n, d), hints: ['כל עיגול צבוע לגמרי הוא שלם אחד.', `בעיגול האחרון — כמה חלקים צבועים מתוך ${d}?`], solution: `<p>${w} עיגולים שלמים ועוד ${n} חלקים מתוך ${d}: ${M(MX(w, n, d))}</p>` }, w * d + n, d);
  }
  let d1, d2, w1, a, w2, b, op = chance(0.5) ? '+' : '-';
  for (;;) {
    if (L === 1) { d1 = d2 = pick([3, 4, 5, 6, 8]); }
    else if (L === 2) { [d1, d2] = pick(PAIRS1); if (chance(0.5)) [d1, d2] = [d2, d1]; if (chance(0.3)) d2 = d1; }
    else { [d1, d2] = pick([...PAIRS1, [2, 3], [3, 4], [2, 5]]); if (chance(0.5)) [d1, d2] = [d2, d1]; if (chance(0.35)) d2 = d1; }
    if (lcm(d1, d2) > 12) continue;
    w1 = r(1, 5); w2 = r(1, 4); a = r(1, d1 - 1); b = r(1, d2 - 1);
    const Lc = lcm(d1, d2), A = a * (Lc / d1), B = b * (Lc / d2);
    if (op === '-') {
      if (L === 3 && chance(0.25)) { a = 0; w1 = r(3, 6); }
      const tot1 = w1 * Lc + (a * Lc) / d1, tot2 = w2 * Lc + B;
      if (tot1 <= tot2) continue;
      const needBorrow = (a * Lc) / d1 < B;
      if (L < 3 && needBorrow) continue;
      if (w2 >= w1 && !needBorrow) continue;
    } else {
      if (L === 1 && A + B >= Lc) continue;
      if (L === 2 && A + B > Lc && chance(0.5)) continue;
    }
    break;
  }
  const Lc = lcm(d1, d2), A = (a * Lc) / d1, B = (b * Lc) / d2;
  const t1 = w1 * Lc + A, t2 = w2 * Lc + B, v = op === '+' ? t1 + t2 : t1 - t2;
  const sym = op === '+' ? '+' : MI;
  const left = a === 0 ? `${w1}` : MX(w1, a, d1), right = MX(w2, b, d2);
  const lines2 = [];
  if (d1 !== d2) lines2.push(`<p>מכנה משותף: ${Lc}. ${M(`${a ? F(a, d1) + ' = ' + F(A, Lc) : ''}`)} ${M(`${F(b, d2)} = ${F(B, Lc)}`)}</p>`);
  let body;
  if (op === '+') {
    const fw = w1 + w2, fn = A + B;
    body = `<p>{מחברות|מחברים} שלמים לחוד ושברים לחוד:</p>${lines([`${w1} + ${w2} = ${fw}`, `${F(A, Lc)} + ${F(B, Lc)} = ${F(fn, Lc)}`])}${fn >= Lc ? `<p>${M(F(fn, Lc))} גדול מ-1 (או שווה לו): ${M(`${F(fn, Lc)} = ${fracHTML(fn, Lc)}`)}, לכן {מוסיפות|מוסיפים} שלם.</p>` : ''}<p>התשובה: ${M(fracHTML(v, Lc))}</p>`;
  } else if (A >= B) {
    body = `<p>{מחסרות|מחסרים} שלמים לחוד ושברים לחוד:</p>${lines([`${w1} ${MI} ${w2} = ${w1 - w2}`, `${F(A, Lc)} ${MI} ${F(B, Lc)} = ${F(A - B, Lc)}`])}<p>התשובה: ${M(fracHTML(v, Lc))}</p>`;
  } else {
    body = `<p>אי אפשר לחסר ${M(F(B, Lc))} מ-${M(a ? F(A, Lc) : '0')}, לכן "{פורטות|פורטים}" שלם אחד: ${M(`${left} = ${MX(w1 - 1, A + Lc, Lc)}`)}</p>${lines([`${MX(w1 - 1, A + Lc, Lc)} ${MI} ${MX(w2, B, Lc)}`, `= ${fracHTML(v, Lc)}`])}`;
  }
  const word = L >= 2 && chance(0.2);
  let prompt = `{פתרי|פתור}: ${M(`${left} ${sym} ${right} = ?`)}`, unit = '';
  if (word) { if (op === '+') { prompt = `${pick(NAMES)} הלכה ${M(left)} ק״מ בבוקר ועוד ${M(right)} ק״מ אחר הצהריים. כמה ק״מ הלכה בסך הכול?`; unit = 'ק״מ'; } else { prompt = `ל{N} היה חבל באורך ${M(left)} מטר. {היא גזרה|הוא גזר} ממנו ${M(right)} מטר. כמה מטר נשארו?`; unit = 'מטר'; } }
  const steps = (op === '+' && A + B < Lc) || (op === '-' && A >= B) ? [{ label: `שלמים: ${M(`${w1} ${sym} ${w2}`)} = ?`, value: op === '+' ? w1 + w2 : w1 - w2 }, ...(d1 !== d2 ? [{ label: 'מכנה משותף = ?', value: Lc }] : []), { label: `מונה השבר: ${M(`${A} ${sym} ${B}`)} = ?`, value: op === '+' ? A + B : A - B }] : null;
  return fracQ({ sub: 'frac_mixed', level: L, vert: { op: 'frac', x: [w1, a, d1], y: [w2, b, d2], o: op }, prompt, unit, hints: [d1 !== d2 ? `קודם מכנה משותף: ${Lc}.` : 'המכנים שווים — טוב מאוד!', op === '+' ? '{חברי|חבר} את השלמים לחוד ואת השברים לחוד.' : '{חסרי|חסר} שלמים משלמים ושברים משברים.', op === '-' ? 'אם השבר הראשון קטן מדי — {פרטי|פרוט} שלם אחד לחלקים.' : 'אם סכום השברים גדול מ-1 — {הפכי|הפוך} אותו לשלם ועוד שבר.'], solution: lines2.join('') + body, steps }, v, Lc);
}

function fracComplete(L) {
  if (L === 1 || (L === 2 && chance(0.5))) {
    const n = pick(L === 1 ? [3, 4, 5, 6, 8] : [5, 6, 7, 8, 9, 10, 12]), k = r(1, n - 1);
    const vis = fbar(n, [...Array(k).keys()]);
    if (chance(0.35)) return mcQ({ sub: 'frac_complete', level: L, prompt: `איזה שבר משלים את ${M(F(k, n))} לשלם אחד?`, visual: vis, fmtChoice: (c) => M(c), hints: ['שלם אחד = כל החלקים צבועים.', `${M(`1 = ${F(n, n)}`)}. כמה חלקים חסרים?`], solution: `<p>${M(`1 = ${F(n, n)}`)}, ולכן ${M(`${F(n, n)} ${MI} ${F(k, n)} = ${F(n - k, n)}`)}</p>` }, F(n - k, n), [F(k, n), F(n - k + 1 <= n ? n - k + 1 : 1, n), F(n, n - k > 0 ? n - k : 1), F(1, n)]);
    return fracQ({ sub: 'frac_complete', level: L, vert: { op: 'frac', x: [1, 0, n], y: [0, k, n], o: '-' }, prompt: L === 1 ? `כמה חסר ל-${M(F(k, n))} כדי להשלים לשלם אחד?` : `{פתרי|פתור}: ${M(`1 ${MI} ${F(k, n)} = ?`)}`, visual: vis, hints: ['שלם אחד = כל החלקים.', `${M(`1 = ${F(n, n)}`)}`, `${M(`${n} ${MI} ${k}`)} = ?`], solution: `<p>שלם אחד הוא ${M(F(n, n))}:</p>${lines([`1 ${MI} ${F(k, n)} = ${F(n, n)} ${MI} ${F(k, n)} = ${F(n - k, n)}`])}${fbar(n, [...Array(k).keys()], { fill: '#FFD6E8' })}<p>החלקים הלבנים הם החלק שחסר.</p>`, steps: [{ label: `שלם אחד = ? חלקים מתוך ${n}`, value: n }, { label: `${M(`${n} ${MI} ${k}`)} = ?`, value: n - k }] }, n - k, n);
  }
  if (L === 2 || chance(0.4)) {
    // השלמת מספר מעורב לשלם הבא
    const d = pick([3, 4, 5, 6, 8, 10]), w = r(1, 5), k = r(1, d - 1);
    return fracQ({ sub: 'frac_complete', level: L, prompt: `כמה חסר ל-${M(MX(w, k, d))} כדי להגיע ל-${w + 1}?`, hints: [`מ-${w} ל-${w + 1} יש שלם אחד.`, `כמה חסר ל-${M(F(k, d))} כדי להשלים לשלם?`], solution: `<p>צריך להשלים רק את השבר לשלם: ${M(`1 ${MI} ${F(k, d)} = ${F(d - k, d)}`)}</p>${lines([`${MX(w, k, d)} + ${F(d - k, d)} = ${w + 1}`])}` }, d - k, d);
  }
  // בעיה מילולית: שתי חברות
  const [d1, d2] = pick([[4, 4], [8, 8], [6, 6], [2, 4], [4, 8], [3, 6], [2, 8], [5, 10]]);
  const Lc = lcm(d1, d2); let a, b;
  do { a = r(1, d1 - 1); b = r(1, d2 - 1); } while (a * (Lc / d1) + b * (Lc / d2) >= Lc);
  const used = a * (Lc / d1) + b * (Lc / d2);
  const n1 = pick(NAMES), n2 = pick(NAMES.filter((x) => x !== n1));
  return fracQ({ sub: 'frac_complete', level: L, prompt: `${n1} ו${n2} אפו עוגה. ${n1} אכלה ${M(F(a, d1))} מהעוגה ו${n2} אכלה ${M(F(b, d2))} מהעוגה. איזה חלק מהעוגה נשאר?`, hints: ['קודם {חשבי|חשוב} כמה אכלו יחד.', 'אחר כך {השלימי|השלם} לשלם: כל העוגה = 1.'], solution: `<p>יחד אכלו: ${M(`${F(a, d1)} + ${F(b, d2)} = ${F(used, Lc)}`)}</p><p>נשאר: ${M(`1 ${MI} ${F(used, Lc)} = ${F(Lc, Lc)} ${MI} ${F(used, Lc)} = ${F(Lc - used, Lc)}`)}</p>` }, Lc - used, Lc);
}

function fracWord(L) {
  const n = pick(NAMES);
  const T = [];
  // 1 - k/n (הסרט)
  T.push(() => { const d = pick([5, 6, 8, 10]), k = r(1, d - 1), len = d; return fracQ({ sub: 'frac_word', level: L, vert: { op: 'frac', x: [1, 0, d], y: [0, k, d], o: '-', word: 1 }, prompt: `${n} קיבלה סרט התעמלות באורך ${len} מטרים. היא השתמשה ב-${M(F(k, d))} ממנו לקישוט. איזה חלק מהסרט נשאר?`, hints: ['כל הסרט = שלם אחד.', `${M(`1 ${MI} ${F(k, d)}`)}`], solution: `<p>כל הסרט הוא שלם אחד = ${M(F(d, d))}.</p>${lines([`1 ${MI} ${F(k, d)} = ${F(d, d)} ${MI} ${F(k, d)} = ${F(d - k, d)}`])}<p>נשאר ${M(F(d - k, d))} מהסרט.</p>` }, d - k, d); });
  if (L === 1) {
    T.push(() => { const d = pick([4, 5, 6, 8]), a = r(1, d - 2), b = r(1, d - 1 - a); return fracQ({ sub: 'frac_word', level: L, vert: { op: 'frac', x: [0, a, d], y: [0, b, d], o: '+', word: 1 }, prompt: `${n} קראה ${M(F(a, d))} מהספר ביום ראשון ו-${M(F(b, d))} מהספר ביום שני. איזה חלק מהספר קראה בשני הימים?`, hints: ['המכנים שווים.', '{חברי|חבר} את המונים.'], solution: lines([`${F(a, d)} + ${F(b, d)} = ${F(a + b, d)}`]) }, a + b, d); });
    T.push(() => { const d = pick([4, 6, 8, 10]), a = r(3, d - 1), b = r(1, a - 1); return fracQ({ sub: 'frac_word', level: L, vert: { op: 'frac', x: [0, a, d], y: [0, b, d], o: '-', word: 1, flip: 1 }, prompt: `בקבוצה, ${M(F(a, d))} מהמתעמלות התאמנו עם כדור ו-${M(F(b, d))} עם חישוק. בכמה גדול החלק של הכדור מהחלק של החישוק?`, hints: ['"בכמה גדול" — זה חיסור.', 'המכנים שווים — {חסרי|חסר} את המונים.'], solution: lines([`${F(a, d)} ${MI} ${F(b, d)} = ${F(a - b, d)}`]) }, a - b, d); });
  } else {
    T.push(() => { const [d1, d2] = pick(L === 2 ? [[2, 4], [4, 2], [4, 8], [2, 8]] : [[2, 3], [3, 4], [2, 4], [3, 6]]); const a = r(1, d1 - 1), b = r(1, d2 - 1); const s = diffFracSolution(a, d1, b, d2, '+'); return fracQ({ sub: 'frac_word', level: L, vert: { op: 'frac', x: [0, a, d1], y: [0, b, d2], o: '+', word: 1, flip: 1 }, prompt: `${n} התאמנה ${M(F(a, d1))} שעה עם חישוק ועוד ${M(F(b, d2))} שעה עם סרט. כמה זמן התאמנה בסך הכול?`, unit: 'שעה', hints: ['בסך הכול — חיבור.', '{מצאי|מצא} מכנה משותף.'], solution: s.html }, s.v, s.L); });
    T.push(() => { let d1, d2, a, b, A, B, Lc; do { [d1, d2] = pick([[2, 4], [4, 8], [2, 6], [3, 6], [2, 8], [2, 3], [3, 4]]); if (chance(0.5)) [d1, d2] = [d2, d1]; a = r(1, d1 - 1); b = r(1, d2 - 1); Lc = lcm(d1, d2); A = a * Lc / d1; B = b * Lc / d2; } while (A === B || (L === 2 && Lc > 8)); const n2 = pick(NAMES.filter((x) => x !== n)); const big = A > B ? n : n2; return mcQ({ sub: 'frac_word', level: L, prompt: `${n} שתתה ${M(F(a, d1))} ליטר מיץ ו${n2} שתתה ${M(F(b, d2))} ליטר מיץ. מי שתתה יותר?`, hints: ['כדי להשוות שברים עם מכנים שונים — {הרחיבי|הרחב} למכנה משותף.', `המכנה המשותף: ${Lc}`], solution: `<p>${M(`${F(a, d1)} = ${F(A, Lc)}`)} ו-${M(`${F(b, d2)} = ${F(B, Lc)}`)}. ${M(F(Math.max(A, B), Lc))} גדול יותר, לכן ${big} שתתה יותר.</p>`, fmtChoice: (c) => c }, big, [big === n ? n2 : n, 'שתיהן שתו אותה כמות']); });
    T.push(() => { let d1, d2, a, b; do { [d1, d2] = pick([[4, 2], [8, 4], [6, 3], [8, 2], [6, 2], [10, 5]]); a = r(Math.ceil(d1 / 2), d1 - 1); b = r(1, d2 - 1); } while (b * d1 / d2 >= a); const s = diffFracSolution(a, d1, b, d2, '-'); const n2 = pick(NAMES.filter((x) => x !== n)); return fracQ({ sub: 'frac_word', level: L, vert: { op: 'frac', x: [0, a, d1], y: [0, b, d2], o: '-', word: 1 }, prompt: `${n} ריצתה ${M(F(a, d1))} ק״מ ו${n2} ריצתה ${M(F(b, d2))} ק״מ. בכמה ק״מ ריצתה ${n} יותר מ${n2}?`, unit: 'ק״מ', hints: ['"בכמה יותר" — חיסור.', '{מצאי|מצא} מכנה משותף.'], solution: s.html }, s.v, s.L); });
    if (L === 3) T.push(() => { const d = pick([2, 3, 4]), w1 = r(1, 3), a = r(1, d - 1), w2 = r(1, 2), b = r(1, d - 1); const v = (w1 + w2) * d + a + b; return fracQ({ sub: 'frac_word', level: L, vert: { op: 'frac', x: [w1, a, d], y: [w2, b, d], o: '+', word: 1 }, prompt: `לטיול השנתי הלכה הכיתה ${M(MX(w1, a, d))} ק״מ עד המעיין, ועוד ${M(MX(w2, b, d))} ק״מ עד התצפית. כמה ק״מ הלכו בסך הכול?`, unit: 'ק״מ', hints: ['{חברי|חבר} שלמים לחוד ושברים לחוד.', 'אם סכום השברים גדול מ-1 — {הוסיפי|הוסף} שלם.'], solution: `${lines([`${w1} + ${w2} = ${w1 + w2}`, `${F(a, d)} + ${F(b, d)} = ${F(a + b, d)}`])}<p>יחד: ${M(fracHTML(v, d))}</p>` }, v, d); });
  }
  return pick(T)();
}

function fracEstimate(L) {
  const kind = L === 1 ? pick(['near', 'half', 'near']) : L === 2 ? pick(['near', 'sum1', 'half']) : pick(['near', 'sum1', 'mixed', 'mixed']);
  if (kind === 'near') {
    let n, k, ds;
    for (;;) { n = pick([3, 4, 5, 6, 7, 8, 9, 10, 12]); k = r(1, n - 1); const v = k / n; ds = [v, Math.abs(v - 0.5), 1 - v]; const s = ds.slice().sort((a, b) => a - b); if (s[1] - s[0] >= 1 / 12 - 1e-9) break; }
    const opts = ['0', F(1, 2), '1'], best = ds.indexOf(Math.min(...ds));
    return Q({ sub: 'frac_estimate', level: L, vert: { op: 'est', mode: 'near', n, k, best }, type: 'mc', prompt: `${M(F(k, n))} קרוב יותר ל...`, visual: numberLine({ max: 1, div: n, mark: k }), choices: opts.map((o) => M(o)), answer: { kind: 'mc', correct: best }, answerText: M(opts[best]), hints: [`חצי מ-${n} חלקים הוא ${n / 2} חלקים.`, `{השווי|השווה} את ${k} ל-0, ל-${n / 2} ול-${n}.`], solution: `<p>${M(F(k, n))}: ${best === 0 ? `${k} קרוב יותר ל-0 מאשר ל-${n / 2} (חצי)` : best === 1 ? `${k} קרוב ל-${n / 2}, שהוא חצי מ-${n}` : `${k} קרוב ל-${n}, כלומר כמעט שלם`}.</p>${numberLine({ max: 1, div: n, mark: k })}` });
  }
  if (kind === 'half') {
    let n, k; do { n = pick([3, 5, 6, 7, 8, 9, 10, 12]); k = r(1, n - 1); } while (2 * k === n);
    const big = 2 * k > n;
    return Q({ sub: 'frac_estimate', level: L, vert: { op: 'est', mode: 'half', n, k }, type: 'mc', prompt: `האם ${M(F(k, n))} גדול מחצי או קטן מחצי?`, choices: ['גדול מחצי', 'קטן מחצי', 'שווה {לחצי|לחץ}'], answer: { kind: 'mc', correct: big ? 0 : 1 }, answerText: big ? 'גדול מחצי' : 'קטן מחצי', hints: [`חצי מ-${n} הוא ${M(n / 2)}.`, `האם ${k} גדול מ-${n / 2}?`], solution: `<p>חצי = ${n % 2 === 0 ? M(F(n / 2, n)) : `${n / 2} חלקים מתוך ${n}`}. ${k} ${big ? 'גדול' : 'קטן'} מ-${n / 2}, לכן ${M(F(k, n))} ${big ? 'גדול' : 'קטן'} מחצי.</p>${fbar(n, [...Array(k).keys()])}` });
  }
  if (kind === 'sum1') {
    let d1, d2, a, b, Lc, S;
    do { [d1, d2] = pick([[2, 4], [4, 8], [3, 6], [2, 3], [3, 4], [4, 4], [8, 8], [5, 10]]); a = r(1, d1 - 1); b = r(1, d2 - 1); Lc = lcm(d1, d2); S = a * Lc / d1 + b * Lc / d2; } while (S === Lc);
    const big = S > Lc;
    return Q({ sub: 'frac_estimate', level: L, vert: { op: 'est', mode: 'sum1', a, d1, b, d2 }, type: 'mc', prompt: `בלי לחשב בדיוק: האם ${M(`${F(a, d1)} + ${F(b, d2)}`)} גדול מ-1 או קטן מ-1?`, choices: ['גדול מ-1', 'קטן מ-1'], answer: { kind: 'mc', correct: big ? 0 : 1 }, answerText: big ? 'גדול מ-1' : 'קטן מ-1', hints: ['{בדקי|בדוק} כל שבר: האם הוא גדול מחצי או קטן מחצי?', 'שני שברים גדולים מחצי — יחד יותר מ-1. שני שברים קטנים מחצי — יחד פחות מ-1.'], solution: `<p>${M(`${F(a, d1)} + ${F(b, d2)} = ${F(a * Lc / d1, Lc)} + ${F(b * Lc / d2, Lc)} = ${F(S, Lc)}`)}, ו-${M(F(S, Lc))} ${big ? 'גדול' : 'קטן'} מ-${M(`1 = ${F(Lc, Lc)}`)}.</p>` });
  }
  // mixed — אומדן סכום מספרים מעורבים
  let d, w1, a, w2, b, ex, near;
  for (;;) { d = pick([2, 3, 4, 5, 6, 8]); w1 = r(1, 6); w2 = r(1, 5); a = r(1, d - 1); b = r(1, d - 1); ex = w1 + w2 + (a + b) / d; near = Math.round(ex); if (Math.abs(ex - near) <= 1 / 3 + 1e-9) break; }
  const opts = [near - 1, near, near + 1, near + 2].filter((x) => x > 0);
  return Q({ sub: 'frac_estimate', level: L, vert: { op: 'est', mode: 'mixed', w1, a, w2, b, d, near, opts }, type: 'mc', prompt: `אומדן: התוצאה של ${M(`${MX(w1, a, d)} + ${MX(w2, b, d)}`)} קרובה ביותר ל...`, choices: opts.map((o) => M(o)), answer: { kind: 'mc', correct: opts.indexOf(near) }, answerText: M(near), hints: ['{עגלי|עגל} כל מספר מעורב לשלם הקרוב אליו.', 'שבר גדול מחצי — {מעגלות|מעגלים} למעלה. קטן מחצי — למטה.'], solution: `<p>התוצאה המדויקת: ${M(fracHTML((w1 + w2) * d + a + b, d))}, והיא הכי קרובה ל-${near}.</p>` });
}

// =====================================================================
// פרק ד׳ – גיאומטריה
// =====================================================================
function rot(pts, deg) {
  const a = (deg * Math.PI) / 180, cx = pts.reduce((s, p) => s + p[0], 0) / 4, cy = pts.reduce((s, p) => s + p[1], 0) / 4;
  return pts.map(([x, y]) => [+(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)).toFixed(1), +(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)).toFixed(1)]);
}
export function makeShape(kind, angle = 0) {
  let p;
  if (kind === 'square') { const s = r(110, 150); p = [[0, 0], [s, 0], [s, s], [0, s]]; }
  else if (kind === 'rect') { let w = r(150, 200), h = r(80, 115); p = [[0, 0], [w, 0], [w, h], [0, h]]; }
  else if (kind === 'rhombus') { const s = 120, t = pick([55, 60, 65, 70]) * Math.PI / 180; const dx = +(s * Math.cos(t)).toFixed(1), dy = +(s * Math.sin(t)).toFixed(1); p = [[0, 0], [s, 0], [s + dx, dy], [dx, dy]]; }
  else if (kind === 'para') { const dx = r(40, 60); p = [[dx, 0], [dx + 140, 0], [140, 95], [0, 95]]; }
  else if (kind === 'rtrap') { p = [[0, 0], [r(100, 130), 0], [r(170, 200), 110], [0, 110]]; }
  else if (kind === 'trap') { p = [[45, 0], [145, 0], [195, 105], [0, 105]]; }
  else if (kind === 'kite') { p = [[90, 0], [160, 60], [90, 190], [20, 60]]; }
  else { p = [[10, 20], [150, 0], [190, 120], [40, 150]]; }
  return analyze(rot(p, angle), kind);
}
function analyze(pts, kind) {
  const v = (i) => [pts[(i + 1) % 4][0] - pts[i][0], pts[(i + 1) % 4][1] - pts[i][1]];
  const len = (i) => Math.hypot(...v(i));
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const par = [], perp = [], adj = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const a = v(i), b = v(j), na = len(i), nb = len(j);
    if (Math.abs(cross(a, b)) / (na * nb) < 0.01) par.push([i, j]);
    if (Math.abs(dot(a, b)) / (na * nb) < 0.01) perp.push([i, j]);
    if (j === i + 1 || (i === 0 && j === 3)) adj.push([i, j]);
  }
  const right = []; for (let k = 0; k < 4; k++) { const a = v(k), b = v((k + 3) % 4); if (Math.abs(dot(a, b)) / (len(k) * len((k + 3) % 4)) < 0.01) right.push(k); }
  const L = [0, 1, 2, 3].map(len); const eqAll = L.every((x) => Math.abs(x - L[0]) < 0.5);
  const equal = []; if (eqAll) equal.push([0, 1, 2, 3]); else { if (Math.abs(L[0] - L[2]) < 0.5) equal.push([0, 2]); if (Math.abs(L[1] - L[3]) < 0.5) equal.push([1, 3]); }
  const isRect = right.length === 4, isRhombus = eqAll, isSquare = isRect && isRhombus;
  return { pts, kind, par, perp, adj, right, equal, isRect, isRhombus, isSquare };
}
const SHAPE_NAME = { square: 'ריבוע', rect: 'מלבן', rhombus: 'מעוין' };
function geoLines(L) {
  const kinds = L === 1 ? ['click', 'click', 'two', 'tf'] : L === 2 ? ['click', 'click', 'two', 'which', 'tf'] : ['click', 'which', 'count', 'click', 'two'];
  const k = pick(kinds);
  const angles = L === 1 ? [0] : L === 2 ? [0, 15, -20, 30, 45] : [0, 20, -30, 45, 60, -15];
  if (k === 'two') {
    const kind = pick(['parallel', 'perp', 'none']); const ang = L === 1 ? pick([0, 90, 180, 270]) : pick(angles);
    const opts = ['מקבילים', 'מאונכים', 'לא מקבילים ולא מאונכים'];
    const ci = kind === 'parallel' ? 0 : kind === 'perp' ? 1 : 2;
    return Q({ sub: 'geo_lines', level: L, vert: { op: 'lines', mode: 'two', kind, ang }, type: 'mc', prompt: 'מה נכון לגבי שני הקווים?', visual: twoLines(kind, ang), choices: opts, answer: { kind: 'mc', correct: ci }, answerText: opts[ci], hints: ['קווים מקבילים — לעולם לא ייפגשו, גם אם נמשיך אותם. המרחק ביניהם שווה תמיד.', 'קווים מאונכים — נפגשים ויוצרים זווית ישרה (כמו פינה של דף).'], solution: `<p>${kind === 'parallel' ? 'הקווים באותו כיוון והמרחק ביניהם שווה — הם <b>מקבילים</b>.' : kind === 'perp' ? 'הקווים נפגשים בזווית ישרה (90°) — הם <b>מאונכים</b>. הריבוע הקטן מסמן זווית ישרה.' : 'הקווים אינם באותו כיוון (ואם נמשיך אותם הם ייפגשו), והזווית ביניהם אינה ישרה.'}</p>` });
  }
  if (k === 'tf') {
    const st = pick([['צלעות סמוכות הן צלעות שיש להן קודקוד משותף.', true], ['קווים מקבילים נפגשים בזווית ישרה.', false], ['קווים מאונכים יוצרים זווית ישרה.', true], ['במלבן, כל שתי צלעות סמוכות מאונכות זו לזו.', true], ['במלבן, צלעות נגדיות מאונכות זו לזו.', false], ['במלבן יש שני זוגות של צלעות מקבילות.', true], ['קווים מקבילים ייפגשו אם נמשיך אותם מספיק.', false], ['בכל מרובע יש 4 זוגות של צלעות סמוכות.', true]]);
    return Q({ sub: 'geo_lines', level: L, type: 'mc', prompt: `נכון או לא נכון? <br><b>${st[0]}</b>`, choices: ['נכון ✔', 'לא נכון'], answer: { kind: 'mc', correct: st[1] ? 0 : 1 }, answerText: st[1] ? 'נכון' : 'לא נכון', hints: ['מקבילות — לא נפגשות לעולם. מאונכות — נפגשות בזווית ישרה. סמוכות — יש להן קודקוד משותף.'], solution: `<p>המשפט ${st[1] ? '<b>נכון</b>' : '<b>לא נכון</b>'}.</p><ul><li><b>מקבילות</b>: לא נפגשות לעולם.</li><li><b>מאונכות</b>: נפגשות בזווית ישרה.</li><li><b>סמוכות</b>: צלעות עם קודקוד משותף.</li></ul>` });
  }
  if (k === 'count') {
    const sh = makeShape(pick(['rect', 'square', 'rtrap', 'trap', 'rhombus', 'irr', 'para']), pick(angles));
    const ask = pick(['par', 'right']);
    const val = ask === 'par' ? sh.par.length : sh.right.length;
    return numQ({ sub: 'geo_lines', level: L, prompt: ask === 'par' ? 'כמה זוגות של צלעות מקבילות יש בצורה?' : 'כמה זוויות ישרות יש בצורה?', visual: quad({ pts: sh.pts, rightAngles: sh.right }), hints: ask === 'par' ? ['{בדקי|בדוק} כל זוג של צלעות נגדיות: האם הן באותו כיוון?'] : ['זווית ישרה מסומנת בריבוע קטן בפינה.'], solution: `<p>${ask === 'par' ? `בצורה יש ${val} ${val === 1 ? 'זוג' : 'זוגות'} של צלעות מקבילות` : `בצורה יש ${val} זוויות ישרות`}.</p>${quad({ pts: sh.pts, rightAngles: sh.right, highlight: ask === 'par' && sh.par[0] ? sh.par[0] : [] })}` }, val);
  }
  if (k === 'which') {
    const sh = makeShape(pick(['rect', 'rtrap', 'square']), pick(angles));
    const ask = pick(sh.par.length ? ['par', 'perp'] : ['perp']);
    if (ask === 'par') {
      const pr = pick(sh.par), s0 = pr[0], ans = pr[1];
      const opts = [0, 1, 2, 3].filter((i) => i !== s0);
      return Q({ sub: 'geo_lines', level: L, type: 'mc', prompt: `איזו צלע מקבילה לצלע ${sideName(s0)}?`, visual: quad({ pts: sh.pts, rightAngles: sh.right, highlight: [s0] }), choices: opts.map(sideName), answer: { kind: 'mc', correct: opts.indexOf(ans) }, answerText: sideName(ans), hints: ['מקבילות — באותו כיוון ולא נפגשות.', 'צלעות סמוכות נפגשות בקודקוד, לכן הן לא מקבילות.'], solution: `<p>הצלע ${sideName(ans)} מקבילה לצלע ${sideName(s0)}.</p>${quad({ pts: sh.pts, rightAngles: sh.right, highlight: [s0, ans] })}` });
    }
    const pr = pick(sh.perp), s0 = pr[0];
    const opts = [0, 1, 2, 3].filter((i) => i !== s0), corr = sh.perp.filter((p) => p.includes(s0)).map((p) => (p[0] === s0 ? p[1] : p[0]));
    return Q({ sub: 'geo_lines', level: L, type: 'multi', prompt: `אילו צלעות מאונכות לצלע ${sideName(s0)}? <small>({סמני|סמן} את כל התשובות הנכונות)</small>`, visual: quad({ pts: sh.pts, rightAngles: sh.right, highlight: [s0] }), choices: opts.map(sideName), answer: { kind: 'multi', correct: corr.map((c) => opts.indexOf(c)) }, answerText: corr.map(sideName).join(', '), hints: ['מאונכות — נפגשות בזווית ישרה.', '{חפשי|חפש} ריבוע קטן בפינות של הצלע.'], solution: `<p>מאונכות ל-${sideName(s0)}: ${corr.map(sideName).join(' ו-')}.</p>${quad({ pts: sh.pts, rightAngles: sh.right, highlight: [s0, ...corr] })}` });
  }
  // click
  const pool = L === 1 ? ['rect', 'square'] : L === 2 ? ['rect', 'square', 'rtrap', 'rhombus'] : ['rtrap', 'trap', 'para', 'rhombus', 'rect', 'irr', 'kite'];
  let sh, ask;
  do { sh = makeShape(pick(pool), pick(angles)); ask = pick(['par', 'perp', 'adj']); } while (!sh[ask].length);
  const nm = { par: 'מקבילות', perp: 'מאונכות', adj: 'סמוכות' }[ask];
  const ex = sh[ask][0];
  const allP = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], wrong = shuffle(allP.filter((p) => !sh[ask].some((q) => q[0] === p[0] && q[1] === p[1]))).slice(0, 3);
  return Q({ sub: 'geo_lines', level: L, type: 'sides', prompt: `{לחצי|לחץ} על שתי צלעות <b>${nm}</b>.`, inter: { pts: sh.pts, right: sh.right }, answer: { kind: 'sides', pairs: sh[ask] }, answerText: sh[ask].map((p) => p.map(sideName).join(' ו-')).join(' או '), hints: [{ par: 'מקבילות — צלעות באותו כיוון שלא נפגשות לעולם.', perp: 'מאונכות — צלעות שנפגשות בזווית ישרה (מסומנת בריבוע קטן).', adj: 'סמוכות — צלעות שיש להן קודקוד (פינה) משותף.' }[ask]], solution: `<p>לדוגמה: ${ex.map(sideName).join(' ו-')}${sh[ask].length > 1 ? ` (יש עוד תשובות נכונות: ${sh[ask].slice(1).map((p) => p.map(sideName).join(' ו-')).join(', ')})` : ''}.</p>${quad({ pts: sh.pts, rightAngles: sh.right, highlight: ex })}` });
}

function namesFor(sh) { const c = [0]; if (sh.isRect) c.push(1); if (sh.isSquare) c.push(2); if (sh.isRhombus) c.push(3); return c; }
function geoQuads(L) {
  const kinds = L === 1 ? ['name1', 'name1', 'tf', 'prop'] : L === 2 ? ['names', 'tf', 'match', 'count', 'prop'] : ['names', 'tf', 'match', 'prop', 'names'];
  const k = pick(kinds);
  const angles = L === 1 ? [0] : [0, 20, 45, -30, 60, 15];
  if (k === 'name1') {
    const kind = pick(['square', 'rect', 'rhombus']); const sh = makeShape(kind, kind === 'rhombus' ? 0 : 0);
    const opts = ['ריבוע', 'מלבן', 'מעוין'];
    // שם מדויק ביותר
    return Q({ sub: 'geo_quads', level: L, vert: { op: 'quad', pts: sh.pts }, type: 'mc', prompt: 'מה השם <b>המדויק ביותר</b> של הצורה?', visual: quad({ pts: sh.pts, rightAngles: sh.right, equal: sh.equal }), choices: opts, answer: { kind: 'mc', correct: opts.indexOf(SHAPE_NAME[kind]) }, answerText: SHAPE_NAME[kind], hints: ['{בדקי|בדוק}: האם כל הזוויות ישרות? האם כל הצלעות שוות?', 'קווים קטנים על הצלעות מסמנים צלעות שוות.'], solution: `<p>${kind === 'square' ? 'כל הצלעות שוות וכל הזוויות ישרות — <b>ריבוע</b>. (ריבוע הוא גם מלבן וגם מעוין, אבל "ריבוע" הוא השם המדויק ביותר.)' : kind === 'rect' ? '4 זוויות ישרות, אבל לא כל הצלעות שוות — <b>מלבן</b>.' : '4 צלעות שוות, אבל הזוויות אינן ישרות — <b>מעוין</b>.'}</p>` });
  }
  if (k === 'names') {
    const kind = pick(['square', 'rect', 'rhombus', 'para', 'rtrap', 'square']);
    const sh = makeShape(kind, pick(angles));
    const opts = ['מרובע', 'מלבן', 'ריבוע', 'מעוין']; const corr = namesFor(sh);
    return Q({ sub: 'geo_quads', level: L, vert: { op: 'quad', pts: sh.pts, all: 1 }, type: 'multi', prompt: '{סמני|סמן} את <b>כל</b> השמות שמתאימים לצורה <small>(אפשר לבחור יותר מתשובה אחת)</small>', visual: quad({ pts: sh.pts, rightAngles: sh.right, equal: sh.equal }), choices: opts, answer: { kind: 'multi', correct: corr }, answerText: corr.map((i) => opts[i]).join(', '), hints: ['כל צורה עם 4 צלעות היא מרובע.', 'מלבן: 4 זוויות ישרות. מעוין: 4 צלעות שוות. ריבוע: גם וגם!'], solution: `<p>${corr.map((i) => opts[i]).join(', ')}.</p><ul><li>יש 4 צלעות ← <b>מרובע</b>.</li><li>${sh.isRect ? '4 זוויות ישרות ← <b>מלבן</b>.' : 'לא כל הזוויות ישרות ← לא מלבן.'}</li><li>${sh.isRhombus ? '4 צלעות שוות ← <b>מעוין</b>.' : 'לא כל הצלעות שוות ← לא מעוין.'}</li>${sh.isSquare ? '<li>גם מלבן וגם מעוין ← <b>ריבוע</b>.</li>' : ''}</ul>` });
  }
  if (k === 'tf') {
    const easy = [['בכל מלבן כל הזוויות ישרות.', true], ['בכל ריבוע כל הצלעות שוות.', true], ['במעוין כל הצלעות שוות.', true], ['בכל מעוין כל הזוויות ישרות.', false], ['במלבן הצלעות הנגדיות שוות זו לזו.', true], ['למלבן יש 5 צלעות.', false]];
    const hard = [['כל ריבוע הוא מלבן.', true], ['כל מלבן הוא ריבוע.', false], ['כל ריבוע הוא מעוין.', true], ['כל מעוין הוא ריבוע.', false], ['במעוין יש שני זוגות של צלעות מקבילות.', true], ['מלבן שכל צלעותיו שוות הוא ריבוע.', true], ['מעוין שכל זוויותיו ישרות הוא ריבוע.', true]];
    const st = pick(L === 1 ? easy : [...easy, ...hard, ...hard]);
    return Q({ sub: 'geo_quads', level: L, type: 'mc', prompt: `נכון או לא נכון?<br><b>${st[0]}</b>`, choices: ['נכון ✔', 'לא נכון'], answer: { kind: 'mc', correct: st[1] ? 0 : 1 }, answerText: st[1] ? 'נכון' : 'לא נכון', hints: ['ריבוע: 4 צלעות שוות + 4 זוויות ישרות.', 'מלבן: 4 זוויות ישרות. מעוין: 4 צלעות שוות.'], solution: `<p>המשפט ${st[1] ? '<b>נכון</b>' : '<b>לא נכון</b>'}.</p><ul><li><b>מלבן</b>: 4 זוויות ישרות, צלעות נגדיות שוות ומקבילות.</li><li><b>מעוין</b>: 4 צלעות שוות, צלעות נגדיות מקבילות.</li><li><b>ריבוע</b>: 4 צלעות שוות ו-4 זוויות ישרות — לכן הוא גם מלבן וגם מעוין.</li></ul>` });
  }
  if (k === 'match') {
    const left = ['4 צלעות שוות ו-4 זוויות ישרות', '4 זוויות ישרות, ולא כל הצלעות שוות', '4 צלעות שוות, והזוויות אינן ישרות'];
    const right = ['ריבוע', 'מלבן (שאינו ריבוע)', 'מעוין (שאינו ריבוע)'];
    const order = shuffle([0, 1, 2]);
    return Q({ sub: 'geo_quads', level: L, type: 'match', prompt: '{התאימי|התאם} כל תיאור לצורה: {לחצי|לחץ} על תיאור ואז על הצורה המתאימה.', inter: { left, right, order }, answer: { kind: 'match', n: 3 }, answerText: left.map((l, i) => `${l} ← ${right[i]}`).join('<br>'), hints: ['ריבוע — הכי "מושלם": גם צלעות שוות וגם זוויות ישרות.'], solution: `<ul>${left.map((l, i) => `<li>${l} ← <b>${right[i]}</b></li>`).join('')}</ul>` });
  }
  if (k === 'count') {
    const sh = makeShape(pick(['square', 'rect', 'rhombus', 'rtrap', 'para']), pick(angles));
    const ask = pick(['right', 'par', 'eq']);
    const val = ask === 'right' ? sh.right.length : ask === 'par' ? sh.par.length : sh.equal.length && sh.equal[0].length === 4 ? 4 : 0;
    if (ask === 'eq' && val === 0) return geoQuads(L);
    return numQ({ sub: 'geo_quads', level: L, prompt: ask === 'right' ? 'כמה זוויות ישרות יש בצורה?' : ask === 'par' ? 'כמה זוגות של צלעות מקבילות יש בצורה?' : 'כמה צלעות שוות יש בצורה?', visual: quad({ pts: sh.pts, rightAngles: sh.right, equal: sh.equal }), hints: ['זווית ישרה מסומנת בריבוע קטן.', 'קווים קטנים על צלעות מסמנים שהן שוות.'], solution: `<p>התשובה: ${val}.</p>` }, val);
  }
  // prop: איזו צורה...
  const qs = [
    { q: 'לאיזו צורה יש 4 צלעות שוות ו-4 זוויות ישרות?', multi: false, c: [0] },
    { q: 'לאילו צורות יש 4 צלעות שוות? <small>({סמני|סמן} את כל התשובות הנכונות)</small>', multi: true, c: [0, 2] },
    { q: 'לאילו צורות יש 4 זוויות ישרות? <small>({סמני|סמן} את כל התשובות הנכונות)</small>', multi: true, c: [0, 1] },
    { q: 'לאילו צורות יש שני זוגות של צלעות מקבילות? <small>({סמני|סמן} את כל התשובות הנכונות)</small>', multi: true, c: [0, 1, 2] },
  ];
  const it = pick(L === 1 ? qs.slice(0, 1).concat(qs.slice(1, 3)) : qs);
  const opts = ['ריבוע', 'מלבן', 'מעוין'];
  return Q({ sub: 'geo_quads', level: L, type: it.multi ? 'multi' : 'mc', prompt: it.q, choices: opts, answer: it.multi ? { kind: 'multi', correct: it.c } : { kind: 'mc', correct: it.c[0] }, answerText: it.c.map((i) => opts[i]).join(', '), hints: ['ריבוע: 4 צלעות שוות + 4 זוויות ישרות. מלבן: 4 זוויות ישרות. מעוין: 4 צלעות שוות.', '{זכרי|זכור}: ריבוע הוא גם מלבן וגם מעוין!'], solution: `<p>${it.c.map((i) => opts[i]).join(', ')}.</p><p>ריבוע הוא מקרה מיוחד: יש לו את כל התכונות של המלבן ושל המעוין.</p>` });
}

function geoAreaPerim(L) {
  const cm = 'ס״מ', cm2 = 'סמ״ר', m = 'מטר', m2 = 'מ״ר';
  if (L === 1) {
    const w = r(2, 7), h = r(2, 5), ask = pick(['area', 'perim', 'area', 'perim', 'unit']);
    if (ask === 'unit') {
      const isA = chance(0.5);
      return Q({ sub: 'geo_area_perim', level: L, type: 'mc', prompt: `באיזו יחידה מודדים ${isA ? '<b>שטח</b>' : '<b>היקף</b>'} של מלבן שצלעותיו נמדדות בסנטימטרים?`, choices: [cm, cm2], answer: { kind: 'mc', correct: isA ? 1 : 0 }, answerText: isA ? cm2 : cm, hints: ['היקף = אורך המסגרת (קו) ← ס״מ.', 'שטח = כמה משבצות בפנים ← סמ״ר (סנטימטר מרובע).'], solution: `<p>${isA ? 'שטח מודדים ביחידות ריבועיות — <b>סמ״ר</b>.' : 'היקף הוא אורך — <b>ס״מ</b>.'}</p>` });
    }
    const grid = chance(0.6);
    const vis = rectFig(w, h, { grid, unit: cm, labelW: grid ? '' : null, labelH: grid ? '' : null });
    if (ask === 'area') return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w, h, ask: 'area' }, prompt: grid ? 'כל משבצת היא סמ״ר אחד. מה שטח המלבן?' : 'מה שטח המלבן?', visual: vis, unit: cm2, hints: ['שטח = כמה משבצות יש בתוך המלבן.', `אפשר לחשב: אורך ${X} רוחב = ${M(`${w} ${X} ${h}`)}`], solution: `<p>שטח מלבן = אורך ${X} רוחב:</p>${lines([`${w} ${X} ${h} = ${w * h}`])}${rectFig(w, h, { grid: true, mode: 'area', labelW: `${w}`, labelH: `${h}` })}<p>השטח: ${w * h} סמ״ר.</p>`, steps: [{ label: `${M(`${w} ${X} ${h}`)} = ?`, value: w * h }] }, w * h);
    return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w, h, ask: 'perim' }, prompt: grid ? 'אורך הצלע של כל משבצת הוא ס״מ אחד. מה היקף המלבן?' : 'מה היקף המלבן?', visual: vis, unit: cm, hints: ['היקף = אורך המסגרת מסביב.', `{חברי|חבר} את כל 4 הצלעות: ${M(`${w} + ${h} + ${w} + ${h}`)}`], solution: `<p>היקף = סכום כל הצלעות:</p>${lines([`${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}`])}${rectFig(w, h, { grid, mode: 'perim', labelW: `${w}`, labelH: `${h}` })}<p>ההיקף: ${2 * (w + h)} ס״מ.</p>`, steps: [{ label: `${M(`${w} + ${h} + ${w} + ${h}`)} = ?`, value: 2 * (w + h) }] }, 2 * (w + h));
  }
  if (L === 2) {
    const k = pick(['rect', 'rect', 'square', 'word']);
    if (k === 'word') {
      const t = pick([
        () => { const a = r(10, 20), b = r(6, 12); return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w: a, h: b, ask: 'area', u: 'm' }, prompt: `אולם ההתעמלות בצורת מלבן שאורכו ${a} מטרים ורוחבו ${b} מטרים. מה שטח האולם?`, unit: m2, hints: ['שטח מלבן = אורך × רוחב.', 'שטח מודדים במ״ר (מטר מרובע).'], solution: lines([`${a} ${X} ${b} = ${a * b}`]) + P(`שטח האולם: ${a * b} מ״ר.`) }, a * b); },
        () => { const a = r(10, 20), b = r(6, 12); return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w: a, h: b, ask: 'perim', u: 'm' }, prompt: `רוצים להדביק סרט קישוט מסביב לשטיח ההתעמלות. השטיח מלבני, אורכו ${a} מטרים ורוחבו ${b} מטרים. כמה מטרים של סרט צריך?`, unit: m, hints: ['"מסביב" — זה היקף!', 'היקף = סכום כל הצלעות.'], solution: lines([`${a} + ${b} + ${a} + ${b} = ${2 * (a + b)}`]) + P(`צריך ${2 * (a + b)} מטרים של סרט.`) }, 2 * (a + b)); },
        () => { const s = r(5, 12); return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w: s, h: s, ask: 'area', u: 'm' }, prompt: `שטיח התעמלות ריבועי, אורך צלעו ${s} מטרים. מה שטח השטיח?`, unit: m2, hints: ['שטח ריבוע = צלע × צלע.'], solution: lines([`${s} ${X} ${s} = ${s * s}`]) + P(`השטח: ${s * s} מ״ר.`) }, s * s); },
      ]);
      return t();
    }
    if (k === 'square') {
      const s = r(3, 12), ask = pick(['area', 'perim']);
      return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w: s, h: s, ask }, prompt: ask === 'area' ? `מה שטחו של ריבוע שאורך צלעו ${s} ס״מ?` : `מה היקפו של ריבוע שאורך צלעו ${s} ס״מ?`, visual: rectFig(s, s, { unit: cm, mode: ask }), unit: ask === 'area' ? cm2 : cm, hints: ask === 'area' ? ['שטח ריבוע = צלע × צלע.'] : ['בריבוע 4 צלעות שוות.', `היקף = ${M(`4 ${X} ${s}`)}`], solution: ask === 'area' ? lines([`${s} ${X} ${s} = ${s * s}`]) + P(`השטח: ${s * s} סמ״ר.`) : lines([`${s} + ${s} + ${s} + ${s} = 4 ${X} ${s} = ${4 * s}`]) + P(`ההיקף: ${4 * s} ס״מ.`), steps: [{ label: ask === 'area' ? `${M(`${s} ${X} ${s}`)} = ?` : `${M(`4 ${X} ${s}`)} = ?`, value: ask === 'area' ? s * s : 4 * s }] }, ask === 'area' ? s * s : 4 * s);
    }
    let w = r(4, 15), h = r(2, 10); if (w === h) w++;
    const ask = pick(['area', 'perim']);
    return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w, h, ask }, prompt: ask === 'area' ? `למלבן אורך ${w} ס״מ ורוחב ${h} ס״מ. מה שטחו?` : `למלבן אורך ${w} ס״מ ורוחב ${h} ס״מ. מה היקפו?`, visual: rectFig(w, h, { unit: cm, mode: ask }), unit: ask === 'area' ? cm2 : cm, hints: ask === 'area' ? ['שטח מלבן = אורך × רוחב.'] : ['היקף = סכום כל 4 הצלעות.', `או: ${M(`(${w} + ${h}) ${X} 2`)}`], solution: ask === 'area' ? lines([`${w} ${X} ${h} = ${w * h}`]) + P(`השטח: ${w * h} סמ״ר.`) : lines([`${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}`]) + P(`ההיקף: ${2 * (w + h)} ס״מ.`), steps: [{ label: ask === 'area' ? `${M(`${w} ${X} ${h}`)} = ?` : `${M(`${w} + ${h} + ${w} + ${h}`)} = ?`, value: ask === 'area' ? w * h : 2 * (w + h) }] }, ask === 'area' ? w * h : 2 * (w + h));
  }
  // L3 – בעיות הפוכות והשוואות
  const k = pick(['sqside', 'rectside', 'areaside', 'compare', 'unit2']);
  if (k === 'sqside') { const s = r(3, 15); return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w: s, h: s, ask: 'sqside' }, prompt: `היקף של ריבוע הוא ${4 * s} ס״מ. מה אורך צלע הריבוע?`, unit: cm, hints: ['בריבוע 4 צלעות שוות.', `${M(`${4 * s} ${D} 4`)}`], solution: lines([`${4 * s} ${D} 4 = ${s}`]) + P(`אורך הצלע: ${s} ס״מ.`) }, s); }
  if (k === 'rectside') { const w = r(5, 15), h = r(2, 9); const p = 2 * (w + h); return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w, h, ask: 'rectside' }, prompt: `היקף של מלבן הוא ${p} ס״מ. אורך המלבן ${w} ס״מ. מה רוחב המלבן?`, unit: cm, hints: [`שתי צלעות האורך יחד: ${M(`${w} + ${w} = ${2 * w}`)}`, `מה שנשאר מההיקף — שתי צלעות הרוחב.`], solution: lines([`${w} + ${w} = ${2 * w}`, `${p} ${MI} ${2 * w} = ${p - 2 * w}`, `${p - 2 * w} ${D} 2 = ${h}`]) + P(`הרוחב: ${h} ס״מ.`) }, h); }
  if (k === 'areaside') { const w = r(3, 12), h = r(2, 9); return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w, h, ask: 'areaside' }, prompt: `שטח של מלבן הוא ${w * h} סמ״ר. אורך המלבן ${w} ס״מ. מה רוחב המלבן?`, unit: cm, hints: ['שטח = אורך × רוחב.', `איזה מספר כפול ${w} נותן ${w * h}? אפשר להיעזר בלוח הכפל.`], solution: lines([`${w * h} ${D} ${w} = ${h}`]) + P(`הרוחב: ${h} ס״מ. בדיקה: ${M(`${w} ${X} ${h} = ${w * h}`)} ✔`) }, h); }
  if (k === 'unit2') {
    const w = r(4, 12), h = r(2, 8), isA = chance(0.5);
    const correct = isA ? `${w * h} סמ״ר` : `${2 * (w + h)} ס״מ`;
    return mcQ({ sub: 'geo_area_perim', level: L, prompt: `למלבן אורך ${w} ס״מ ורוחב ${h} ס״מ. מה ${isA ? 'השטח' : 'ההיקף'} שלו?`, visual: rectFig(w, h, { unit: cm }), fmtChoice: (c) => c, hints: ['{שימי|שים} לב גם למספר וגם ליחידת המידה!'], solution: P(isA ? `שטח: ${M(`${w} ${X} ${h} = ${w * h}`)} סמ״ר.` : `היקף: ${M(`${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}`)} ס״מ.`) }, correct, isA ? [`${w * h} ס״מ`, `${2 * (w + h)} סמ״ר`, `${2 * (w + h)} ס״מ`] : [`${2 * (w + h)} סמ״ר`, `${w * h} סמ״ר`, `${w * h} ס״מ`]);
  }
  // compare
  let a1, b1, a2, b2; do { a1 = r(3, 10); b1 = r(2, 8); a2 = r(3, 10); b2 = r(2, 8); } while (a1 * b1 === a2 * b2);
  return numQ({ sub: 'geo_area_perim', level: L, vert: { op: 'rect', w: a1, h: b1, w2: a2, h2: b2, ask: 'compare' }, prompt: `למלבן א׳ אורך ${a1} ס״מ ורוחב ${b1} ס״מ. למלבן ב׳ אורך ${a2} ס״מ ורוחב ${b2} ס״מ. בכמה סמ״ר גדול השטח של המלבן הגדול יותר?`, unit: cm2, hints: ['{חשבי|חשוב} את שטח כל מלבן.', 'אחר כך {חסרי|חסר}: הגדול פחות הקטן.'], solution: lines([`${a1} ${X} ${b1} = ${a1 * b1}`, `${a2} ${X} ${b2} = ${a2 * b2}`, `${Math.max(a1 * b1, a2 * b2)} ${MI} ${Math.min(a1 * b1, a2 * b2)} = ${Math.abs(a1 * b1 - a2 * b2)}`]), steps: [{ label: 'שטח מלבן א׳ = ?', value: a1 * b1 }, { label: 'שטח מלבן ב׳ = ?', value: a2 * b2 }, { label: 'ההפרש = ?', value: Math.abs(a1 * b1 - a2 * b2) }] }, Math.abs(a1 * b1 - a2 * b2));
}

// =====================================================================
// פרק ה׳ – דיאגרמות
// =====================================================================
const DATASETS = [
  { title: 'מספר המשתתפות בחוגים', cats: ['התעמלות', 'ריקוד', 'שחייה', 'ציור', 'שחמט'], y: 'משתתפות', who: 'משתתפות', inq: (c) => `בחוג ${c}` },
  { title: 'סרטי התעמלות לפי צבע', cats: ['ורוד', 'סגול', 'תכלת', 'צהוב', 'לבן'], y: 'סרטים', who: 'סרטים', inq: (c) => `בצבע ${c}` },
  { title: 'דקות אימון של {N} בשבוע', cats: ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳'], y: 'דקות', who: 'דקות', inq: (c) => `ביום ${c}` },
  { title: 'ספרים שקראו התלמידים', cats: ['ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר', 'ינואר'], y: 'ספרים', who: 'ספרים', inq: (c) => `בחודש ${c}` },
  { title: 'תלמידים שיצאו לטיול', cats: ['ה׳1', 'ה׳2', 'ה׳3', 'ה׳4', 'ה׳5'], y: 'תלמידים', who: 'תלמידים', inq: (c) => `מכיתה ${c}` },
  { title: 'כלי התעמלות במחסן', cats: ['חישוקים', 'כדורים', 'אלות', 'סרטים', 'חבלים'], y: 'כלים', who: 'כלים', inq: (c) => `של ${c}` },
];
function chartData(L) {
  const ds = pick(DATASETS);
  const n = L === 1 ? r(3, 4) : 5;
  const [step, max] = L === 1 ? pick([[1, 10], [2, 20]]) : L === 2 ? [5, 50] : pick([[10, 100], [20, 200]]);
  const vals = shuffle([...Array(max / step).keys()].map((i) => (i + 1) * step)).slice(0, n);
  return { ...ds, cats: ds.cats.slice(0, n), values: vals, step, max };
}
function chartRead(L) {
  const c = chartData(L);
  const vis = barChart({ title: c.title, yLabel: c.y, cats: c.cats, values: c.values, step: c.step, max: c.max });
  const kinds = L === 1 ? ['val', 'max', 'min', 'diff'] : L === 2 ? ['val', 'diff', 'sum', 'max', 'min', 'more'] : ['sum', 'diff', 'two', 'more', 'diff2'];
  const k = pick(kinds);
  const i = r(0, c.cats.length - 1); let j; do { j = r(0, c.cats.length - 1); } while (j === i);
  const vi = c.values[i], vj = c.values[j];
  const readHint = `{מצאי|מצא} את העמודה, {ועקבי|ועקוב} בעזרת האצבע מראש העמודה אל ציר המספרים.`;
  const solTable = `<p>הנתונים בדיאגרמה:</p><ul>${c.cats.map((x, t) => `<li>${x}: ${c.values[t]}</li>`).join('')}</ul>`;
  const base = { sub: 'chart_read', level: L, visual: vis };
  const cs = { title: c.title, y: c.y, cats: c.cats, values: c.values, step: c.step, max: c.max };
  const V = (kk) => ({ op: 'chart', c: cs, k: kk, i, j });
  if (k === 'val') return numQ({ ...base, vert: V('val'), prompt: `כמה ${c.who} ${c.inq(c.cats[i])}?`, hints: [readHint, `כל קו בציר שווה ${c.step}.`], solution: `<p>ראש העמודה של "${c.cats[i]}" מגיע ל-${vi}.</p>` }, vi);
  if (k === 'max' || k === 'min') {
    const v = k === 'max' ? Math.max(...c.values) : Math.min(...c.values); const idx = c.values.indexOf(v);
    return mcQ({ ...base, vert: V(k), prompt: k === 'max' ? 'לאיזו עמודה יש את הנתון <b>הגדול ביותר</b>?' : 'לאיזו עמודה יש את הנתון <b>הקטן ביותר</b>?', fmtChoice: (x) => x, hints: [k === 'max' ? '{חפשי|חפש} את העמודה הגבוהה ביותר.' : '{חפשי|חפש} את העמודה הנמוכה ביותר.'], solution: `<p>העמודה של "${c.cats[idx]}" ${k === 'max' ? 'הגבוהה' : 'הנמוכה'} ביותר (${v}).</p>`, nChoices: c.cats.length - 1 }, c.cats[idx], c.cats.filter((_, t) => t !== idx));
  }
  if (k === 'diff' || k === 'more') {
    const [a, b] = vi > vj ? [i, j] : [j, i];
    return numQ({ ...base, vert: V(k), prompt: k === 'diff' ? `מה ההפרש בין ${c.cats[a]} לבין ${c.cats[b]}?` : `בכמה ${c.who} יותר ${c.inq(c.cats[a])} מאשר ${c.inq(c.cats[b])}?`, hints: [readHint, 'הפרש / "בכמה יותר" — {מחסרות|מחסרים}: הגדול פחות הקטן.'], solution: `${lines([`${c.values[a]} ${MI} ${c.values[b]} = ${c.values[a] - c.values[b]}`])}` }, c.values[a] - c.values[b]);
  }
  if (k === 'sum') { const s = c.values.reduce((x, y) => x + y, 0); return numQ({ ...base, vert: V('sum'), prompt: `כמה ${c.who} יש בסך הכול (בכל העמודות יחד)?`, hints: ['{קראי|קרא} את הערך של כל עמודה.', '{חברי|חבר} את כל הערכים.'], solution: `${solTable}${lines([c.values.join(' + ') + ' = ' + s])}` }, s); }
  if (k === 'two') return numQ({ ...base, vert: V('two'), prompt: `כמה ${c.who} ${c.inq(c.cats[i])} ו${c.inq(c.cats[j])} יחד?`, hints: [readHint, '{חברי|חבר} את שני הערכים.'], solution: lines([`${vi} + ${vj} = ${vi + vj}`]) }, vi + vj);
  // diff2: ההפרש בין הגדול לקטן
  const mx = Math.max(...c.values), mn = Math.min(...c.values);
  return numQ({ ...base, vert: V('diff2'), prompt: 'מה ההפרש בין הנתון הגדול ביותר לנתון הקטן ביותר?', hints: ['{מצאי|מצא} את העמודה הגבוהה ביותר ואת הנמוכה ביותר.', '{חסרי|חסר}: גדול פחות קטן.'], solution: lines([`${mx} ${MI} ${mn} = ${mx - mn}`]) }, mx - mn);
}
function chartComplete(L) {
  let c, miss, info, val, tries = 0;
  for (;;) {
    tries++;
    c = chartData(L); miss = r(0, c.cats.length - 1); val = c.values[miss];
    const others = c.values.filter((_, t) => t !== miss); const total = c.values.reduce((a, b) => a + b, 0);
    const kind = L === 1 ? pick(['more', 'less']) : pick(['total', 'more', 'less', 'total']);
    let ref = r(0, c.cats.length - 1); if (ref === miss) ref = (ref + 1) % c.cats.length;
    const d = val - c.values[ref];
    if (kind === 'total') { info = { v: { k: 'total', total }, t: `בסך הכול יש ${total} ${c.who}.`, sol: `${lines([`${others.join(' + ')} = ${total - val}`, `${total} ${MI} ${total - val} = ${val}`])}`, hint: ['{חברי|חבר} את כל העמודות {שאת|שאתה} רואה.', `{חסרי|חסר} את הסכום מ-${total}.`] }; break; }
    if (kind === 'more' && d > 0) { info = { v: { k: 'cmore', ref, d }, t: `${c.inq(c.cats[miss])} יש ${d} ${c.who} <b>יותר</b> מאשר ${c.inq(c.cats[ref])}.`, sol: lines([`${c.values[ref]} + ${d} = ${val}`]), hint: [`{קראי|קרא} כמה ${c.inq(c.cats[ref])}: ${c.values[ref]}.`, `{הוסיפי|הוסף} ${d}.`] }; break; }
    if (kind === 'less' && d < 0) { info = { v: { k: 'cless', ref, d: -d }, t: `${c.inq(c.cats[miss])} יש ${-d} ${c.who} <b>פחות</b> מאשר ${c.inq(c.cats[ref])}.`, sol: lines([`${c.values[ref]} ${MI} ${-d} = ${val}`]), hint: [`{קראי|קרא} כמה ${c.inq(c.cats[ref])}: ${c.values[ref]}.`, `{חסרי|חסר} ${-d}.`] }; break; }
  }
  const chartArgs = { title: c.title, yLabel: c.y, cats: c.cats, values: c.values, step: c.step, max: c.max, missing: miss };
  const solution = `${info.sol}<p>הנתון החסר: ${val}.</p>${barChart({ ...chartArgs, missing: -1 })}`;
  const vert = { op: 'chart', c: { title: c.title, y: c.y, cats: c.cats, values: c.values, step: c.step, max: c.max, miss }, ...info.v };
  if (chance(0.5)) return Q({ sub: 'chart_complete', level: L, vert, type: 'bar', prompt: `העמודה של "${c.cats[miss]}" חסרה. ${info.t}<br>{לחצי|לחץ} בתוך המסגרת המקווקוות כדי לצייר את העמודה בגובה הנכון.`, inter: chartArgs, answer: { kind: 'bar', value: val }, answerText: `${val}`, hints: info.hint, solution });
  return numQ({ sub: 'chart_complete', level: L, vert, prompt: `העמודה של "${c.cats[miss]}" חסרה. ${info.t} כמה ${c.who} ${c.inq(c.cats[miss])}?`, visual: barChart(chartArgs), hints: info.hint, solution }, val);
}


// =====================================================================
// =====================================================================
// 🧩 שאלות אתגר — שאלות חשיבה מקוריות, רק בנושאים של המורה (לא נכנס למבחן)
// =====================================================================
function chNumbers(L) {
  const sub = 'ch_numbers';
  const kinds = L === 1 ? ['hall', 'hall', 'buy', 'digit'] : L === 2 ? ['hall', 'buy', 'digit', 'paren', 'compare'] : ['paren', 'compare', 'digit', 'buy2', 'hall'];
  const k = pick(kinds), n = pick(NAMES);
  if (k === 'hall') {
    const a = r(2, L === 1 ? 5 : 9), b = r(2, L === 1 ? 5 : 9), c = r(2, L === 1 ? 4 : 8), d = r(2, L === 1 ? 4 : 8);
    const row = a + b + 1, rows = c + d + 1, res = row * rows;
    return numQ({ sub, level: L, prompt: `באולם המופעים הכיסאות מסודרים בשורות, ובכל שורה אותו מספר כיסאות. ${n} יושבת באחד הכיסאות: מימינה ${a} כיסאות ומשמאלה ${b} כיסאות. לפניה ${c} שורות ומאחוריה ${d} שורות. כמה כיסאות יש באולם?`, unit: 'כיסאות',
      hints: [`כמה כיסאות בשורה של ${n}? אל {תשכחי|תשכח} את הכיסא שלה!`, `כמה שורות יש? גם השורה שלה נחשבת.`, '{כפלי|כפול}: כיסאות בשורה × מספר השורות.'],
      steps: [{ label: `כיסאות בשורה: ${M(`${a} + ${b} + 1`)} = ?`, value: row }, { label: `שורות: ${M(`${c} + ${d} + 1`)} = ?`, value: rows }, { label: `${M(`${row} ${X} ${rows}`)} = ?`, value: res }],
      solution: `<p>בשורה: ${a} + ${b} + הכיסא של ${n} = ${row} כיסאות.</p><p>שורות: ${c} + ${d} + השורה שלה = ${rows} שורות.</p>${lines([`${row} ${X} ${rows} = ${res}`])}<p>💡 הטעות הנפוצה: לשכוח את הכיסא ואת השורה של ${n} עצמה.</p>` }, res);
  }
  if (k === 'buy' || k === 'buy2') {
    const price = k === 'buy' ? pick([6, 7, 8, 9, 12, 15]) : pick([14, 16, 18, 24, 25, 35]), have = price * r(4, k === 'buy' ? 9 : 15) + r(1, price - 1);
    const cnt = Math.floor(have / price), left = have - cnt * price;
    const askLeft = k === 'buy2' && chance(0.5);
    return numQ({ sub, level: L, prompt: `סרט התעמלות עולה ${price} ₪. ל${n} יש ${have} ₪. ${askLeft ? 'היא קנתה כמה שיותר סרטים. כמה שקלים נשארו לה?' : 'כמה סרטים היא יכולה לקנות לכל היותר?'}`, unit: askLeft ? '₪' : 'סרטים',
      hints: [`{חלקי|חלק}: ${M(`${have} ${D} ${price}`)}.`, askLeft ? 'השארית — זה הכסף שנשאר.' : 'השארית לא מספיקה לעוד סרט — לא מעגלים למעלה!'],
      solution: `${lines([`${have} ${D} ${price} = ${cnt} (שארית ${left})`])}<p>${askLeft ? `אחרי ${cnt} סרטים נשארו <b>${left}</b> ₪.` : `אפשר לקנות <b>${cnt}</b> סרטים. ה-${left} ₪ שנשארו לא מספיקים לעוד סרט.`}</p>` }, askLeft ? left : cnt);
  }
  if (k === 'digit') {
    // ספרה חסרה בכפל: a?b × m = תוצאה
    let a, m, pos;
    do { a = L === 1 ? r(12, 49) : L === 2 ? r(21, 99) : r(102, 499); m = r(3, 9); pos = r(0, String(a).length - 1); } while (String(a)[pos] === '0' && pos === 0);
    const s = String(a), dgt = Number(s[pos]), shown = s.slice(0, pos) + '?' + s.slice(pos + 1), res = a * m;
    return numQ({ sub, level: L, prompt: `איזו ספרה מסתתרת מאחורי ה-? ${M(`${shown} ${X} ${m} = ${fmt(res)}`)}`,
      hints: [`{נסי|נסה} לחשב ${M(`${fmt(res)} ${D} ${m}`)} — חילוק הוא הפעולה ההפוכה לכפל.`, '{בדקי|בדוק} את התשובה בכפל.'],
      solution: `<p>חילוק הופך את הכפל:</p>${lines([`${fmt(res)} ${D} ${m} = ${a}`])}<p>לכן הספרה החסרה היא <b>${dgt}</b>. בדיקה: ${M(`${a} ${X} ${m} = ${fmt(res)}`)} ✔</p>` }, dgt);
  }
  if (k === 'paren') {
    const a = r(2, 9), b = r(2, 9), c = r(2, 9);
    const forms = [
      { e: `(${a} + ${b}) ${X} ${c}`, v: (a + b) * c }, { e: `${a} + (${b} ${X} ${c})`, v: a + b * c },
    ];
    const want = forms[0].v; if (forms[1].v === want) throw new Error('same');
    const opts = [`(${a} + ${b}) ${X} ${c}`, `${a} + (${b} ${X} ${c})`, `${a} + ${b} ${X} ${c}`];
    return mcQ({ sub, level: L, prompt: `איפה {שמה|שם} את הסוגריים כדי שהתוצאה תהיה <b>${want}</b>?`, fmtChoice: (c) => M(c),
      hints: ['בלי סוגריים — כפל לפני חיבור.', `{חשבי|חשוב} כל אפשרות {ובדקי|ובדוק} מתי יוצא ${want}.`],
      solution: `<p>${M(`${a} + ${b} ${X} ${c} = ${a + b * c}`)} (כפל קודם)</p><p>${M(`(${a} + ${b}) ${X} ${c} = ${a + b} ${X} ${c} = ${want}`)} ✔</p><p>הסוגריים אומרים: את זה {עושות|עושים} קודם!</p>` }, opts[0], [opts[1], opts[2]]);
  }
  // compare: בלי לחשב — בכמה גדול?
  const a = r(12, L === 3 ? 99 : 40), m = r(L === 3 ? 11 : 3, L === 3 ? 25 : 9), up = chance(0.5);
  const b = up ? a + 1 : a - 1;
  return numQ({ sub, level: L, prompt: `בלי לחשב עד הסוף: בכמה ${M(`${b} ${X} ${m}`)} ${up ? 'גדול' : 'קטן'} מ-${M(`${a} ${X} ${m}`)}?`,
    hints: [`${M(`${b} ${X} ${m}`)} זה ${m} פעמים ${b}. כמה פעמים ${up ? 'יותר' : 'פחות'} מ-${a}?`, `ב-${b} יש ${up ? 'אחד יותר' : 'אחד פחות'} מאשר ב-${a} — וזה חוזר ${m} פעמים.`],
    solution: `<p>${M(`${b} ${X} ${m}`)} = ${m} פעמים ${b}. בכל פעם ${up ? 'יש 1 יותר' : 'יש 1 פחות'} מ-${a}, ויש ${m} פעמים — לכן ההפרש הוא <b>${m}</b>.</p>${lines([`${a} ${X} ${m} = ${a * m}`, `${b} ${X} ${m} = ${b * m}`])}<p>זה חוק הפילוג בפעולה! 🪄</p>` }, m);
}

function chFracs(L) {
  const sub = 'ch_fracs';
  const kinds = L === 1 ? ['together', 'missing', 'between'] : L === 2 ? ['together', 'missing', 'myth', 'ribbon', 'between'] : ['ribbon', 'myth', 'missing', 'together', 'between'];
  const k = pick(kinds), n = pick(NAMES), n2 = pick(NAMES.filter((x) => x !== n));
  if (k === 'together') {
    // יחד אכלו (חצי / שלושה רבעים / שלם) — אחת אכלה x, כמה השנייה?
    const [tp, tq] = L === 1 ? pick([[1, 2], [1, 1]]) : pick([[1, 2], [3, 4], [2, 3], [1, 1]]);
    const d = pick([tq * 2, tq * 4, tq * 3].filter((x) => x <= 12)); const T = (tp * d) / tq, a = r(1, T - 1);
    const total = tq === 1 ? 'פיצה שלמה' : `${M(F(tp, tq))} פיצה`;
    return fracQ({ sub, level: L, prompt: `${n} ו${n2} אכלו יחד ${total}. ${n} אכלה ${M(F(a, d))} מהפיצה. איזה חלק מהפיצה אכלה ${n2}?`,
      hints: [`{כתבי|כתוב} את ${tq === 1 ? 'השלם' : M(F(tp, tq))} בחלקים של ${d}: ${tq === 1 ? M(`1 = ${F(d, d)}`) : M(`${F(tp, tq)} = ${F('?', d)}`)}`, `{חסרי|חסר}: כמה חסר ל-${M(F(a, d))} כדי להגיע ל-${M(F(T, d))}?`],
      solution: `<p>${tq === 1 ? 'פיצה שלמה' : M(F(tp, tq))} = ${M(F(T, d))}.</p>${lines([`${F(T, d)} ${MI} ${F(a, d)} = ${F(T - a, d)}`])}<p>💡 צריך קודם "לתרגם" את הכמות שאכלו יחד לחלקים של ${d}.</p>` }, T - a, d);
  }
  if (k === 'missing') {
    // לאיזה שבר חסר פחות כדי להגיע לשלם?
    let a, b, c, d; do { b = r(3, L === 1 ? 8 : 12); d = r(3, L === 1 ? 8 : 12); a = b - 1; c = d - 1; if (L >= 2 && chance(0.5)) { a = b - r(1, 2); c = d - r(1, 2); } } while (b === d || a < 1 || c < 1 || a * d === c * b || (b - a) * d === (d - c) * b);
    const A = F(a, b), C = F(c, d), bigger = a * d > c * b ? A : C;
    return mcQ({ sub, level: L, prompt: `איזה שבר גדול יותר? ${M(A)} או ${M(C)} <small>(רמז: {חשבי|חשוב} כמה חסר לכל אחד מהם כדי להגיע לשלם)</small>`, fmtChoice: (x) => (x === 'שווים' ? x : M(x)),
      hints: [`ל-${M(A)} חסר ${M(F(b - a, b))} עד השלם, ול-${M(C)} חסר ${M(F(d - c, d))}.`, 'למי שחסר <b>פחות</b> — הוא הגדול יותר. חלקים קטנים יותר = חסר פחות.'],
      solution: `<p>ל-${M(A)} חסר ${M(F(b - a, b))}, ול-${M(C)} חסר ${M(F(d - c, d))}.</p><p>השבר שחסר לו פחות קרוב יותר לשלם — לכן ${M(bigger)} גדול יותר.</p>` }, bigger, [bigger === A ? C : A, 'שווים']);
  }
  if (k === 'between') {
    const d = pick(L === 1 ? [4, 5, 6, 8] : [6, 8, 10, 12]), lo = r(1, d - 3), hi = lo + r(2, Math.min(3, d - 1 - lo));
    const mid = r(lo + 1, hi - 1);
    const wrong = [F(lo, d), F(hi + 1 <= d ? hi + 1 : d, d), F(d, lo)].filter((x) => x !== F(mid, d));
    return mcQ({ sub, level: L, prompt: `איזה שבר נמצא <b>בין</b> ${M(F(lo, d))} ל-${M(F(hi, d))}?`, fmtChoice: (x) => M(x),
      hints: ['כל השברים עם אותו מכנה — {השווי|השווה} רק את המונים.', `צריך מונה שגדול מ-${lo} וקטן מ-${hi}.`],
      solution: `<p>המכנה שווה (${d}), אז {מחפשות|מחפשים} מונה בין ${lo} ל-${hi}: ${M(F(mid, d))} ✔</p>${numberLine({ max: 1, div: d, mark: mid })}` }, F(mid, d), wrong);
  }
  if (k === 'myth') {
    // "המספרים גדולים יותר — השבר גדול יותר?" נכון / לא נכון
    const pairs = [[1, 2, 2, 6], [2, 3, 3, 9], [1, 3, 2, 8], [3, 4, 4, 8], [1, 2, 3, 10], [2, 5, 3, 10], [1, 4, 2, 10], [2, 3, 4, 8], [1, 4, 3, 8], [1, 3, 3, 6], [2, 5, 3, 6], [1, 2, 4, 6], [1, 3, 4, 9], [1, 2, 3, 6], [1, 4, 3, 12]];
    const [a, b, c, d] = pick(pairs), big = c * b > a * d, eq = c * b === a * d;
    const ans = big ? 'נכון' : 'לא נכון';
    return mcQ({ sub, level: L, prompt: `${n} אמרה: "ב-${M(F(c, d))} גם המונה וגם המכנה גדולים יותר מאשר ב-${M(F(a, b))}, אז ${M(F(c, d))} גדול יותר." האם ${n} צודקת?`, fmtChoice: (x) => x,
      hints: ['{הרחיבי|הרחב} את שני השברים למכנה משותף, ואז {השווי|השווה}.', `מכנה משותף ל-${b} ול-${d}: ${lcm(b, d)}.`],
      solution: `<p>${M(`${F(a, b)} = ${F((a * lcm(b, d)) / b, lcm(b, d))}`)} ו-${M(`${F(c, d)} = ${F((c * lcm(b, d)) / d, lcm(b, d))}`)}.</p><p>${eq ? 'הם <b>שווים</b>' : big ? `${M(F(c, d))} באמת גדול יותר` : `${M(F(c, d))} דווקא <b>קטן</b> יותר`} — לכן ${n} ${big ? 'צודקת' : '<b>לא</b> צודקת'}.</p><p>💡 מספרים גדולים בשבר לא אומרים שהשבר גדול!</p>` }, ans, [big ? 'לא נכון' : 'נכון']);
  }
  // ribbon: מסרט שלם גזרו חלק, ואחר כך עוד חלק — כמה נשאר?
  const [d1, d2] = pick(L === 2 ? [[4, 8], [2, 4], [2, 8], [3, 6]] : [[4, 8], [3, 6], [2, 6], [4, 12], [3, 12], [2, 10]]);
  const a = r(1, d1 - 1), Lc = lcm(d1, d2); let b; do { b = r(1, d2 - 1); } while (a * (Lc / d1) + b * (Lc / d2) >= Lc);
  const used = a * (Lc / d1) + b * (Lc / d2);
  return fracQ({ sub, level: L, prompt: `${n} קיבלה סרט התעמלות שלם. לקישוט הראשון היא גזרה ${M(F(a, d1))} מהסרט, ולקישוט השני עוד ${M(F(b, d2))} מהסרט. איזה חלק מהסרט נשאר?`,
    hints: ['קודם {חשבי|חשוב} כמה גזרה בסך הכול.', `מכנה משותף: ${Lc}.`, `ואז {חסרי|חסר} מהשלם: ${M(`1 = ${F(Lc, Lc)}`)}.`],
    steps: [{ label: 'מכנה משותף = ?', value: Lc }, { label: `גזרה בסך הכול: ? חלקים מתוך ${Lc}`, value: used }, { label: `נשאר: ? חלקים מתוך ${Lc}`, value: Lc - used }],
    solution: `${lines([`${F(a, d1)} + ${F(b, d2)} = ${F(a * (Lc / d1), Lc)} + ${F(b * (Lc / d2), Lc)} = ${F(used, Lc)}`, `1 ${MI} ${F(used, Lc)} = ${F(Lc, Lc)} ${MI} ${F(used, Lc)} = ${F(Lc - used, Lc)}`])}${fbar(Lc, [...Array(used).keys()], { width: 240, height: 36 })}<p>החלקים הלבנים — זה מה שנשאר.</p>` }, Lc - used, Lc);
}

function chGeo(L) {
  const sub = 'ch_geo';
  const kinds = L === 1 ? ['side', 'side', 'sqArea', 'chart'] : L === 2 ? ['side', 'sqArea', 'samePerim', 'chart', 'areaPerim'] : ['areaPerim', 'samePerim', 'chart', 'sqArea', 'fence'];
  const k = pick(kinds), n = pick(NAMES);
  if (k === 'side') {
    const a = r(2, L === 1 ? 9 : 15), b = r(2, L === 1 ? 9 : 15); if (a === b) throw new Error('sq');
    const P = 2 * (a + b);
    return numQ({ sub, level: L, prompt: `היקף של מלבן הוא ${P} ס״מ. אורך צלע אחת שלו ${a} ס״מ. מה אורך הצלע הסמוכה לה?`, unit: 'ס״מ', visual: rectFig(a, b, { labelW: `${a} ס״מ`, labelH: '?' }),
      hints: ['במלבן יש שתי צלעות ארוכות ושתי קצרות, והן שוות בזוגות.', `${M(`${P} ${D} 2`)} = אורך + רוחב.`],
      solution: `${lines([`${P} ${D} 2 = ${P / 2}`, `${P / 2} ${MI} ${a} = ${b}`])}<p>חצי היקף = צלע אחת + הצלע הסמוכה לה. לכן הצלע היא <b>${b}</b> ס״מ.</p>` }, b);
  }
  if (k === 'sqArea') {
    const s = r(2, L === 1 ? 9 : 12), P = 4 * s;
    return numQ({ sub, level: L, prompt: `היקף של ריבוע הוא ${P} ס״מ. מה השטח שלו?`, unit: 'סמ״ר',
      hints: ['בריבוע כל 4 הצלעות שוות.', `${M(`${P} ${D} 4`)} = אורך צלע. ואז שטח = צלע × צלע.`],
      steps: [{ label: `אורך צלע: ${M(`${P} ${D} 4`)} = ?`, value: s }, { label: `שטח: ${M(`${s} ${X} ${s}`)} = ?`, value: s * s }],
      solution: `${lines([`${P} ${D} 4 = ${s}`, `${s} ${X} ${s} = ${s * s}`])}<p>השטח: <b>${s * s}</b> סמ״ר. 💡 קודם {מוצאות|מוצאים} את הצלע מההיקף, ורק אז {מחשבות|מחשבים} שטח.</p>` }, s * s);
  }
  if (k === 'samePerim') {
    // שני מלבנים עם אותו היקף — למי שטח גדול יותר?
    const half = r(8, L === 2 ? 12 : 16); let a = r(1, half - 1), c = r(1, half - 1); if (a > half / 2) a = half - a; if (c > half / 2) c = half - c; if (a === c) throw new Error('same');
    const b = half - a, d = half - c, A1 = a * b, A2 = c * d, ask = pick(['area', 'perim']);
    const R1 = `מלבן א׳ (${a} על ${b})`, R2 = `מלבן ב׳ (${c} על ${d})`;
    const ans = ask === 'perim' ? 'ההיקפים שווים' : A1 > A2 ? R1 : R2;
    return mcQ({ sub, level: L, prompt: `מלבן א׳ הוא ${a} ס״מ על ${b} ס״מ. מלבן ב׳ הוא ${c} ס״מ על ${d} ס״מ. ${ask === 'perim' ? 'לאיזה מלבן היקף גדול יותר?' : 'לאיזה מלבן שטח גדול יותר?'}`, fmtChoice: (x) => x,
      hints: ['{חשבי|חשוב} לכל מלבן היקף ושטח.', 'היקף = מסביב. שטח = כמה משבצות בפנים.'],
      solution: `<p>היקף א׳: ${M(`2 ${X} (${a} + ${b}) = ${2 * half}`)}, היקף ב׳: ${M(`2 ${X} (${c} + ${d}) = ${2 * half}`)} — <b>שווים!</b></p><p>שטח א׳: ${M(`${a} ${X} ${b} = ${A1}`)}, שטח ב׳: ${M(`${c} ${X} ${d} = ${A2}`)}.</p><p>💡 היקף שווה לא אומר שטח שווה! ככל שהמלבן "מרובע" יותר — השטח גדול יותר.</p>` }, ans, [R1, R2, 'ההיקפים שווים', 'השטחים שווים'].filter((x) => x !== ans));
  }
  if (k === 'areaPerim') {
    const a = r(3, 12), b = r(3, 12); if (a === b) throw new Error('sq');
    const A = a * b;
    return numQ({ sub, level: L, prompt: `שטח של מלבן הוא ${A} סמ״ר. אורך צלע אחת שלו ${a} ס״מ. מה ההיקף של המלבן?`, unit: 'ס״מ',
      hints: [`שטח = אורך × רוחב. אז ${M(`${A} ${D} ${a}`)} = הצלע השנייה.`, 'ואז היקף = 2 × (אורך + רוחב).'],
      steps: [{ label: `הצלע השנייה: ${M(`${A} ${D} ${a}`)} = ?`, value: b }, { label: `היקף: ${M(`2 ${X} (${a} + ${b})`)} = ?`, value: 2 * (a + b) }],
      solution: `${lines([`${A} ${D} ${a} = ${b}`, `2 ${X} (${a} + ${b}) = ${2 * (a + b)}`])}<p>ההיקף: <b>${2 * (a + b)}</b> ס״מ.</p>` }, 2 * (a + b));
  }
  if (k === 'fence') {
    const a = r(4, 12), b = r(4, 12), gap = pick([1, 2]); if (a % gap || b % gap) throw new Error('gap');
    const P = 2 * (a + b), posts = P / gap;
    return numQ({ sub, level: L, prompt: `גינה בצורת מלבן היא ${a} מטר על ${b} מטר. מסביב לגינה מציבים עמודים לגדר: עמוד בכל פינה, וכל ${gap === 1 ? 'מטר' : '2 מטר'} עמוד. כמה עמודים צריך?`, unit: 'עמודים',
      hints: ['{חשבי|חשוב} קודם את ההיקף.', `סביב צורה סגורה — מספר העמודים שווה למספר הרווחים: ${M(`${P} ${D} ${gap}`)}.`],
      solution: `<p>היקף: ${M(`2 ${X} (${a} + ${b}) = ${P}`)} מטר.</p><p>בצורה סגורה (מסביב) — כל רווח מתחיל בעמוד, ולכן עמודים = רווחים: ${M(`${P} ${D} ${gap} = ${posts}`)}.</p><p>💡 ב<b>קו ישר</b> צריך עמוד אחד יותר מהרווחים, אבל <b>מסביב</b> — אותו מספר.</p>` }, posts);
  }
  // chart: "פי 2" / "בכמה יותר" נכון או לא
  const cats = ['כדור', 'חישוק', 'סרט', 'אלות'], step = pick([2, 5]);
  const vals = cats.map(() => r(1, 8) * step), i = r(0, 3); let j = r(0, 3); if (i === j) j = (i + 1) % 4;
  const twice = chance(0.5); if (twice) vals[i] = vals[j] * 2; if (vals[i] > 10 * step) throw new Error('tall');
  const max = Math.ceil(Math.max(...vals) / step + 1) * step, right = vals[i] === 2 * vals[j];
  return mcQ({ sub, level: L, prompt: `בדיאגרמה: כמה מתעמלות בחרו בכל מכשיר. ${n} אמרה: "את ה${cats[i]} בחרו פי 2 יותר מתעמלות מאשר את ה${cats[j]}." האם היא צודקת?`, visual: barChart({ title: 'המכשיר האהוב', yLabel: 'מתעמלות', cats, values: vals, step, max }), fmtChoice: (x) => x,
    hints: ['{קראי|קרא} את שני הערכים מהדיאגרמה.', `פי 2 = כפול 2. האם ${cats[j]} × 2 = ${cats[i]}?`],
    solution: `<p>${cats[i]}: ${vals[i]}, ${cats[j]}: ${vals[j]}. ${M(`${vals[j]} ${X} 2 = ${vals[j] * 2}`)} — ${right ? 'שווה, לכן היא <b>צודקת</b>.' : `לא ${vals[i]}, לכן היא <b>לא</b> צודקת.`}</p>` }, right ? 'נכון' : 'לא נכון', [right ? 'לא נכון' : 'נכון']);
}

// =====================================================================
// בונוס: טריקים 🪄 (לא חלק מרשימת המורה — לא נכנס למבחן ולמדליות)
// =====================================================================
function trickMul(L) {
  const kind = L === 1 ? pick(['x10', 'x100', 'x4', 'x4']) : L === 2 ? pick(['x5', 'x9', 'x4', 'x5', 'x9']) : pick(['x11', 'x11', 'x9', 'x5']);
  const sub = 'trick_mul';
  if (kind === 'x10' || kind === 'x100') {
    const z = kind === 'x10' ? 1 : 2, a = z === 1 ? r(12, 99) : r(3, 99), k = 10 ** z, res = a * k;
    return numQ({ sub, level: L, prompt: `טריק ה-${k}: ${M(`${a} ${X} ${k} = ?`)}`, hints: [`כפול ${k}? {הוסיפי|הוסף} ${'0'.repeat(z)} בסוף המספר.`],
      solution: `<p>כפול ${k} — {מוסיפות|מוסיפים} ${'0'.repeat(z)} בסוף:</p>${lines([`${a} ${X} ${k} = ${fmt(res)}`])}` }, res);
  }
  if (kind === 'x4') {
    const a = L === 1 ? r(11, 45) : r(26, 99), res = a * 4;
    return numQ({ sub, level: L, prompt: `טריק ה-4 (כפול 2, ושוב כפול 2): ${M(`${a} ${X} 4 = ?`)}`, hints: [`קודם ${M(`${a} ${X} 2`)}.`, 'ואת התוצאה — שוב כפול 2.'],
      steps: [{ label: `${M(`${a} ${X} 2`)} = ?`, value: a * 2 }, { label: `${M(`${a * 2} ${X} 2`)} = ?`, value: res }],
      solution: `<p>כפול 4 = כפול 2, ושוב כפול 2:</p>${lines([`${a} ${X} 2 = ${a * 2}`, `${a * 2} ${X} 2 = ${res}`])}` }, res);
  }
  if (kind === 'x5') {
    const a = L === 2 ? r(6, 49) * 2 : r(51, 199) * 2, res = a * 5;
    return numQ({ sub, level: L, prompt: `טריק ה-5 (כפול 10, ואז חצי): ${M(`${a} ${X} 5 = ?`)}`, hints: [`${M(`${a} ${X} 10`)} = ?`, 'ואת התוצאה {חלקי|חלק} ב-2.'],
      steps: [{ label: `${M(`${a} ${X} 10`)} = ?`, value: a * 10 }, { label: `${M(`${fmt(a * 10)} ${D} 2`)} = ?`, value: res }],
      solution: `<p>5 זה חצי מ-10. לכן {כופלות|כופלים} ב-10 {ומחלקות|ומחלקים} ב-2:</p>${lines([`${a} ${X} 10 = ${fmt(a * 10)}`, `${fmt(a * 10)} ${D} 2 = ${fmt(res)}`])}` }, res);
  }
  if (kind === 'x9') {
    const a = L === 2 ? r(12, 49) : r(51, 99), res = a * 9;
    return numQ({ sub, level: L, prompt: `טריק ה-9 (כפול 10, פחות פעם אחת): ${M(`${a} ${X} 9 = ?`)}`, hints: [`${M(`${a} ${X} 10`)} = ?`, `ומהתוצאה {הורידי|הורד} ${a} אחד.`],
      steps: [{ label: `${M(`${a} ${X} 10`)} = ?`, value: a * 10 }, { label: `${M(`${a * 10} ${MI} ${a}`)} = ?`, value: res }],
      solution: `<p>9 פעמים = 10 פעמים, פחות פעם אחת:</p>${lines([`${a} ${X} 10 = ${a * 10}`, `${a * 10} ${MI} ${a} = ${res}`])}` }, res);
  }
  // x11 — מספר דו-ספרתי שסכום ספרותיו עד 9
  let t, u; do { t = r(1, 8); u = r(0, 9); } while (t + u > 9);
  const a = t * 10 + u, res = a * 11;
  return numQ({ sub, level: L, prompt: `טריק ה-11: ${M(`${a} ${X} 11 = ?`)}`, hints: [`{הפרידי|הפרד} את הספרות: ${t} _ ${u}.`, `באמצע {שימי|שים} את הסכום: ${M(`${t} + ${u} = ${t + u}`)}.`],
    steps: [{ label: `${M(`${t} + ${u}`)} = ?`, value: t + u }, { label: `${M(`${t} | ${t + u} | ${u}`)} — איזה מספר יצא?`, value: res }],
    solution: `<p>{מפרידות|מפרידים} את ${t} ו-${u}, ובאמצע {כותבות|כותבים} את הסכום שלהן (${t + u}):</p>${lines([`${a} ${X} 11 = ${t}|${t + u}|${u} = ${res}`])}<p>בדיקה: ${M(`${a} ${X} 10 + ${a} = ${a * 10} + ${a} = ${res}`)} ✔</p>` }, res);
}
function trickCheck(L) {
  const sub = 'trick_check';
  const kind = L === 1 ? pick(['verify', 'rem10', 'rem10']) : L === 2 ? pick(['verify', 'div2', 'div5', 'rem10']) : pick(['verifyR', 'verify', 'div2', 'div5']);
  const YES = 'כן ✔', NO = 'לא ✘';
  if (kind === 'verify' || kind === 'verifyR') {
    const d = r(2, 9), q = L === 1 ? r(11, 30) : r(21, 199), rem = kind === 'verifyR' ? r(1, d - 1) : 0, N = q * d + rem;
    const ok = chance(0.5), shown = ok ? q : pick([q + 1, q - 1, q + 10, q - 10].filter((x) => x > 0));
    const st = rem ? ` ושארית ${rem}` : '';
    const back = shown * d + rem;
    return mcQ({ sub, level: L, prompt: `{בדקי|בדוק} בעזרת כפל: האם ${M(`${fmt(N)} ${D} ${d} = ${shown}`)}${st} נכון?`,
      hints: [`{כפלי|כפול} ${M(`${shown} ${X} ${d}`)}${rem ? ` {והוסיפי|והוסף} את השארית ${rem}` : ''}.`, `יצא ${fmt(N)}? אז החילוק נכון.`],
      steps: [{ label: `${M(`${shown} ${X} ${d}${rem ? ` + ${rem}` : ''}`)} = ?`, value: back }],
      solution: `<p>{בודקות|בודקים} בכפל: התוצאה כפול המחלק${rem ? ' ועוד השארית' : ''} — צריך לצאת המספר שחילקנו.</p>${lines([`${shown} ${X} ${d}${rem ? ` + ${rem}` : ''} = ${fmt(back)}`])}<p>${back === N ? `יצא ${fmt(N)} — החילוק נכון ✔` : `יצא ${fmt(back)} ולא ${fmt(N)} — יש טעות. התשובה הנכונה: ${M(`${fmt(N)} ${D} ${d} = ${q}`)}${st}.`}</p>`, fmtChoice: (c) => c }, ok ? YES : NO, [ok ? NO : YES]);
  }
  if (kind === 'rem10') {
    const N = L === 1 ? r(21, 999) : r(1001, 99999); if (N % 10 === 0) return trickCheck(L);
    return numQ({ sub, level: L, prompt: `מה השארית ב-${M(`${fmt(N)} ${D} 10`)}?`, hints: ['בחילוק ב-10 השארית היא תמיד ספרת האחדות!'],
      solution: `<p>בחילוק ב-10 — השארית היא ספרת האחדות: ${N % 10}.</p>${lines([`${fmt(N)} = ${fmt(Math.floor(N / 10))} ${X} 10 + ${N % 10}`])}` }, N % 10);
  }
  const d = kind === 'div2' ? 2 : 5, N = L === 2 ? r(21, 999) : r(1001, 9999), yes = N % d === 0;
  const rule = d === 2 ? 'מספר מתחלק ב-2 בלי שארית אם ספרת האחדות זוגית: 0, 2, 4, 6 או 8.' : 'מספר מתחלק ב-5 בלי שארית אם ספרת האחדות היא 0 או 5.';
  return mcQ({ sub, level: L, prompt: `האם ${M(fmt(N))} מתחלק ב-${d} בלי שארית?`, hints: [`{הסתכלי|הסתכל} רק על ספרת האחדות: ${N % 10}.`, rule],
    solution: `<p>${rule}</p><p>ספרת האחדות היא ${N % 10}, לכן ${yes ? '<b>כן</b>, מתחלק בלי שארית' : `<b>לא</b> — תישאר שארית ${N % d}`}.</p>`, fmtChoice: (c) => c }, yes ? YES : NO, [yes ? NO : YES]);
}
function trickRound(L) {
  const sub = 'trick_round', add = chance(0.55);
  let R, k;
  if (L === 1) { R = pick([20, 30, 40, 50, 60]); k = 1; }
  else if (L === 2) { R = pick([100, 200, 300, 400, 500]); k = pick([1, 2]); }
  else { R = pick([1000, 2000, 3000]); k = pick([1, 2, 3]); }
  const b = R - k;
  const a = add ? (L === 1 ? r(21, 79) : L === 2 ? r(115, 589) : r(1150, 5899)) : (L === 1 ? r(R + 5, 99) : L === 2 ? r(R + 20, 900) : R * pick([2, 3, 4]) + (chance(0.5) ? 0 : r(10, 900)));
  if (!add && a <= b) return trickRound(L);
  const res = add ? a + b : a - b, mid = add ? a + R : a - R;
  const prompt = `{עגלי|עגל} {ותקני|ותקן}: ${M(`${fmt(a)} ${add ? '+' : MI} ${fmt(b)} = ?`)}`;
  const hint1 = `${fmt(b)} קרוב ל-${fmt(R)}. {חשבי|חשוב} ${M(`${fmt(a)} ${add ? '+' : MI} ${fmt(R)}`)}.`;
  const hint2 = add ? `{הוספת|הוספת} ${k} יותר מדי — {הורידי|הורד} ${k}.` : `{הורדת|הורדת} ${k} יותר מדי — {הוסיפי|הוסף} ${k} בחזרה.`;
  return numQ({ sub, level: L, prompt, hints: [hint1, hint2],
    steps: [{ label: `${M(`${fmt(a)} ${add ? '+' : MI} ${fmt(R)}`)} = ?`, value: mid }, { label: `${M(`${fmt(mid)} ${add ? MI : '+'} ${k}`)} = ?`, value: res }],
    solution: `<p>${fmt(b)} = ${fmt(R)} ${MI} ${k}. {מחשבות|מחשבים} עם המספר העגול, ואז {מתקנות|מתקנים}:</p>${lines([`${fmt(a)} ${add ? '+' : MI} ${fmt(R)} = ${fmt(mid)}`, `${fmt(mid)} ${add ? MI : '+'} ${k} = ${fmt(res)}`])}` }, res);
}
// =====================================================================
// רישום נושאים
// =====================================================================
export const TOPICS = [
  { id: 'mul', title: 'כפל וחילוק', emoji: '🎀', cls: 'pink', subs: ['mul_vertical', 'mul_dist', 'div_long', 'div_short'] },
  { id: 'ops', title: 'ארבע פעולות חשבון', emoji: '🩵', cls: 'blue', subs: ['addsub', 'order', 'paren'] },
  { id: 'frac', title: 'שברים', emoji: '💜', cls: 'lilac', subs: ['frac_identify', 'frac_numberline', 'frac_same', 'frac_diff', 'frac_mixed', 'frac_complete', 'frac_word', 'frac_estimate'] },
  { id: 'geo', title: 'גיאומטריה', emoji: '🩷', cls: 'pink', subs: ['geo_lines', 'geo_quads', 'geo_area_perim'] },
  { id: 'chart', title: 'דיאגרמות', emoji: '📊', cls: 'blue', subs: ['chart_read', 'chart_complete'] },
];
export const SUBS = {
  mul_vertical: { title: 'כפל במאונך', gen: mulVertical },
  mul_dist: { title: 'כפל בחוק הפילוג', gen: mulDist },
  div_long: { title: 'חילוק ארוך', gen: (L) => divGen(L, false) },
  div_short: { title: 'חילוק קצר (צרפתי)', gen: (L) => divGen(L, true) },
  addsub: { title: 'חיבור וחיסור עד מיליון', gen: addSub },
  order: { title: 'סדר פעולות חשבון', gen: (L) => orderGen(L, false) },
  paren: { title: 'תרגילים עם סוגריים', gen: (L) => orderGen(L, true) },
  frac_identify: { title: 'זיהוי שבר מציור', gen: fracIdentify },
  frac_numberline: { title: 'שברים על ישר המספרים', gen: fracNumberLine },
  frac_same: { title: 'חיבור וחיסור – מכנה שווה', gen: fracSame },
  frac_diff: { title: 'מכנים שונים – מכנה משותף', gen: fracDiff },
  frac_mixed: { title: 'מספרים מעורבים', gen: fracMixed },
  frac_complete: { title: 'השלמה לשלם', gen: fracComplete },
  frac_word: { title: 'בעיות מילוליות בשברים', gen: fracWord },
  frac_estimate: { title: 'אומדן בשברים', gen: fracEstimate },
  geo_lines: { title: 'מקבילות, מאונכות וסמוכות', gen: geoLines },
  geo_quads: { title: 'מרובעים ותכונותיהם', gen: geoQuads },
  geo_area_perim: { title: 'שטח והיקף', gen: geoAreaPerim },
  chart_read: { title: 'קריאת דיאגרמה', gen: chartRead },
  chart_complete: { title: 'השלמת נתונים חסרים', gen: chartComplete },
  ch_numbers: { title: 'אתגר: מספרים וכפל', gen: chNumbers },
  ch_fracs: { title: 'אתגר: שברים', gen: chFracs },
  ch_geo: { title: 'אתגר: שטח, היקף ודיאגרמות', gen: chGeo },
  trick_mul: { title: 'טריקים בכפל', gen: trickMul },
  trick_check: { title: 'בדיקה וסימני חלוקה', gen: trickCheck },
  trick_round: { title: 'עיגול ותיקון', gen: trickRound },
};
// בונוס — לא נכנס למבחן, להתקדמות הכללית ולמדליות
export const BONUS = { id: 'tricks', title: 'טריקים', emoji: '🪄', cls: 'lilac', subs: ['trick_mul', 'trick_check', 'trick_round'], bonus: true };
export const CHALLENGE = { id: 'challenge', title: 'שאלות אתגר', emoji: '🧩', cls: 'pink', subs: ['ch_numbers', 'ch_fracs', 'ch_geo'], bonus: true, note: '🧩 <b>שאלות חשיבה.</b> כאן לא רק {מחשבות|מחשבים} — {חושבות|חושבים} איך לפתור. כל השאלות על החומר שלומדים, עם רמז ופתרון.' };
for (const t of [...TOPICS, BONUS, CHALLENGE]) for (const s of t.subs) SUBS[s].topic = t.id;

export function generate(sub, level) {
  for (let i = 0; i < 30; i++) {
    try { const q = SUBS[sub].gen(level); q.topic = SUBS[sub].topic; return q; } catch (e) { if (i === 29) throw e; }
  }
}
// סבב תרגול: שאלות שונות זו מזו
export function makeRound(sub, level, n) {
  const out = [], seen = new Set();
  for (let i = 0; out.length < n && i < n * 20; i++) {
    const q = generate(sub, level); const key = q.prompt + q.visual.length;
    if (seen.has(key)) continue; seen.add(key); out.push(q);
  }
  return out;
}

// מבחן לדוגמה: 20 שאלות
export const EXAM_PLAN = [
  ['mul', 'mul_vertical', 2], ['mul', 'mul_dist', 2], ['mul', 'div_long', 2], ['mul', 'div_short', 3],
  ['ops', 'addsub', 2], ['ops', 'addsub', 3], ['ops', 'order', 2], ['ops', 'paren', 3],
  ['frac', ['frac_identify', 'frac_numberline'], 2], ['frac', 'frac_same', 2], ['frac', 'frac_diff', 3], ['frac', 'frac_mixed', 2], ['frac', ['frac_word', 'frac_complete'], 3], ['frac', 'frac_estimate', 2],
  ['geo', 'geo_lines', 2], ['geo', 'geo_quads', 3], ['geo', 'geo_area_perim', 2], ['geo', 'geo_area_perim', 3],
  ['chart', 'chart_read', 3], ['chart', 'chart_complete', 2],
];
export const SHORT_PLAN = [0, 2, 4, 7, 8, 10, 12, 15, 16, 18];
export function makeExam(short = false) {
  const used = new Set();
  return (short ? SHORT_PLAN.map((i) => EXAM_PLAN[i]) : EXAM_PLAN).map(([topic, sub, L]) => {
    const s = Array.isArray(sub) ? pick(sub) : sub;
    let q; for (let i = 0; i < 20; i++) { q = generate(s, L); if (!used.has(q.prompt)) break; }
    used.add(q.prompt); return q;
  });
}

// =====================================================================
// בדיקת תשובה
// =====================================================================
export function parseNum(s) {
  if (s === null || s === undefined) return null;
  const t = String(s).replace(/[,\s‏‎']/g, '');
  if (!/^\d+$/.test(t)) return null;
  return Number(t);
}
// מחזיר: true / false / null (תשובה חסרה)
export function checkAnswer(q, resp) {
  const a = q.answer;
  if (resp === undefined || resp === null) return null;
  switch (a.kind) {
    case 'num': { const v = parseNum(resp); return v === null ? null : v === a.value; }
    case 'frac': {
      const w = resp.w === '' || resp.w === undefined ? 0 : parseNum(resp.w);
      const nEmpty = resp.n === '' || resp.n === undefined, dEmpty = resp.d === '' || resp.d === undefined;
      if (w === null) return null;
      if (nEmpty && dEmpty) { if (resp.w === '' || resp.w === undefined) return null; return w * a.q === a.p; }
      const n = parseNum(resp.n), d = parseNum(resp.d);
      if (n === null || d === null || d === 0) return null;
      return (w * d + n) * a.q === a.p * d;
    }
    case 'mc': return typeof resp === 'number' ? resp === a.correct : null;
    case 'multi': { if (!Array.isArray(resp) || !resp.length) return null; const s = [...resp].sort().join(','), c = [...a.correct].sort().join(','); return s === c; }
    case 'shade': { if (!Array.isArray(resp)) return null; if (!resp.length) return null; return resp.length === a.count; }
    case 'nl': return typeof resp === 'number' ? resp === a.tick : null;
    case 'sides': { if (!Array.isArray(resp) || resp.length !== 2) return null; const [x, y] = [...resp].sort(); return a.pairs.some((p) => p[0] === x && p[1] === y); }
    case 'match': { if (!resp || Object.keys(resp).length < a.n) return null; for (let i = 0; i < a.n; i++) if (resp[i] !== i) return false; return true; }
    case 'bar': return typeof resp === 'number' ? resp === a.value : null;
  }
  return null;
}
