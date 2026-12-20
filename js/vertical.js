// מנוע "מחברת" — תרגילים במאונך, צעד אחר צעד, ספרה בכל משבצת
// המודל טהור (נבדק ב-Node); הרכבת הממשק נמצאת בסוף הקובץ ופועלת רק בדפדפן.

const PLACES = ['האחדות', 'העשרות', 'המאות', 'האלפים', 'עשרות האלפים', 'מאות האלפים', 'המיליונים'];
const digitsR = (n) => String(n).split('').reverse().map(Number); // ספרות מימין לשמאל
const X = '×', MI = '−';

class Sheet {
  constructor(cols, rows) { this.cols = cols; this.rows = rows; this.cells = {}; this.arrows = []; this.steps = []; this.rowCls = {}; this.colPlace = {}; }
  cell(r, c) { const k = r + ',' + c; return (this.cells[k] ||= { r, c, main: [], small: [], strike: null, ul: null, roof: null, cls: '' }); }
  put(r, c, v, s, o = {}) { const cl = this.cell(r, c); (o.small ? cl.small : cl.main).push({ s, v: String(v) }); if (o.cls) cl.cls += ' ' + o.cls; if (s >= 0 && o.input !== false) this.steps[s].inputs.push({ r, c, v: String(v), small: !!o.small }); }
  ul(r, c0, c1, s) { for (let c = c0; c <= c1; c++) { const cl = this.cell(r, c); if (cl.ul === null) cl.ul = s; } }
  step(o) { this.steps.push({ inputs: [], cols: [], ...o }); return this.steps.length - 1; }
  place(c) { return this.colPlace[c]; }
}
const placeName = (p) => PLACES[p] || 'הבאה';

// ---------------- כפל ----------------
function buildMul(a, b) {
  const res = a * b, A = digitsR(a), B = digitsR(b), two = B.length === 2;
  const p1 = a * B[0], p2 = two ? a * B[1] * 10 : 0;
  const W = Math.max(String(res).length, A.length, B.length + 1, two ? String(p2).length + 1 : 0);
  const R = two ? { c2: 0, c1: 1, a: 2, b: 3, ac: 4, p1: 5, p2: 6, res: 7 } : { c1: 0, a: 1, b: 2, res: 3 };
  const sh = new Sheet(W, two ? 8 : 4);
  const col = (p) => W - 1 - p;
  for (let p = 0; p < W; p++) sh.colPlace[col(p)] = p;
  sh.rowCls[R.c1] = 'small'; if (two) { sh.rowCls[R.c2] = 'small'; sh.rowCls[R.ac] = 'small'; }
  A.forEach((d, p) => sh.put(R.a, col(p), d, -1));
  B.forEach((d, p) => sh.put(R.b, col(p), d, -1));
  sh.put(R.b, col(B.length), X, -1, { cls: 'op' });
  sh.ul(R.b, 0, W - 1, -1);
  const pass = (m, row, carryRow, shift, label) => {
    let carry = 0;
    A.forEach((d, i) => {
      const p = d * m + carry, place = i + shift, last = i === A.length - 1;
      const s = sh.step({ cols: [col(place)], ask: `${label}עמודת ${placeName(place)}: כמה זה ${d} ${X} ${m}${carry ? ` ועוד ${carry} שהעברנו` : ''}?${!last ? ' {כתבי|כתוב} את האחדות, ואת ההעברה (אם יש) — קטן מעל הספרה הבאה.' : ''}`, text: '' });
      let txt = `${d} ${X} ${m} = ${d * m}${carry ? `, ועוד ${carry} שהעברנו = ${p}` : ''}.`;
      if (!last) {
        sh.put(row, col(place), p % 10, s);
        const nc = Math.floor(p / 10);
        if (nc) { sh.put(carryRow, col(i + 1), nc, s, { cls: 'carry' }); txt += ` {כותבות|כותבים} ${p % 10} {ומעבירות|ומעבירים} ${nc} — {כותבות|כותבים} אותו קטן מעל הספרה ${A[i + 1]}.`; }
        else txt += ` {כותבות|כותבים} ${p}.`;
        carry = nc;
      } else {
        digitsR(p).forEach((x, k) => sh.put(row, col(place + k), x, s));
        txt += ` זו הספרה האחרונה — {כותבות|כותבים} ${p}.`;
      }
      sh.steps[s].text = label + txt;
    });
  };
  pass(B[0], two ? R.p1 : R.res, R.c1, 0, two ? `כפל בספרת האחדות (${B[0]}) — ` : '');
  if (!two) { sh.steps[sh.steps.length - 1].text += ` התוצאה: ${res}.`; return { sheet: sh, answer: res }; }
  const z = sh.step({ cols: [col(0)], ask: `עכשיו {כופלות|כופלים} בספרת העשרות (${B[1]}). מה {כותבות|כותבים} במקום האחדות בשורה השנייה?`, text: `עכשיו {כופלות|כופלים} בספרת העשרות (${B[1]}), שהיא בעצם ${B[1] * 10}. לכן {כותבות|כותבים} 0 במקום האחדות בשורה השנייה.` });
  sh.put(R.p2, col(0), 0, z, { cls: 'zero' });
  pass(B[1], R.p2, R.c2, 1, `כפל בספרת העשרות (${B[1]}) — `);
  // חיבור תוצאות הביניים
  const P1 = digitsR(p1), P2 = digitsR(p2), L = Math.max(P1.length, P2.length);
  let carry = 0;
  for (let p = 0; p < L; p++) {
    const x = P1[p], y = P2[p], sum = (x || 0) + (y || 0) + carry, last = p === L - 1;
    const parts = [x, y].filter((v) => v !== undefined);
    const s = sh.step({ cols: [col(p)], ask: `{מחברות|מחברים} את שתי השורות — עמודת ${placeName(p)}: כמה זה ${parts.join(' + ')}${carry ? ` ועוד ${carry} שהעברנו` : ''}?`, text: '' });
    if (p === 0) { sh.put(R.p2, col(String(p2).length), '+', s, { cls: 'op', input: false }); sh.ul(R.p2, 0, W - 1, s); }
    let txt = `חיבור, עמודת ${placeName(p)}: ${parts.join(' + ')}${carry ? ` + ${carry}` : ''} = ${sum}.`;
    if (!last) { sh.put(R.res, col(p), sum % 10, s); const nc = Math.floor(sum / 10); if (nc) { sh.put(R.ac, col(p + 1), nc, s, { cls: 'carry' }); txt += ` {כותבות|כותבים} ${sum % 10} {ומעבירות|ומעבירים} ${nc}.`; } carry = nc; }
    else { digitsR(sum).forEach((v, k) => sh.put(R.res, col(p + k), v, s)); txt += ` התוצאה הסופית: ${res}.`; }
    sh.steps[s].text = txt;
  }
  return { sheet: sh, answer: res };
}

// ---------------- חיבור ----------------
function buildAdd(a, b) {
  const res = a + b, A = digitsR(a), B = digitsR(b);
  const W = Math.max(String(res).length, A.length, B.length + 1);
  const sh = new Sheet(W, 4), col = (p) => W - 1 - p;
  for (let p = 0; p < W; p++) sh.colPlace[col(p)] = p;
  sh.rowCls[0] = 'small';
  A.forEach((d, p) => sh.put(1, col(p), d, -1));
  B.forEach((d, p) => sh.put(2, col(p), d, -1));
  sh.put(2, col(B.length), '+', -1, { cls: 'op' }); sh.ul(2, 0, W - 1, -1);
  const L = Math.max(A.length, B.length); let carry = 0;
  for (let p = 0; p < L; p++) {
    const parts = [A[p], B[p]].filter((v) => v !== undefined), sum = parts.reduce((x, y) => x + y, 0) + carry, last = p === L - 1;
    const s = sh.step({ cols: [col(p)], ask: `עמודת ${placeName(p)}: כמה זה ${parts.join(' + ')}${carry ? ` ועוד ${carry} שהעברנו` : ''}?${last ? '' : ' {כתבי|כתוב} את האחדות, ואת ההעברה קטן מעל העמודה הבאה.'}`, text: '' });
    let txt = `עמודת ${placeName(p)}: ${parts.join(' + ')}${carry ? ` + ${carry} (שהעברנו)` : ''} = ${sum}.`;
    if (!last) { sh.put(3, col(p), sum % 10, s); const nc = Math.floor(sum / 10); if (nc) { sh.put(0, col(p + 1), nc, s, { cls: 'carry' }); txt += ` {כותבות|כותבים} ${sum % 10} {ומעבירות|ומעבירים} ${nc} לעמודת ${placeName(p + 1)}.`; } else txt += ` {כותבות|כותבים} ${sum}.`; carry = nc; }
    else { digitsR(sum).forEach((v, k) => sh.put(3, col(p + k), v, s)); txt += ` {כותבות|כותבים} ${sum}. התוצאה: ${res}.`; }
    sh.steps[s].text = txt;
  }
  return { sheet: sh, answer: res };
}

// ---------------- חיסור (עם פריטה) ----------------
function buildSub(a, b) {
  const res = a - b, A = digitsR(a), B = digitsR(b), resLen = String(res).length;
  const W = Math.max(A.length, B.length + 1);
  const sh = new Sheet(W, 4), col = (p) => W - 1 - p;
  for (let p = 0; p < W; p++) sh.colPlace[col(p)] = p;
  sh.rowCls[0] = 'small borrow';
  A.forEach((d, p) => sh.put(1, col(p), d, -1));
  B.forEach((d, p) => sh.put(2, col(p), d, -1));
  sh.put(2, col(B.length), MI, -1, { cls: 'op' }); sh.ul(2, 0, W - 1, -1);
  const cur = A.slice();
  const mark = (p, s) => { const cl = sh.cell(1, col(p)); if (cl.strike === null) cl.strike = s; sh.put(0, col(p), cur[p], s, { cls: 'carry' }); };
  for (let p = 0; p < A.length; p++) {
    const bot = B[p];
    if (bot !== undefined && cur[p] < bot) {
      let j = p + 1; while (cur[j] === 0) j++;
      const s = sh.step({ cols: [col(p), col(j)], ask: `אי אפשר לחסר ${bot} מ-${cur[p]} — צריך לפרוט! {כתבי|כתוב} למעלה את הספרות החדשות.`, text: '' });
      const oldJ = cur[j], oldP = cur[p];
      cur[j]--; mark(j, s);
      for (let m = j - 1; m > p; m--) { cur[m] = 9; mark(m, s); }
      cur[p] += 10; mark(p, s);
      sh.steps[s].text = j === p + 1
        ? `אי אפשר לחסר ${bot} מ-${oldP}, לכן {פורטות|פורטים}: {לוקחות|לוקחים} 1 מעמודת ${placeName(j)} — ${oldJ} הופך ל-${cur[j]} ({מוחקות|מוחקים} {וכותבות|וכותבים} למעלה), ובעמודת ${placeName(p)} יש עכשיו ${cur[p]}.`
        : `אי אפשר לחסר ${bot} מ-${oldP}, ובעמודות שמשמאל יש 0 — לכן {פורטות|פורטים} מעמודת ${placeName(j)}: ${oldJ} הופך ל-${cur[j]}, כל 0 בדרך הופך ל-9, ובעמודת ${placeName(p)} יש עכשיו ${cur[p]}.`;
    }
    const top = cur[p], r = top - (bot || 0);
    const leadingZero = p >= resLen;
    const s = sh.step({ cols: [col(p)], ask: bot === undefined ? `עמודת ${placeName(p)}: אין מה לחסר. מה {כותבות|כותבים}?` : `עמודת ${placeName(p)}: כמה זה ${top} ${MI} ${bot}?`, text: '' });
    if (leadingZero) sh.steps[s].text = `עמודת ${placeName(p)}: ${top} ${MI} ${bot || 0} = 0 — זו הספרה הראשונה משמאל, ולא כותבים 0 בהתחלה של מספר.`;
    else { sh.put(3, col(p), r, s); sh.steps[s].text = bot === undefined ? `עמודת ${placeName(p)}: אין מה לחסר — {מורידות|מורידים} את ${top}.` : `עמודת ${placeName(p)}: ${top} ${MI} ${bot} = ${r}.`; }
    if (p === A.length - 1) sh.steps[s].text += ` התוצאה: ${res}.`;
  }
  return { sheet: sh, answer: res };
}

// ---------------- חילוק ----------------
export function divSteps(N, d) {
  const ds = String(N).split('').map(Number); const steps = []; let cur = 0, started = false, q = '';
  for (let i = 0; i < ds.length; i++) {
    cur = cur * 10 + ds[i];
    if (!started && cur < d && i < ds.length - 1) continue;
    started = true;
    const qd = Math.floor(cur / d);
    steps.push({ col: i, cur, qd, prod: qd * d, rem: cur - qd * d });
    q += qd; cur -= qd * d;
  }
  return { steps, q: Number(q), rem: cur };
}
function buildLongDiv(N, d) {
  const ND = String(N).split(''), n = ND.length, dl = String(d).length, C0 = dl + 1;
  const { steps, q, rem } = divSteps(N, d);
  const sh = new Sheet(dl + 1 + n, 2 + 2 * steps.length);
  for (let i = 0; i < n; i++) sh.colPlace[C0 + i] = n - 1 - i;
  String(d).split('').forEach((x, i) => sh.put(1, i, x, -1, { cls: 'divisor' }));
  sh.put(1, dl, ')', -1, { cls: 'bracket' });
  ND.forEach((x, i) => { sh.put(1, C0 + i, x, -1); sh.cell(1, C0 + i).roof = -1; });
  steps.forEach((st, k) => {
    const end = C0 + st.col, len = String(st.cur).length, start = end - len + 1, range = [];
    for (let c = start; c <= end; c++) range.push(c);
    const rowP = 2 + 2 * k, rowR = 3 + 2 * k, last = k === steps.length - 1;
    let s = sh.step({ cols: range, ask: `כמה פעמים ${d} נכנס ב-${st.cur}? {כתבי|כתוב} את הספרה למעלה, מעל ${ND[st.col]}.`, text: `${d} נכנס ב-${st.cur} ${st.qd} פעמים — {כותבות|כותבים} ${st.qd} למעלה, בדיוק מעל הספרה ${ND[st.col]}.${k === 0 && st.col > 0 ? ` (${d} לא נכנס ב-${ND[0]} לבד, לכן {מתחילות|מתחילים} מ-${st.cur}.)` : ''}` });
    sh.put(0, end, st.qd, s, { cls: 'quot' });
    s = sh.step({ cols: range, ask: `כמה זה ${st.qd} ${X} ${d}? {כתבי|כתוב} מתחת ל-${st.cur}.`, text: `כפל: ${st.qd} ${X} ${d} = ${st.prod}. {כותבות|כותבים} מתחת ל-${st.cur}, {ומסמנות|ומסמנים} חיסור.` });
    String(st.prod).split('').reverse().forEach((x, j) => sh.put(rowP, end - j, x, s));
    sh.put(rowP, start - 1, MI, s, { cls: 'op', input: false });
    sh.ul(rowP, start, end, s);
    s = sh.step({ cols: range, ask: `כמה זה ${st.cur} ${MI} ${st.prod}?`, text: `חיסור: ${st.cur} ${MI} ${st.prod} = ${st.rem}.${last ? (st.rem ? ` לא נשארו ספרות להוריד — השארית היא ${st.rem}. התוצאה: ${q} ושארית ${st.rem}.` : ` לא נשארו ספרות להוריד ואין שארית. התוצאה: ${q}.`) : st.rem === 0 ? ' לא נשאר כלום.' : ''}` });
    if (st.rem > 0 || last) String(st.rem).split('').reverse().forEach((x, j) => sh.put(rowR, end - j, x, s, { cls: last ? 'remfinal' : '' }));
    if (!last) {
      const nx = st.col + 1, nextCur = st.rem * 10 + Number(ND[nx]);
      s = sh.step({ cols: [C0 + nx], ask: `{מורידות|מורידים} את הספרה הבאה (בעקבות החץ). איזו ספרה {כותבות|כותבים}?`, text: `{מורידות|מורידים} את הספרה ${ND[nx]} למטה (בעקבות החץ) — עכשיו יש לנו ${nextCur}.` });
      sh.arrows.push({ c: C0 + nx, r0: 1, r1: rowR, s });
      sh.put(rowR, C0 + nx, ND[nx], s, { cls: 'brought' });
    }
  });
  return { sheet: sh, answer: q, rem };
}
function buildShortDiv(N, d) {
  const ND = String(N).split(''), n = ND.length, C0 = 2;
  const { steps, q, rem } = divSteps(N, d);
  const sh = new Sheet(2 + n, 2);
  for (let i = 0; i < n; i++) sh.colPlace[C0 + i] = n - 1 - i;
  sh.put(1, 0, d, -1, { cls: 'divisor' }); sh.put(1, 1, ')', -1, { cls: 'bracket' });
  ND.forEach((x, i) => { sh.put(1, C0 + i, x, -1); sh.cell(1, C0 + i).roof = -1; });
  steps.forEach((st, k) => {
    const last = k === steps.length - 1, end = C0 + st.col, len = String(st.cur).length;
    const range = []; for (let c = end - len + 1; c <= end; c++) range.push(c);
    const s = sh.step({ cols: range, ask: `${st.cur} ${'÷'} ${d}: כמה פעמים ${d} נכנס ב-${st.cur}?${last ? '' : ' ואם נשאר משהו — {כתבי|כתוב} אותו קטן ליד הספרה הבאה.'}`, text: '' });
    sh.put(0, end, st.qd, s, { cls: 'quot' });
    let txt = `${d} נכנס ב-${st.cur} ${st.qd} פעמים (${st.qd} ${X} ${d} = ${st.prod}). {כותבות|כותבים} ${st.qd} למעלה.`;
    if (!last) { if (st.rem > 0) { sh.put(1, end + 1, st.rem, s, { small: true }); txt += ` נשאר ${st.rem} — {כותבות|כותבים} ${st.rem} קטן ליד ${ND[st.col + 1]}, וביחד זה ${st.rem}${ND[st.col + 1]}.`; } else txt += ' לא נשאר כלום.'; }
    else txt += st.rem ? ` נשאר ${st.rem} — זו השארית. התוצאה: ${q} ושארית ${st.rem}.` : ` לא נשאר כלום. התוצאה: ${q}.`;
    sh.steps[s].text = txt;
  });
  return { sheet: sh, answer: q, rem };
}

export function buildVert(spec) {
  const { op, a, b } = spec;
  if (op === 'mul') return buildMul(a, b);
  if (op === 'add') return buildAdd(a, b);
  if (op === 'sub') return buildSub(a, b);
  if (op === 'ldiv') return buildLongDiv(a, b);
  if (op === 'sdiv') return buildShortDiv(a, b);
  throw new Error('unknown op ' + op);
}
// הערך שמוצג במשבצת בשלב s
export function cellText(cl, s, layer = 'main') { let t = ''; for (const v of cl[layer]) if (v.s <= s) t = v.v; return t; }
export function readRow(sheet, r, s = Infinity) { let out = ''; for (let c = 0; c < sheet.cols; c++) { const cl = sheet.cells[r + ',' + c]; const t = cl ? cellText(cl, s) : ''; if (/^\d+$/.test(t)) out += t; } return out; }
export const vertSlot = (spec, mode = 'full') => `<div class="vert-slot" data-mode="${mode}" data-vert='${JSON.stringify(spec)}'></div>`;

// =====================================================================
// ממשק (דפדפן בלבד)
// =====================================================================
function renderGrid(sh, shown, st) {
  // st: { solveK, scratch, vals, errs }
  const cur = st.solveK ?? shown;
  const curCols = new Set(cur >= 0 && cur < sh.steps.length ? sh.steps[cur].cols : []);
  const inputs = new Map();
  if (st.solveK !== null && st.solveK !== undefined && st.solveK < sh.steps.length) sh.steps[st.solveK].inputs.forEach((x, i) => inputs.set(x.r + ',' + x.c + (x.small ? 's' : ''), i));
  if (st.scratch) {
    const rows = new Set(), smalls = new Set();
    sh.steps.forEach((stp) => stp.inputs.forEach((x) => (x.small ? smalls : rows).add(x.r)));
    Object.entries(sh.rowCls).forEach(([r, c]) => { if (c.includes('small')) rows.add(Number(r)); });
    rows.forEach((r) => { for (let c = 0; c < sh.cols; c++) { const cl = sh.cells[r + ',' + c]; if (cl && (cl.main.some((v) => v.s < 0) || /op|divisor|bracket/.test(cl.cls))) continue; if (sh.place(c) === undefined) continue; inputs.set(r + ',' + c, 'x' + r + '_' + c); } });
    sh.steps.forEach((stp) => stp.inputs.forEach((x) => { if (x.small) inputs.set(x.r + ',' + x.c + 's', 'xs' + x.r + '_' + x.c); }));
  }
  let h = `<div class="nb" dir="ltr" style="--cols:${sh.cols};--rows:${sh.rows}" role="img" aria-label="תרגיל במאונך">`;
  for (let r = 0; r < sh.rows; r++) for (let c = 0; c < sh.cols; c++) {
    const cl = sh.cells[r + ',' + c];
    const cls = ['nc'];
    if (sh.rowCls[r]) cls.push(...sh.rowCls[r].split(' '));
    if (curCols.has(c)) cls.push('wcol');
    let main = '', small = '';
    if (cl) {
      main = cellText(cl, shown); small = cellText(cl, shown, 'small');
      if (cl.ul !== null && cl.ul <= Math.max(shown, cur)) cls.push('ul');
      if (cl.roof !== null) cls.push('roof');
      if (cl.strike !== null && cl.strike <= shown) cls.push('strike');
      if (main || small) cls.push(...cl.cls.trim().split(/\s+/).filter(Boolean));
      if (cur >= 0 && (cl.main.some((v) => v.s === cur) || cl.small.some((v) => v.s === cur)) && cur <= shown) cls.push('curstep');
      if (cl.ul !== null && cl.ul === cur && cur > shown) cls.push('ul');
      if (cur > shown && cl.main.some((v) => v.s === cur && !inputs.has(r + ',' + c)) ) main = cl.main.find((v) => v.s === cur).v, cls.push('curstep');
    }
    const key = r + ',' + c;
    let inner = main ? `<span class="d">${main}</span>` : '';
    if (inputs.has(key)) {
      const id = inputs.get(key); cls.push('inputcell');
      if (st.errs && st.errs.has(String(id))) cls.push('err');
      inner = `<input class="nci" inputmode="numeric" maxlength="2" data-i="${id}" value="${st.vals?.[id] ?? ''}" aria-label="ספרה בעמודת ${placeName(sh.place(c) ?? 0)}">`;
    }
    if (small) inner += `<span class="sm">${small}</span>`;
    if (inputs.has(key + 's')) { const id = inputs.get(key + 's'); cls.push('inputcell'); inner += `<input class="nci sm-in ${st.errs && st.errs.has(String(id)) ? 'err' : ''}" inputmode="numeric" maxlength="1" data-i="${id}" value="${st.vals?.[id] ?? ''}" aria-label="שארית קטנה">`; }
    h += `<span class="${cls.join(' ')}" style="grid-row:${r + 1};grid-column:${c + 1}">${inner}</span>`;
  }
  const arrows = sh.arrows.filter((a) => a.s <= Math.max(shown, cur));
  if (arrows.length) {
    h += `<svg class="nb-arrows" viewBox="0 0 ${sh.cols} ${sh.rows}" preserveAspectRatio="none" aria-hidden="true">`;
    for (const a of arrows) { const x = a.c + 0.5; h += `<line x1="${x}" y1="${a.r0 + 0.92}" x2="${x}" y2="${a.r1 + 0.08}" stroke="#FF5FA2" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-dasharray="4 3"/><path d="M${x - 0.16},${a.r1 - 0.12} L${x},${a.r1 + 0.1} L${x + 0.16},${a.r1 - 0.12}" fill="none" stroke="#FF5FA2" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`; }
    h += '</svg>';
  }
  return h + '</div>';
}

export function mountVert(slot, hooks = {}) {
  if (slot.dataset.ready) return; slot.dataset.ready = '1';
  const spec = JSON.parse(slot.dataset.vert), mode = slot.dataset.mode || 'full';
  const { sheet: sh } = buildVert(spec);
  const N = sh.steps.length;
  const st = { shown: mode === 'full' ? N - 1 : -1, solving: mode === 'solve', vals: {}, errs: null, msg: '', scratch: mode === 'scratch' };
  const draw = () => {
    const solveK = st.solving && st.shown < N - 1 ? st.shown + 1 : null;
    let h = `<div class="nb-wrap">${renderGrid(sh, st.shown, { solveK, scratch: st.scratch, vals: st.vals, errs: st.errs })}</div>`;
    if (!st.scratch) {
      const items = [];
      for (let k = 0; k <= Math.min(st.shown, N - 1); k++) items.push(`<li class="${k === st.shown && solveK === null ? 'cur' : ''}">${ltr(sh.steps[k].text)}</li>`);
      if (solveK !== null) items.push(`<li class="cur ask">✏️ ${ltr(sh.steps[solveK].ask)}${sh.steps[solveK].inputs.length ? '' : ''}</li>`);
      if (items.length) h += `<ol class="vsteps" start="1">${items.join('')}</ol>`;
      else if (mode !== 'full') h += `<p class="vhint">התרגיל כתוב במאונך במחברת. {לחצי|לחץ} על אחד הכפתורים כדי להתחיל 👇</p>`;
      if (st.msg) h += `<div class="vmsg ${st.msgCls || ''}">${st.msg}</div>`;
      if (mode !== 'full') {
        const done = st.shown >= N - 1;
        h += `<div class="vbtns">${solveK !== null ? `<button class="btn primary sm" data-a="check">✔ {בדקי|בדוק} את השלב</button>` : ''}
          <button class="btn soft sm" data-a="next" ${done ? 'disabled' : ''}>💡 {הראי|הראה} לי את השלב הבא</button>
          ${st.solving ? `<button class="btn ghost sm" data-a="stopsolve">רק להסתכל</button>` : `<button class="btn soft sm" data-a="solve" ${done ? 'disabled' : ''}>✏️ אני רוצה לפתור בעצמי</button>`}
          <button class="btn soft sm" data-a="full" ${done ? 'disabled' : ''}>👀 {הראי|הראה} לי פתרון מלא</button>
          ${st.shown >= 0 ? `<button class="btn ghost sm" data-a="reset">↺ מההתחלה</button>` : ''}</div>`;
      }
    } else h += `<p class="vhint">✏️ דף טיוטה: אפשר לכתוב ספרות במשבצות כדי לפתור במאונך (זה לא נבדק — רק את התשובה הסופית בודקים).</p>`;
    slot.innerHTML = h;
    // אירועים
    const ins = [...slot.querySelectorAll('.nci')];
    ins.forEach((inp, idx) => {
      inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ''); st.vals[inp.dataset.i] = inp.value; const max = Number(inp.getAttribute('maxlength')); if (inp.value.length >= max && ins[idx + 1]) ins[idx + 1].focus({ preventScroll: true }); };
      inp.onkeydown = (e) => { if (e.key === 'Enter' && !st.scratch) { e.preventDefault(); act('check'); } };
    });
    if (solveK !== null && ins.length && st.focus) { ins[0].focus({ preventScroll: true }); st.focus = false; }
    slot.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a)));
  };
  const act = (a) => {
    st.msg = ''; st.errs = null;
    if (a === 'next') { st.shown = Math.min(N - 1, st.shown + 1); st.vals = {}; st.focus = true; }
    if (a === 'full') { st.shown = N - 1; st.solving = false; }
    if (a === 'reset') { st.shown = -1; st.vals = {}; }
    if (a === 'solve') { st.solving = true; st.focus = true; st.msg = '{כתבי|כתוב} בכל משבצת ספרה אחת, {ולחצי|ולחץ} "{בדקי|בדוק} את השלב". 💕'; st.msgCls = 'info'; }
    if (a === 'stopsolve') st.solving = false;
    if (a === 'check') {
      const k = st.shown + 1, step = sh.steps[k];
      const wrong = step.inputs.map((x, i) => ((st.vals[i] ?? '').replace(/^0+(?=\d)/, '') === x.v ? null : i)).filter((x) => x !== null);
      if (!step.inputs.length || !wrong.length) {
        st.shown = k; st.vals = {}; st.focus = true;
        st.msg = st.shown >= N - 1 ? 'כל הכבוד! פתרת את כל התרגיל במאונך בעצמך! 🏅' : pick(['נכון! ⭐', 'מעולה! {ממשיכות|ממשיכים} {E}', 'בדיוק! ✨', 'יפה מאוד! 💜']); st.msgCls = 'good';
        if (st.shown >= N - 1) st.solving = false;
        hooks.onGood?.(slot);
      } else {
        const empty = wrong.every((i) => !(st.vals[i] ?? ''));
        const x = step.inputs[wrong[0]], pl = placeName(sh.place(x.c) ?? 0);
        const row = sh.rowCls[x.r] || '';
        st.errs = new Set(wrong.map(String));
        st.msg = empty ? 'עוד לא מילאת את כל המשבצות המסומנות 🙂' : `כמעט! 💕 {בדקי|בדוק} שוב את עמודת ${pl}${x.small ? ' — את השארית הקטנה' : row.includes('small') ? ' — את המספר הקטן שמעל העמודה' : ''}.`;
        st.msgCls = 'soft';
      }
    }
    draw();
  };
  draw();
}
const NUM = '\\d+(?:,\\d{3})*';
const ltr = (t) => String(t).replace(new RegExp(`(\\()?((?:=\\s*)?${NUM}(?:\\s*[×÷+−=\\-]\\s*${NUM})*)(\\)?[.,:]?)`, 'g'), (_, o, m, e) => `<span class="nw">${o || ''}<span class="m" dir="ltr">${m.replace(/\d{5,}/g, (n) => Number(n).toLocaleString('en-US'))}</span>${e}</span>`);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function hydrateVert(root, hooks) { root.querySelectorAll('.vert-slot:not([data-ready])').forEach((s) => mountVert(s, hooks)); }
