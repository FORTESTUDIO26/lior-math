// מנוע "מחברת" — תרגילים במאונך, צעד אחר צעד, ספרה בכל משבצת
// המודל טהור (נבדק ב-Node); הרכבת הממשק נמצאת בסוף הקובץ ופועלת רק בדפדפן.

const PLACE_AB = ['א', 'ע', 'מ', 'א״ל', 'ע״א', 'מ״א', 'מ״ל'];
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
  // שלב 0: סידור התרגיל
  const allA = A.map((_, p) => [R.a, col(p)]), allB = B.map((_, p) => [R.b, col(p)]);
  sh.step({ title: 'מסדרים את התרגיל', eq: `${a} ${X} ${b}`, focus: [...allA, ...allB], cols: [col(0)],
    say: 'אחדות מתחת לאחדות. {מתחילות|מתחילים} תמיד מימין.', q: 'אחדות מתחת לאחדות. {מתחילות|מתחילים} מימין.',
    ask: '{קראי|קרא} איך מסדרים את התרגיל, ואז {לחצי|לחץ} "הבנתי, ממשיכים".',
    text: `{כותבות|כותבים} את ${a} למעלה ואת ${b} מתחתיו — <b>אחדות מתחת לאחדות</b> (העמודה הימנית). ${two ? `כי ${b} הוא מספר דו-ספרתי, נכפול פעמיים: קודם בספרת האחדות (${B[0]}), אחר כך בספרת העשרות (${B[1]}), ובסוף נחבר.` : `{כופלות|כופלים} את ${B[0]} בכל ספרה של ${a}, אחת אחרי השנייה.`} {מתחילות|מתחילים} תמיד <b>מימין</b> — מספרת האחדות.` });
  const pass = (m, mi, row, carryRow, shift, title) => {
    let carry = 0;
    A.forEach((d, i) => {
      const p = d * m + carry, place = i + shift, last = i === A.length - 1, nc = Math.floor(p / 10);
      const focus = [[R.a, col(i)], [R.b, col(mi)]]; if (carry) focus.push([carryRow, col(i)]);
      const eq = `${d} ${X} ${m}${carry ? ` + ${carry}` : ''} = ${p}`;
      const s = sh.step({ title, eq, focus, cols: [col(place)], q: `${d} ${X} ${m}${carry ? ` + ${carry}` : ''} = ?`,
        say: last ? `{כותבות|כותבים} ${p}.` : nc ? `{כותבות|כותבים} ${p % 10} למטה, ו-${nc} קטן למעלה.` : `{כותבות|כותבים} ${p} למטה.`,
        ask: `כמה זה ${d} ${X} ${m}${carry ? `, ועוד ${carry} שהעברנו (המספר הקטן למעלה)` : ''}? ${last ? `זו הספרה האחרונה — {כתבי|כתוב} את כל המספר.` : `{כתבי|כתוב} את האחדות למטה${nc ? ', ואת ההעברה קטן מעל הספרה הבאה' : ''}.`}`, text: '' });
      let txt = `{כופלות|כופלים} את ${d} ב-${m}: ${d} ${X} ${m} = ${d * m}.`;
      if (carry) txt += ` {מוסיפות|מוסיפים} את ה-${carry} הקטן שהעברנו: ${d * m} + ${carry} = ${p}.`;
      if (!last) {
        sh.put(row, col(place), p % 10, s);
        if (nc) { sh.put(carryRow, col(i + 1), nc, s, { cls: 'carry' }); txt += ` ב-${p} יש ${nc} עשרות ו-${p % 10} אחדות: {כותבות|כותבים} <b>${p % 10}</b> למטה, ואת ה-<b>${nc}</b> {מעבירות|מעבירים} — {כותבות|כותבים} אותו קטן מעל ה-${A[i + 1]}, כדי לא לשכוח להוסיף אותו בשלב הבא.`; }
        else txt += ` {כותבות|כותבים} <b>${p}</b> למטה. אין מה להעביר.`;
        carry = nc;
      } else {
        digitsR(p).forEach((x, k) => sh.put(row, col(place + k), x, s));
        txt += ` זו הספרה האחרונה של ${a}, אז {כותבות|כותבים} את <b>כל</b> המספר ${p} — אין לאן להעביר.`;
      }
      sh.steps[s].text = txt;
    });
  };
  pass(B[0], 0, two ? R.p1 : R.res, R.c1, 0, `כפל בספרת האחדות (${B[0]})`);
  if (!two) { const l = sh.steps[sh.steps.length - 1]; l.say += ` התשובה: ${res} 🎉`; l.text += ` <b>התוצאה: ${a} ${X} ${b} = ${res}</b> 🎉`; return { sheet: sh, answer: res }; }
  sh.steps[sh.steps.length - 1].text += ` גמרנו את השורה הראשונה: ${a} ${X} ${B[0]} = ${p1}.`;
  const z = sh.step({ title: `כפל בספרת העשרות (${B[1]})`, eq: `${B[1]} ${X} 10 = ${B[1] * 10}`, say: `עכשיו {כופלות|כופלים} ב-${B[1]} של העשרות. קודם {כותבות|כותבים} 0 בצד ימין.`, q: `עכשיו {כופלות|כופלים} ב-${B[1]} של העשרות. מה {כותבות|כותבים} קודם בצד ימין?`, focus: [[R.b, col(1)]], cols: [col(0)],
    ask: `עכשיו {כופלות|כופלים} ב-${B[1]} שבעמודת העשרות. מה {כותבות|כותבים} במקום האחדות בשורה החדשה?`,
    text: `עכשיו {כופלות|כופלים} בספרה ${B[1]} — אבל היא בעמודת העשרות, כלומר היא בעצם <b>${B[1] * 10}</b>. לכן {פותחות|פותחים} שורה חדשה ו{כותבות|כותבים} קודם <b>0</b> בעמודת האחדות. המספרים הקטנים מהכפל הקודם כבר לא שייכים לכאן — הם נעשים חיוורים.` });
  sh.put(R.p2, col(0), 0, z, { cls: 'zero' });
  for (let p = 0; p < W; p++) { const cl = sh.cells[R.c1 + ',' + col(p)]; if (cl) cl.fade = z; }
  pass(B[1], 1, R.p2, R.c2, 1, `כפל בספרת העשרות (${B[1]})`);
  sh.steps[sh.steps.length - 1].text += ` גמרנו את השורה השנייה: ${a} ${X} ${B[1] * 10} = ${p2}.`;
  // חיבור תוצאות הביניים
  const P1 = digitsR(p1), P2 = digitsR(p2), Ln = Math.max(P1.length, P2.length);
  let carry = 0;
  for (let p = 0; p < Ln; p++) {
    const x = P1[p], y = P2[p], sum = (x || 0) + (y || 0) + carry, last = p === Ln - 1;
    const parts = [x, y].filter((v) => v !== undefined), nc = Math.floor(sum / 10);
    const focus = []; if (x !== undefined) focus.push([R.p1, col(p)]); if (y !== undefined) focus.push([R.p2, col(p)]); if (carry) focus.push([R.ac, col(p)]);
    const s = sh.step({ title: 'מחברים את שתי השורות', eq: `${parts.join(' + ')}${carry ? ` + ${carry}` : ''} = ${sum}`, focus, cols: [col(p)], q: `${p === 0 ? '{מחברות|מחברים}: ' : ''}${parts.join(' + ')}${carry ? ` + ${carry}` : ''} = ?`,
      say: `${p === 0 ? '{מחברות|מחברים} את שתי השורות. ' : ''}${last ? `{כותבות|כותבים} ${sum}.` : nc ? `{כותבות|כותבים} ${sum % 10}, ו-${nc} קטן למעלה.` : `{כותבות|כותבים} ${sum}.`}`,
      ask: `{מחברות|מחברים} את שתי השורות, עמודת ${placeName(p)}: כמה זה ${parts.join(' + ')}${carry ? ` ועוד ${carry} שהעברנו` : ''}?`, text: '' });
    if (p === 0) { sh.put(R.p2, col(String(p2).length), '+', s, { cls: 'op', input: false }); sh.ul(R.p2, 0, W - 1, s); }
    let txt = `${p === 0 ? `{מחברות|מחברים} את ${p1} ואת ${p2} — במאונך, מימין לשמאל. ` : ''}עמודת ${placeName(p)}: ${parts.join(' + ')}${carry ? ` + ${carry} (שהעברנו)` : ''} = ${sum}.`;
    if (!last) { sh.put(R.res, col(p), sum % 10, s); if (nc) { sh.put(R.ac, col(p + 1), nc, s, { cls: 'carry' }); txt += ` {כותבות|כותבים} <b>${sum % 10}</b> {ומעבירות|ומעבירים} <b>${nc}</b> קטן לעמודה הבאה.`; } else txt += ` {כותבות|כותבים} <b>${sum}</b>.`; carry = nc; }
    else { sh.steps[s].say += ` התשובה: ${res} 🎉`; digitsR(sum).forEach((v, k) => sh.put(R.res, col(p + k), v, s)); txt += ` {כותבות|כותבים} <b>${sum}</b>. <b>התוצאה: ${a} ${X} ${b} = ${res}</b> 🎉`; }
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
  sh.step({ title: 'מסדרים את התרגיל', eq: `${a} + ${b}`, focus: [[1, col(0)], [2, col(0)]], cols: [col(0)], phase: -1,
    say: 'אחדות מתחת לאחדות. {מתחילות|מתחילים} <b>מימין</b>, מעמודת האחדות.', q: '', text: 'אחדות מתחת לאחדות, ומתחילים מימין.', ask: 'מתחילים מימין, מעמודת האחדות.' });
  const L = Math.max(A.length, B.length); let carry = 0;
  for (let p = 0; p < L; p++) {
    const parts = [A[p], B[p]].filter((v) => v !== undefined), sum = parts.reduce((x, y) => x + y, 0) + carry, last = p === L - 1;
    const carry0 = carry;
    const focus = [[1, col(p)], [2, col(p)]].filter(([r]) => (r === 1 ? A[p] : B[p]) !== undefined); if (carry) focus.push([0, col(p)]);
    const s = sh.step({ title: `חיבור — עמודת ${placeName(p)}`, eq: `${parts.join(' + ')}${carry ? ` + ${carry}` : ''} = ${sum}`, focus, cols: [col(p)], ask: `עמודת ${placeName(p)}: כמה זה ${parts.join(' + ')}${carry ? ` ועוד ${carry} שהעברנו` : ''}?${last ? '' : ' {כתבי|כתוב} את האחדות, ואת ההעברה קטן מעל העמודה הבאה.'}`, text: '' });
    let txt = `עמודת ${placeName(p)}: ${parts.join(' + ')}${carry ? ` + ${carry} (שהעברנו)` : ''} = ${sum}.`;
    if (!last) { sh.put(3, col(p), sum % 10, s); const nc = Math.floor(sum / 10); if (nc) { sh.put(0, col(p + 1), nc, s, { cls: 'carry' }); txt += ` {כותבות|כותבים} ${sum % 10} {ומעבירות|ומעבירים} ${nc} לעמודת ${placeName(p + 1)}.`; } else txt += ` {כותבות|כותבים} ${sum}.`; carry = nc; }
    else { digitsR(sum).forEach((v, k) => sh.put(3, col(p + k), v, s)); txt += ` {כותבות|כותבים} ${sum}. התוצאה: ${res}.`; }
    sh.steps[s].text = txt;
    sh.steps[s].q = `${parts.join(' + ')}${carry0 ? ` + ${carry0}` : ''} = ?`;
    sh.steps[s].say = last ? `{כותבות|כותבים} ${sum}. התשובה: ${res} 🎉` : sum >= 10 ? `${sum} = 10 + ${sum % 10}. {כותבות|כותבים} ${sum % 10} למטה, ואת ה-1 — קטן מעל העמודה הבאה.` : `${sum} קטן מ-10 — {כותבות|כותבים} ${sum} למטה.`;
    sh.steps[s].qh = last ? '{כתבי|כתוב} למטה.' : 'יצא 10 או יותר? למטה — רק האחדות, ואת ה-1 — קטן מעל העמודה הבאה.';
    sh.steps[s].phase = !last && sum >= 10 ? [0, 1, 2] : [0, 1];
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
  sh.cycle = ['👀 למעלה קטן מדי?', '🔄 פורטים', '➖ מחסרים'];
  sh.step({ title: 'מסדרים את התרגיל', eq: `${a} − ${b}`, focus: [[1, col(0)], [2, col(0)]], cols: [col(0)], phase: -1,
    say: 'אחדות מתחת לאחדות. {מתחילות|מתחילים} <b>מימין</b>, ובכל עמודה {בודקות|בודקים}: הספרה למעלה קטנה מדי?', q: '', text: 'אחדות מתחת לאחדות, ומתחילים מימין.', ask: 'מתחילים מימין, מעמודת האחדות.' });
  const cur = A.slice();
  const mark = (p, s) => { const cl = sh.cell(1, col(p)); if (cl.strike === null) cl.strike = s; sh.put(0, col(p), cur[p], s, { cls: 'carry' }); };
  let borrowed = false;
  for (let p = 0; p < A.length; p++) {
    const bot = B[p];
    if (bot !== undefined && cur[p] < bot) {
      let j = p + 1; while (cur[j] === 0) j++;
      const s = sh.step({ title: 'פריטה', eq: `${cur[p]} < ${bot}`, focus: [[1, col(p)], [2, col(p)], [1, col(j)]], cols: [col(p), col(j)], ask: `אי אפשר לחסר ${bot} מ-${cur[p]} — צריך לפרוט! {כתבי|כתוב} למעלה את הספרות החדשות.`, text: '' });
      const oldJ = cur[j], oldP = cur[p];
      cur[j]--; mark(j, s);
      for (let m = j - 1; m > p; m--) { cur[m] = 9; mark(m, s); }
      cur[p] += 10; mark(p, s);
      sh.steps[s].text = j === p + 1
        ? `אי אפשר לחסר ${bot} מ-${oldP}, לכן {פורטות|פורטים}: {לוקחות|לוקחים} 1 מעמודת ${placeName(j)} — ${oldJ} הופך ל-${cur[j]} ({מוחקות|מוחקים} {וכותבות|וכותבים} למעלה), ובעמודת ${placeName(p)} יש עכשיו ${cur[p]}.`
        : `אי אפשר לחסר ${bot} מ-${oldP}, ובעמודות שמשמאל יש 0 — לכן {פורטות|פורטים} מעמודת ${placeName(j)}: ${oldJ} הופך ל-${cur[j]}, כל 0 בדרך הופך ל-9, ובעמודת ${placeName(p)} יש עכשיו ${cur[p]}.`;
      sh.steps[s].say = `${oldP} קטן מ-${bot} — אי אפשר! {לוקחות|לוקחים} 1 מהשכן משמאל: ${oldJ} ← ${cur[j]}${j === p + 1 ? '' : ', כל 0 בדרך ← 9'}, ו-${oldP} ← ${cur[p]}.`;
      sh.steps[s].q = `${oldP} קטן מ-${bot} — {פרטי|פרוט}!`;
      sh.steps[s].qh = j === p + 1 ? `{כתבי|כתוב} למעלה: כמה נשאר ב-${oldJ} אחרי שלקחנו 1, וכמה יש עכשיו בעמודה (10 + ${oldP}).` : `{כתבי|כתוב} למעלה: ה-${oldJ} קטן ב-1, כל 0 בדרך הופך ל-9, ובעמודה יש 10 + ${oldP}.`;
      sh.steps[s].phase = [0, 1]; borrowed = true;
    }
    const top = cur[p], r = top - (bot || 0);
    const leadingZero = p >= resLen;
    const s = sh.step({ title: `חיסור — עמודת ${placeName(p)}`, eq: `${top} ${MI} ${bot || 0} = ${r}`, focus: bot === undefined ? [[1, col(p)]] : [[1, col(p)], [2, col(p)]], cols: [col(p)], ask: bot === undefined ? `עמודת ${placeName(p)}: אין מה לחסר. מה {כותבות|כותבים}?` : `עמודת ${placeName(p)}: כמה זה ${top} ${MI} ${bot}?`, text: '' });
    if (leadingZero) sh.steps[s].text = `עמודת ${placeName(p)}: ${top} ${MI} ${bot || 0} = 0 — זו הספרה הראשונה משמאל, ולא כותבים 0 בהתחלה של מספר.`;
    else { sh.put(3, col(p), r, s); sh.steps[s].text = bot === undefined ? `עמודת ${placeName(p)}: אין מה לחסר — {מורידות|מורידים} את ${top}.` : `עמודת ${placeName(p)}: ${top} ${MI} ${bot} = ${r}.`; }
    sh.steps[s].q = bot === undefined ? `${top} — אין מה לחסר. מה {כותבות|כותבים}?` : `${top} ${MI} ${bot} = ?`;
    sh.steps[s].say = leadingZero ? 'יוצא 0 בהתחלה — לא {כותבות|כותבים} אותו.' : bot === undefined ? `אין מה לחסר — {מורידות|מורידים} את ${top}.` : borrowed ? `{כותבות|כותבים} ${r} למטה.` : `${top} ${top === bot ? 'שווה ל' : 'גדול מ'}-${bot}, אז אפשר לחסר. {כותבות|כותבים} ${r} למטה.`;
    sh.steps[s].phase = borrowed ? 2 : [0, 2]; borrowed = false;
    if (p === A.length - 1) { sh.steps[s].text += ` התוצאה: ${res}.`; sh.steps[s].say += ` התשובה: ${res} 🎉`; }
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
  sh.cycle = true;
  const first = steps[0];
  sh.step({ title: 'מתחילים משמאל', eq: `${N} ÷ ${d}`, focus: [[1, C0]], cols: [C0],
    say: first.col > 0 ? `בחילוק {מתחילות|מתחילים} <b>משמאל</b>. ${d} לא נכנס ב-${ND[0]}, אז {לוקחות|לוקחים} ${first.cur}.` : 'בחילוק {מתחילות|מתחילים} <b>משמאל</b>, מהספרה הראשונה.',
    q: 'בחילוק {מתחילות|מתחילים} משמאל!', text: '' });
  steps.forEach((st, k) => {
    const end = C0 + st.col, len = String(st.cur).length, start = end - len + 1, range = [];
    for (let c = start; c <= end; c++) range.push(c);
    const rowP = 2 + 2 * k, rowR = 3 + 2 * k, last = k === steps.length - 1;
    const curRow = k === 0 ? 1 : 1 + 2 * k, curCells = range.map((c) => [curRow, c]);
    let s = sh.step({ title: 'מחלקים', phase: 0, eq: `${st.cur} ÷ ${d} → ${st.qd}`, focus: [...curCells, ...String(d).split('').map((_, i) => [1, i])], cols: range,
      q: `${st.cur} ÷ ${d} = ?`, qh: `כמה פעמים ${d} נכנס ב-${st.cur}? {כתבי|כתוב} למעלה.`, table: d <= 10 ? d : 0,
      say: st.qd * d === st.cur ? `${st.qd} × ${d} = ${st.cur}, אז {כותבות|כותבים} ${st.qd} למעלה.` : `${st.qd} × ${d} = ${st.prod} (קרוב ל-${st.cur}, לא יותר), אז {כותבות|כותבים} ${st.qd} למעלה.`,
      ask: '', text: `${d} נכנס ב-${st.cur} ${st.qd} פעמים — {כותבות|כותבים} ${st.qd} למעלה.` });
    sh.put(0, end, st.qd, s, { cls: 'quot' });
    s = sh.step({ title: 'כופלים', phase: 1, eq: `${st.qd} × ${d} = ${st.prod}`, focus: [[0, end], ...String(d).split('').map((_, i) => [1, i])], cols: range,
      q: `${st.qd} × ${d} = ?`, qh: `{כתבי|כתוב} מתחת ל-${st.cur}.`, say: `{כותבות|כותבים} ${st.prod} מתחת ל-${st.cur}.`, ask: '', text: `${st.qd} × ${d} = ${st.prod}.` });
    String(st.prod).split('').reverse().forEach((x, j) => sh.put(rowP, end - j, x, s));
    sh.put(rowP, start - 1, MI, s, { cls: 'op', input: false });
    sh.ul(rowP, start, end, s);
    const wr = st.rem > 0 || last;
    s = sh.step({ title: 'מחסרים', phase: 2, eq: `${st.cur} − ${st.prod} = ${st.rem}`, focus: [...curCells, ...range.map((c) => [rowP, c])], cols: range,
      q: `${st.cur} − ${st.prod} = ?`, qh: '{כתבי|כתוב} מתחת לקו.',
      say: (last ? (st.rem ? `נשאר ${st.rem} — זו השארית. התשובה: ${q} ושארית ${st.rem} 🎉` : `נשאר 0. התשובה: ${q} 🎉`) : (wr ? `נשאר ${st.rem}.` : 'נשאר 0 — לא {כותבות|כותבים} כלום.')),
      ask: '', text: `${st.cur} − ${st.prod} = ${st.rem}.` });
    if (wr) String(st.rem).split('').reverse().forEach((x, j) => sh.put(rowR, end - j, x, s, { cls: last ? 'remfinal' : '' }));
    if (!last) {
      const nx = st.col + 1, nextCur = st.rem * 10 + Number(ND[nx]);
      s = sh.step({ title: 'מורידים', phase: 3, eq: `↓ ${ND[nx]}`, focus: [[1, C0 + nx]], cols: [C0 + nx],
        q: 'איזו ספרה {מורידות|מורידים}? ⬇️', qh: '{עקבי|עקוב} אחרי החץ.', say: `{מורידות|מורידים} את ה-${ND[nx]}. עכשיו יש ${nextCur}.`, ask: '', text: `{מורידות|מורידים} את ${ND[nx]}.` });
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
    const nxt = ND[st.col + 1];
    const s = sh.step({ title: 'חילוק קצר', eq: `${st.cur} ÷ ${d} → ${st.qd}`, focus: range.map((c) => [1, c]), cols: range,
      q: `${st.cur} ÷ ${d} = ?`, table: d <= 10 ? d : 0,
      qh: last ? `כמה פעמים ${d} נכנס ב-${st.cur}? {כתבי|כתוב} למעלה.` : `כמה פעמים ${d} נכנס ב-${st.cur}? {כתבי|כתוב} למעלה${st.rem ? ', ואת מה שנשאר — קטן ליד ה-' + nxt : ''}.`,
      say: `${st.qd} × ${d} = ${st.prod}, {כותבות|כותבים} ${st.qd} למעלה. ` + (last ? (st.rem ? `נשאר ${st.rem} — זו השארית. התשובה: ${q} ושארית ${st.rem} 🎉` : `התשובה: ${q} 🎉`) : (st.rem ? `נשאר ${st.rem} → {כותבות|כותבים} אותו קטן ליד ה-${nxt}.` : 'לא נשאר כלום.')),
      ask: '', text: '' });
    sh.put(0, end, st.qd, s, { cls: 'quot' });
    if (!last && st.rem > 0) sh.put(1, end + 1, st.rem, s, { small: true });
    sh.steps[s].text = sh.steps[s].say;
  });
  return { sheet: sh, answer: q, rem };
}

const fin = (r) => { r.sheet.steps.forEach((x) => { x.ask = x.ask || [x.q, x.qh].filter(Boolean).join(' '); x.text = x.text || x.say; }); return r; };
export function buildVert(spec) {
  const { op, a, b } = spec;
  if (op === 'mul') return buildMul(a, b);
  if (op === 'add') return buildAdd(a, b);
  if (op === 'sub') return buildSub(a, b);
  if (op === 'frac') { const D = buildFrac(spec); return { sheet: { steps: D.steps.map((x) => ({ ...x, inputs: x.inputs.map((v) => ({ v })) })) }, answer: { w: D.rw, n: D.rn, d: D.d } }; }
  if (op === 'dist') { const D = buildDist(spec); return { sheet: { steps: D.steps.map((x) => ({ ...x, inputs: x.inputs.map((v) => ({ v })) })) }, answer: D.res }; }
  if (op === 'ldiv') return fin(buildLongDiv(a, b));
  if (op === 'sdiv') return fin(buildShortDiv(a, b));
  throw new Error('unknown op ' + op);
}
const CYCLE = ['➗ מחלקים', '✖️ כופלים', '➖ מחסרים', '⬇️ מורידים'];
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
  const focus = new Set(cur >= 0 && cur < sh.steps.length && !st.scratch ? (sh.steps[cur].focus || []).map(([r, c]) => r + ',' + c) : []);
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
      if (cl.fade !== undefined && cl.fade <= Math.max(shown, cur)) cls.push('faded');
      if (main || small) cls.push(...cl.cls.trim().split(/\s+/).filter(Boolean));
      if (cur >= 0 && (cl.main.some((v) => v.s === cur) || cl.small.some((v) => v.s === cur)) && cur <= shown) cls.push('curstep');
      if (cl.ul !== null && cl.ul === cur && cur > shown) cls.push('ul');
      if (cur > shown && cl.main.some((v) => v.s === cur && !inputs.has(r + ',' + c)) ) main = cl.main.find((v) => v.s === cur).v, cls.push('curstep');
    }
    const key = r + ',' + c;
    if (focus.has(key)) cls.push('focus');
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
    for (const a of arrows) { const x = a.c + 0.5, a0 = a.r0, a1 = a.r1; h += `<line x1="${x}" y1="${a0 + 0.92}" x2="${x}" y2="${a1 + 0.08}" stroke="#FF5FA2" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-dasharray="4 3"/><path d="M${x - 0.16},${a1 - 0.12} L${x},${a1 + 0.1} L${x + 0.16},${a1 - 0.12}" fill="none" stroke="#FF5FA2" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`; }
    h += '</svg>';
  }
  return h + '</div>';
}

export function mountVert(slot, hooks = {}) {
  if (slot.dataset.ready) return; slot.dataset.ready = '1';
  const spec = JSON.parse(slot.dataset.vert), mode = slot.dataset.mode || 'full';
  if (spec.op === 'dist') return mountDist(slot, spec, mode);
  if (spec.op === 'frac') return mountFrac(slot, spec, mode);
  const { sheet: sh, answer: ANS } = buildVert(spec);
  const N = sh.steps.length;
  const st = { shown: mode === 'full' ? N - 1 : -1, solving: mode === 'solve', vals: {}, errs: null, msg: '', tries: 0, scratch: mode === 'scratch' };
  const say = (x) => x.say || x.text, ask = (x) => x.q || x.ask;
  const draw = () => {
    const solveK = st.solving && st.shown < N - 1 ? st.shown + 1 : null;
    let h = `<div class="nb-wrap">${renderGrid(sh, st.shown, { solveK, scratch: st.scratch, vals: st.vals, errs: st.errs })}</div>`;
    if (st.scratch) h += `<p class="vhint">✏️ דף טיוטה — אפשר לכתוב כאן ספרות. בודקים רק את התשובה למעלה.</p>`;
    else if (mode === 'full') h += `<ol class="vsteps">${sh.steps.map((x) => `<li>${x.eq ? `<span class="m" dir="ltr">${x.eq}</span> — ` : ''}${ltr(say(x))}</li>`).join('')}</ol>`;
    else {
      const done = st.shown >= N - 1;
      let bub;
      if (solveK !== null && !sh.steps[solveK].inputs.length) { const x = sh.steps[solveK]; bub = `${x.eq ? `<div class="vq"><span class="m big" dir="ltr">${x.eq}</span></div>` : ''}<div class="vsay">${ltr(say(x))}</div>`; }
      else if (solveK !== null) { const x = sh.steps[solveK]; bub = `<div class="vq">${x.inputs.length && /[=?]/.test(ask(x)) && !/[\u0590-\u05FF]/.test(ask(x)) ? `<span class="m big" dir="ltr">${ltrPlain(ask(x))}</span>` : `<span>${ltr(ask(x))}</span>`}</div>${x.inputs.length ? `<small>${x.qh ? ltr(x.qh) : '{כתבי|כתוב} במשבצות המסומנות'}</small>` : ''}`; }
      else if (st.shown < 0) bub = `<div class="vq"><span>איך פותרים? {לחצי|לחץ} <b>הבא</b> 👇</span></div>`;
      else { const x = sh.steps[st.shown]; bub = `${x.eq ? `<div class="vq"><span class="m big" dir="ltr">${x.eq}</span></div>` : ''}<div class="vsay">${ltr(say(x))}</div>`; }
      const cur = sh.steps[solveK !== null ? solveK : st.shown];
      if (sh.cycle) h += `<div class="vcycle" dir="rtl">${(Array.isArray(sh.cycle) ? sh.cycle : CYCLE).map((c, i) => `<span class="${cur && (cur.phase === i || (Array.isArray(cur.phase) && cur.phase.includes(i))) ? 'on' : ''}">${c}</span>`).join('')}</div>`;
      h += `<div class="vbub ${solveK !== null ? 'solving' : ''} ${st.msgCls || ''}" aria-live="polite">${bub}${st.msg ? `<div class="vmsg2">${st.msg}</div>` : ''}</div>`;
      if (solveK !== null) {
        const x = sh.steps[solveK];
        h += `<div class="vbtns">${x.inputs.length ? '' : '<button class="btn primary" data-a="check">הבנתי ▶</button>'}<button class="btn soft sm" data-a="help">💡 עזרה</button>${x.table ? `<button class="btn soft sm" data-a="table">🔢 {חפשי|חפש} בלוח הכפל</button>` : ''}<button class="btn ghost sm" data-a="stopsolve">👀 רק להסתכל</button></div>`;
      } else {
        h += `<div class="vbtns main">${st.shown >= 0 ? '<button class="btn ghost" data-a="prev" aria-label="שלב קודם">◀</button>' : ''}
          ${done ? '<button class="btn soft" data-a="reset">↺ עוד פעם</button>' : '<button class="btn primary big" data-a="next">הבא ▶</button>'}
          ${done ? '' : '<button class="btn soft" data-a="solve">✏️ עכשיו אני</button>'}</div>
          ${done ? '' : '<button class="btn link sm" data-a="full">👀 לראות את כל הפתרון</button>'}`;
      }
    }
    slot.innerHTML = h;
    const ins = [...slot.querySelectorAll('.nci')];
    ins.forEach((inp, idx) => {
      inp.oninput = () => {
        inp.value = inp.value.replace(/\D/g, ''); st.vals[inp.dataset.i] = inp.value;
        if (st.scratch || solveK === null) { if (inp.value.length >= Number(inp.getAttribute('maxlength')) && ins[idx + 1]) ins[idx + 1].focus({ preventScroll: true }); return; }
        const need = sh.steps[solveK].inputs;
        const x = need[Number(inp.dataset.i)];
        if (x && inp.value.length >= x.v.length) { const nx = ins.find((o) => !(st.vals[o.dataset.i] || '').length); if (nx) nx.focus({ preventScroll: true }); }
        if (need.every((y, i) => (st.vals[i] || '').length >= y.v.length)) setTimeout(() => act('check'), 150);
      };
    });
    if (solveK !== null && ins.length && st.focus) { (ins.find((o) => !(o.value || '').length) || ins[0]).focus({ preventScroll: true }); st.focus = false; }
    slot.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a)));
  };
  const act = (a) => {
    if (a === 'table') { const x = sh.steps[st.shown + 1]; document.dispatchEvent(new CustomEvent('open-table', { detail: { r: x && x.table } })); return; }
    st.msg = ''; st.msgCls = ''; st.errs = null;
    if (a === 'next' || a === 'help') { st.shown = Math.min(N - 1, st.shown + 1); st.vals = {}; st.tries = 0; st.focus = true; if (a === 'help') { st.msg = 'ככה עושים את השלב הזה 👆 עכשיו {נסי|נסה} את הבא!'; st.msgCls = 'info'; if (st.shown >= N - 1) st.solving = false; } }
    if (a === 'full') { st.shown = N - 1; st.solving = false; }
    if (a === 'reset') { st.shown = -1; st.vals = {}; }
    if (a === 'prev') st.shown = Math.max(-1, st.shown - 1);
    if (a === 'solve') { st.solving = true; st.focus = true; st.tries = 0; }
    if (a === 'stopsolve') st.solving = false;
    if (a === 'check') {
      const k = st.shown + 1, step = sh.steps[k];
      const wrong = step.inputs.map((x, i) => ((st.vals[i] ?? '').replace(/^0+(?=\d)/, '') === x.v ? null : i)).filter((x) => x !== null);
      if (!wrong.length) {
        st.shown = k; st.vals = {}; st.tries = 0; st.focus = true;
        if (step.inputs.length) { st.msg = st.shown >= N - 1 ? 'פתרת לבד את כל התרגיל! 🏅' : pick(['נכון! ⭐', 'יפה! ✨', 'בדיוק! 💜', 'מעולה! {E}']); st.msgCls = 'good'; }
        if (st.shown >= N - 1) { st.solving = false; setTimeout(() => slot.dispatchEvent(new CustomEvent('vert-solved', { bubbles: true, detail: { answer: ANS } })), 0); }
        hooks.onGood?.(slot);
      } else {
        st.tries++;
        st.errs = new Set(wrong.map(String));
        wrong.forEach((i) => { st.vals[i] = ''; });
        st.msg = st.tries >= 2 ? `רמז: ${ltr(say(step))}` : 'כמעט! {נסי|נסה} שוב 💕'; st.msgCls = 'soft';
      }
    }
    draw();
  };
  draw();
}
const ltrPlain = (t) => String(t).replace(/\d{5,}/g, (n) => Number(n).toLocaleString('en-US'));
const NUM = '\\d+(?:,\\d{3})*';
const ltr = (t) => String(t).replace(new RegExp(`(\\()?((?:=\\s*)?${NUM}(?:\\s*[×÷+−=\\-]\\s*${NUM})*)(\\)?[.,:]?)`, 'g'), (_, o, m, e) => `<span class="nw">${o || ''}<span class="m" dir="ltr">${m.replace(/\d{5,}/g, (n) => Number(n).toLocaleString('en-US'))}</span>${e}</span>`);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function hydrateVert(root, hooks) { root.querySelectorAll('.vert-slot:not([data-ready])').forEach((s) => mountVert(s, hooks)); }

// ---------------- חוק הפילוג: שלב אחר שלב ----------------
export function buildDist({ a, b, s }) {
  const n = s === 'b' ? b : a, m = s === 'b' ? a : b;
  const parts = String(n).split('').map((d, i, arr) => Number(d) * 10 ** (arr.length - 1 - i)).filter((x) => x > 0);
  const ex = (p) => (s === 'b' ? `${m} × ${p}` : `${p} × ${m}`);
  const prods = parts.map((p) => p * m), res = a * b;
  const names = parts.length === 3 ? 'מאות, עשרות ואחדות' : 'עשרות ואחדות';
  const steps = [{ title: 'מפרקים', eq: `${n} = ${parts.join(' + ')}`, inputs: parts.map(String), phase: 0,
    say: `{מפרקות|מפרקים} את ${n} ל${names}: ${parts.join(' + ')}.`, q: `${n} = ${parts.map(() => '?').join(' + ')}`, qh: `{פרקי|פרק} ל${names}.` }];
  parts.forEach((p, i) => {
    const z = String(p).length - 1, d = p / 10 ** z;
    const trick = z > 0 ? (s === 'b' ? `${m} × ${d} = ${m * d}, {ומוסיפות|ומוסיפים} ${'0'.repeat(z)} ← ${fmtN(prods[i])}` : `${d} × ${m} = ${d * m}, {ומוסיפות|ומוסיפים} ${'0'.repeat(z)} ← ${fmtN(prods[i])}`) : '';
    steps.push({ title: 'כופלים', eq: `${ex(p)} = ${prods[i]}`, inputs: [String(prods[i])], phase: 1, part: i,
      say: z > 0 ? (d === 1 ? `טריק: כפול ${p}? {מוסיפות|מוסיפים} ${'0'.repeat(z)} בסוף ← ${fmtN(prods[i])}` : `טריק: ${trick}`) : `${ex(p)} = ${prods[i]}.`, q: `${ex(p)} = ?`, qh: z > 0 ? (d === 1 ? `טריק: כפול ${p}? {הוסיפי|הוסף} ${'0'.repeat(z)} בסוף.` : `טריק: {כפלי|כפול} ${s === 'b' ? `${m} × ${d}` : `${d} × ${m}`} {והוסיפי|והוסף} ${'0'.repeat(z)} בסוף.`) : '', table: z === 0 && m <= 10 ? m : (s !== 'b' && m <= 10 ? m : 0) });
  });
  steps.push({ title: 'מחברים', eq: `${prods.join(' + ')} = ${res}`, inputs: [String(res)], phase: 2,
    say: `{מחברות|מחברים} את התוצאות. התשובה: ${fmtN(res)} 🎉`, q: `${prods.join(' + ')} = ?`, qh: '' });
  steps.forEach((x) => { x.text = x.say; x.ask = [x.q, x.qh].filter(Boolean).join(' '); });
  return { n, m, parts, prods, res, steps, ex };
}
const fmtN = (x) => (x >= 10000 ? x.toLocaleString('en-US') : String(x));
const DCYCLE = ['✂️ מפרקים', '✖️ כופלים', '➕ מחברים'];
function mountDist(slot, spec, mode) {
  const D = buildDist(spec), N = D.steps.length;
  if (mode === 'scratch') { slot.innerHTML = ''; return; }
  const st = { shown: mode === 'full' ? N - 1 : -1, solving: mode === 'solve', vals: {}, errs: null, msg: '', tries: 0 };
  const val = (k, idx, text, solveK) => {
    if (solveK === k) { const i = idx; const e = st.errs && st.errs.has(String(i)); return `<input class="dvi nci ${e ? 'err' : ''}" data-i="${i}" inputmode="numeric" maxlength="${k === 0 ? Math.max(...D.steps[0].inputs.map((x) => x.length)) : D.steps[k].inputs[i].length}" value="${st.vals[i] || ''}" aria-label="מספר חסר" style="width:${D.steps[k].inputs[i].length * 0.72 + 0.9}em">`; }
    return st.shown >= k ? `<b class="dv">${text}</b>` : '<span class="dq">?</span>';
  };
  const board = (solveK) => {
    const sh = st.shown, k0 = solveK ?? -9;
    const reach = Math.max(sh, solveK ?? -1);
    let h = `<div class="dboard"><div class="dhead" dir="ltr">${spec.a} × ${spec.b}</div>`;
    if (reach >= 0) {
      h += `<div class="dbar" dir="ltr">${D.parts.map((p, i) => `<div class="dblk c${i} ${solveK === i + 1 ? 'focus' : ''}" style="flex:${Math.max(p, D.n / 5)}"><small>${sh >= 0 ? D.ex(p) : '?'}</small><b>${sh >= i + 1 ? fmtN(D.prods[i]) : ''}</b></div>`).join('')}</div>`;
      h += `<div class="dline" dir="ltr"><span>=</span> ${D.parts.map((p, i) => `<span class="dpar c${i}">(${spec.s === 'b' ? `${D.m} × ${val(0, i, p, k0)}` : `${val(0, i, p, k0)} × ${D.m}`})</span>`).join(' + ')}</div>`;
    }
    if (reach >= 1) h += `<div class="dline" dir="ltr"><span>=</span> ${D.parts.map((_, i) => (reach >= i + 1 ? `<span class="c${i}t">${val(i + 1, 0, fmtN(D.prods[i]), k0)}</span>` : '<span class="dq">?</span>')).join(' + ')}</div>`;
    if (reach >= N - 1) h += `<div class="dline fin" dir="ltr"><span>=</span> ${val(N - 1, 0, fmtN(D.res), k0)}</div>`;
    return h + '</div>';
  };
  const draw = () => {
    const solveK = st.solving && st.shown < N - 1 ? st.shown + 1 : null;
    let h = board(solveK);
    if (mode === 'full') h += `<ol class="vsteps">${D.steps.map((x) => `<li>${ltr(x.say)}</li>`).join('')}</ol>`;
    else {
      const done = st.shown >= N - 1, cur = D.steps[solveK !== null ? solveK : st.shown];
      h += `<div class="vcycle" dir="rtl">${DCYCLE.map((c, i) => `<span class="${cur && cur.phase === i ? 'on' : ''}">${c}</span>`).join('')}</div>`;
      let bub;
      if (solveK !== null) { const x = D.steps[solveK]; bub = `<div class="vq"><span class="m big" dir="ltr">${ltrPlain(x.q)}</span></div><small>${x.qh ? ltr(x.qh) : '{כתבי|כתוב} במשבצות'}</small>`; }
      else if (st.shown < 0) bub = `<div class="vq"><span>איך פותרים? {לחצי|לחץ} <b>הבא</b> 👇</span></div>`;
      else { const x = D.steps[st.shown]; bub = `<div class="vsay">${ltr(x.say)}</div>`; }
      h += `<div class="vbub ${solveK !== null ? 'solving' : ''} ${st.msgCls || ''}" aria-live="polite">${bub}${st.msg ? `<div class="vmsg2">${st.msg}</div>` : ''}</div>`;
      if (solveK !== null) h += `<div class="vbtns"><button class="btn soft sm" data-a="help">💡 עזרה</button>${D.steps[solveK].table ? '<button class="btn soft sm" data-a="table">🔢 {חפשי|חפש} בלוח הכפל</button>' : ''}<button class="btn ghost sm" data-a="stopsolve">👀 רק להסתכל</button></div>`;
      else h += `<div class="vbtns main">${st.shown >= 0 ? '<button class="btn ghost" data-a="prev" aria-label="שלב קודם">◀</button>' : ''}${done ? '<button class="btn soft" data-a="reset">↺ עוד פעם</button>' : '<button class="btn primary big" data-a="next">הבא ▶</button>'}${done ? '' : '<button class="btn soft" data-a="solve">✏️ עכשיו אני</button>'}</div>${done ? '' : '<button class="btn link sm" data-a="full">👀 לראות את כל הפתרון</button>'}`;
    }
    slot.innerHTML = h;
    const ins = [...slot.querySelectorAll('.dvi')];
    ins.forEach((inp) => {
      inp.oninput = () => {
        inp.value = inp.value.replace(/\D/g, ''); st.vals[inp.dataset.i] = inp.value;
        const need = D.steps[solveK].inputs;
        if (solveK !== 0 && inp.value.length >= need[+inp.dataset.i].length) { const nx = ins.find((o) => !(st.vals[o.dataset.i] || '').length); if (nx) nx.focus({ preventScroll: true }); }
        const full = solveK === 0 ? need.every((_, i) => (st.vals[i] || '').length) && need.reduce((t, _, i) => t + (st.vals[i] || '').length, 0) >= need.join('').length : need.every((y, i) => (st.vals[i] || '').length >= y.length);
        if (full) setTimeout(() => act('check'), 150);
      };
    });
    if (solveK !== null && ins.length && st.focus) { (ins.find((o) => !o.value) || ins[0]).focus({ preventScroll: true }); st.focus = false; }
    slot.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a)));
  };
  const act = (a) => {
    if (a === 'table') { const x = D.steps[st.shown + 1]; document.dispatchEvent(new CustomEvent('open-table', { detail: { r: x && x.table } })); return; }
    st.msg = ''; st.msgCls = ''; st.errs = null;
    if (a === 'next' || a === 'help') { st.shown = Math.min(N - 1, st.shown + 1); st.vals = {}; st.tries = 0; st.focus = true; if (a === 'help') { st.msg = 'ככה עושים את השלב הזה 👆 עכשיו {נסי|נסה} את הבא!'; st.msgCls = 'info'; if (st.shown >= N - 1) st.solving = false; } }
    if (a === 'full') { st.shown = N - 1; st.solving = false; }
    if (a === 'reset') { st.shown = -1; st.vals = {}; }
    if (a === 'prev') st.shown = Math.max(-1, st.shown - 1);
    if (a === 'solve') { st.solving = true; st.focus = true; st.tries = 0; }
    if (a === 'stopsolve') st.solving = false;
    if (a === 'check') {
      const k = st.shown + 1, step = D.steps[k];
      let wrong = step.inputs.map((x, i) => ((st.vals[i] ?? '').replace(/^0+(?=\d)/, '') === x ? null : i)).filter((x) => x !== null);
      if (k === 0 && wrong.length) { // פירוק בכל סדר מתקבל
        const got = step.inputs.map((_, i) => (st.vals[i] || '').replace(/^0+(?=\d)/, '')).sort().join(','), exp = [...step.inputs].sort().join(',');
        if (got === exp) wrong = [];
      }
      if (!wrong.length) {
        st.shown = k; st.vals = {}; st.tries = 0; st.focus = true;
        st.msg = st.shown >= N - 1 ? 'פתרת לבד את כל התרגיל! 🏅' : pick(['נכון! ⭐', 'יפה! ✨', 'בדיוק! 💜', 'מעולה! {E}']); st.msgCls = 'good';
        if (st.shown >= N - 1) { st.solving = false; setTimeout(() => slot.dispatchEvent(new CustomEvent('vert-solved', { bubbles: true, detail: { answer: D.res } })), 0); }
      } else {
        st.tries++; st.errs = new Set(wrong.map(String)); wrong.forEach((i) => { st.vals[i] = ''; });
        st.msg = st.tries >= 2 ? `רמז: ${ltr(step.say)}` : 'כמעט! {נסי|נסה} שוב 💕'; st.msgCls = 'soft';
      }
    }
    draw();
  };
  draw();
}

// ---------------- שברים: שלב אחר שלב ----------------
// spec: { op: 'frac', x: [w, n, d], y: [w, n, d], o: '+' | '-' }
const gcdN = (a, b) => (b ? gcdN(b, a % b) : a);
const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const E = (h) => `<span class="m" dir="ltr">${h}</span>`;
const MXN = (w, n, d) => (n === 0 ? `${w}` : w === 0 ? FR(n, d) : `<span class="mx">${w}${FR(n, d)}</span>`);
const fbarS = (parts, k, cls) => {
  const W = 240, H = 28, pw = W / parts; let s = `<svg class="fbar ${cls || ''}" viewBox="-2 -2 ${W + 4} ${H + 4}" width="${W}" height="${H}" aria-hidden="true">`;
  for (let i = 0; i < parts; i++) s += `<rect x="${(i * pw).toFixed(2)}" y="0" width="${pw.toFixed(2)}" height="${H}" fill="${i < k ? 'var(--lilacM)' : '#fff'}" stroke="#000" stroke-width="1.5"/>`;
  return s + '</svg>';
};
export function buildFrac({ x, y, o }) {
  const [w1, n1, d1] = x, [w2, n2, d2] = y, sym = o === '+' ? '+' : '−';
  const L = (d1 * d2) / gcdN(d1, d2), k1 = L / d1, k2 = L / d2;
  let A = n1 * k1, B = n2 * k2, W1 = w1;
  const steps = [];
  const one = w1 === 1 && n1 === 0 && w2 === 0; // השלמה לשלם: 1 − שבר
  const S = (o2) => { o2.inputs = o2.inputs.map(String); steps.push(o2); return o2; };
  // תבניות: v(i, value) מחזיר ערך או משבצת
  if (d1 !== d2) S({ title: 'מכנה משותף', phase: 0, inputs: [L], tpl: (v) => `${v(0, L)}`, lab: 'מכנה משותף',
    q: `מכנה משותף ל-${d1} ול-${d2}`, qh: `המספר הכי קטן ש-${d1} וגם ${d2} נכנסים בו.`, say: `מכנה משותף: <b>${L}</b> — גם ${d1} וגם ${d2} נכנסים בו.` });
  if (n1 > 0 && d1 !== L) S({ title: 'מרחיבים', phase: 0, inputs: [A], tpl: (v) => `${FR(n1, d1)} = ${FR(v(0, A), L)}`,
    q: 'מרחיבים', qh: `${E(`${d1} × ${k1} = ${L}`)}, אז גם את המונה {כפלי|כפול} ב-${k1}.`, say: `${E(`${FR(n1, d1)} = ${FR(A, L)}`)} — {כופלות|כופלים} מונה ומכנה ב-${k1}.` });
  if (d2 !== L) S({ title: 'מרחיבים', phase: 0, inputs: [B], tpl: (v) => `${FR(n2, d2)} = ${FR(v(0, B), L)}`,
    q: 'מרחיבים', qh: `${E(`${d2} × ${k2} = ${L}`)}, אז גם את המונה {כפלי|כפול} ב-${k2}.`, say: `${E(`${FR(n2, d2)} = ${FR(B, L)}`)} — {כופלות|כופלים} מונה ומכנה ב-${k2}.` });
  if (one) S({ title: 'שלם = כל החלקים', phase: 0, inputs: [L], tpl: (v) => `1 = ${FR(v(0, L), L)}`,
    q: 'שלם אחד', qh: `כמה חלקים של ${E(FR(1, L))} יש בשלם?`, say: `שלם אחד ${E(`= ${FR(L, L)}`)} — כל ${L} החלקים.` });
  if (one) { A = L; W1 = 0; }
  if (o === '-' && !one && A < B && W1 > 0) {
    const nw = W1 - 1, nA = A + L, oW = W1, oA = A;
    S({ title: 'פורטים שלם', phase: 1, inputs: [nw, nA], tpl: (v) => `${MXN(oW, oA, L)} = <span class="mx">${v(0, nw)}${FR(v(1, nA), L)}</span>`,
      q: 'פורטים שלם', qh: `${E(FR(A, L))} קטן מ-${E(FR(B, L))}. {קחי|קח} שלם אחד (${E(`= ${FR(L, L)}`)}) {והוסיפי|והוסף} לשבר.`,
      say: `${E(FR(A, L))} קטן מ-${E(FR(B, L))}, אז {פורטות|פורטים} שלם: ${E(`${MXN(W1, A, L)} = ${MXN(nw, nA, L)}`)}.` });
    W1 = nw; A = nA;
  }
  let W = o === '+' ? W1 + w2 : W1 - w2;
  if (W1 > 0 || w2 > 0) S({ title: 'שלמים', phase: 1, inputs: [W], tpl: (v) => `${W1} ${sym} ${w2} = ${v(0, W)}`,
    q: 'שלמים לחוד', qh: '', say: `{מחשבות|מחשבים} שלמים לחוד: ${E(`${W1} ${sym} ${w2} = ${W}`)}.` });
  const V = o === '+' ? A + B : A - B;
  S({ title: 'מונים', phase: 2, inputs: [V], tpl: (v) => `${FR(A, L)} ${sym} ${FR(B, L)} = ${FR(v(0, V), L)}`,
    q: 'שברים לחוד', qh: `המכנה נשאר ${L}. {חשבי|חשוב} רק את המונים: ${E(`${A} ${sym} ${B}`)}.`, say: `המכנה נשאר ${L}, ו{מחשבות|מחשבים} רק את המונים: ${E(`${A} ${sym} ${B} = ${V}`)}.` });
  let rw = W, rn = V;
  if (V >= L && V > 0) {
    rw = W + Math.floor(V / L); rn = V % L;
    S({ title: 'יותר משלם', phase: 2, inputs: rn ? [rw, rn] : [rw], tpl: (v) => `${W ? `${W} + ` : ''}${FR(V, L)} = ${rn ? `<span class="mx">${v(0, rw)}${FR(v(1, rn), L)}</span>` : v(0, rw)}`,
      q: V === L ? 'שלם שלם!' : 'יותר משלם!', qh: `${E(`${FR(L, L)} = 1`)} — {הוציאי|הוצא} את השלם.`, say: V === L ? `${E(`${FR(V, L)} = 1`)} — שלם אחד!` : `${E(FR(V, L))} זה יותר משלם (${E(`${FR(L, L)} = 1`)}), אז {מוציאות|מוציאים} שלם.` });
  }
  const res = MXN(rw, rn, L);
  steps[steps.length - 1].say += ` התשובה: ${E(res)} 🎉`;
  const simp = rn ? gcdN(rn, L) : 1;
  if (simp > 1) steps[steps.length - 1].say += ` (אפשר גם לצמצם: ${E(MXN(rw, rn / simp, L / simp))})`;
  steps.forEach((s) => { s.text = s.say; s.ask = s.q + (s.qh ? ' ' + s.qh : ''); });
  return { steps, L, rw, rn, d: L, head: `${one ? '1' : MXN(w1, n1, d1)} ${sym} ${MXN(w2, n2, d2)}`, bars: [[n1, d1], [n2, d2]], one, A0: n1 * k1, B0: n2 * k2 };
}
function mountFrac(slot, spec, mode) {
  const D = buildFrac(spec);
  const ltrM = (h) => `<span class="m fbig" dir="ltr">${h}</span>`;
  mountStepper(slot, mode, {
    steps: D.steps, answer: { w: D.rw, n: D.rn, d: D.d },
    strip: ['🧩 מכנה משותף', '🔢 שלמים', '🍕 שברים'],
    board: (shown, solveK, val) => {
      const reach = Math.max(shown, solveK ?? -1);
      const lastP0 = D.steps.reduce((m, s, i) => (s.phase === 0 ? i : m), -1);
      const showL = lastP0 < 0 || shown >= lastP0;
      let h = `<div class="dboard fboard"><div class="dhead">${ltrM(D.head)}</div>`;
      if (!D.one) h += `<div class="fbars" dir="ltr">${D.bars.map(([n, d], i) => `<div>${showL ? fbarS(D.L, i ? D.B0 : D.A0) : fbarS(d, n)}</div>`).join('')}</div>`;
      D.steps.forEach((s, k) => {
        if (k > reach) return;
        const v = (i, value) => (solveK === k ? val(i, String(value).length) : `<b class="dv">${value}</b>`);
        h += `<div class="dline ${k === solveK ? 'cur' : ''}" dir="ltr">${s.lab ? `<span class="flab" dir="rtl">${s.lab}:</span> ` : ''}${ltrM(s.tpl(v))}</div>`;
      });
      return h + '</div>';
    },
  });
}
// מנוע משותף: צפייה שלב-שלב / פתרון עצמי עם בדיקה אוטומטית
function mountStepper(slot, mode, M) {
  const N = M.steps.length;
  if (mode === 'scratch') { slot.innerHTML = ''; return; }
  const st = { shown: mode === 'full' ? N - 1 : -1, solving: mode === 'solve', vals: {}, errs: null, msg: '', tries: 0 };
  const draw = () => {
    const solveK = st.solving && st.shown < N - 1 ? st.shown + 1 : null;
    const val = (i, len) => { const e = st.errs && st.errs.has(String(i)); return `<input class="dvi nci ${e ? 'err' : ''}" data-i="${i}" inputmode="numeric" maxlength="${len}" value="${st.vals[i] || ''}" aria-label="מספר חסר" style="width:${len * 0.72 + 0.9}em">`; };
    let h = M.board(st.shown, solveK, val);
    if (mode === 'full') h += `<ol class="vsteps">${M.steps.map((x) => `<li>${x.say}</li>`).join('')}</ol>`;
    else {
      const done = st.shown >= N - 1, cur = M.steps[solveK !== null ? solveK : st.shown];
      if (M.strip) h += `<div class="vcycle" dir="rtl">${M.strip.map((c, i) => `<span class="${cur && cur.phase === i ? 'on' : ''}">${c}</span>`).join('')}</div>`;
      let bub;
      if (solveK !== null) { const x = M.steps[solveK]; bub = `<div class="vq"><span>${x.q}</span></div><small>${x.qh || '{כתבי|כתוב} במשבצות המסומנות'}</small>`; }
      else if (st.shown < 0) bub = `<div class="vq"><span>איך פותרים? {לחצי|לחץ} <b>הבא</b> 👇</span></div>`;
      else bub = `<div class="vsay">${M.steps[st.shown].say}</div>`;
      h += `<div class="vbub ${solveK !== null ? 'solving' : ''} ${st.msgCls || ''}" aria-live="polite">${bub}${st.msg ? `<div class="vmsg2">${st.msg}</div>` : ''}</div>`;
      if (solveK !== null) h += `<div class="vbtns"><button class="btn soft sm" data-a="help">💡 עזרה</button>${M.steps[solveK].table ? '<button class="btn soft sm" data-a="table">🔢 {חפשי|חפש} בלוח הכפל</button>' : ''}<button class="btn ghost sm" data-a="stopsolve">👀 רק להסתכל</button></div>`;
      else h += `<div class="vbtns main">${st.shown >= 0 ? '<button class="btn ghost" data-a="prev" aria-label="שלב קודם">◀</button>' : ''}${done ? '<button class="btn soft" data-a="reset">↺ עוד פעם</button>' : '<button class="btn primary big" data-a="next">הבא ▶</button>'}${done ? '' : '<button class="btn soft" data-a="solve">✏️ עכשיו אני</button>'}</div>${done ? '' : '<button class="btn link sm" data-a="full">👀 לראות את כל הפתרון</button>'}`;
    }
    slot.innerHTML = h;
    const ins = [...slot.querySelectorAll('.dvi')];
    ins.forEach((inp) => {
      inp.oninput = () => {
        inp.value = inp.value.replace(/\D/g, ''); st.vals[inp.dataset.i] = inp.value;
        const need = M.steps[solveK].inputs, anyOrder = M.steps[solveK].anyOrder;
        if (!anyOrder && inp.value.length >= need[+inp.dataset.i].length) { const nx = ins.find((o) => !(st.vals[o.dataset.i] || '').length); if (nx) nx.focus({ preventScroll: true }); }
        const full = anyOrder ? need.every((_, i) => (st.vals[i] || '').length) && need.reduce((t, _, i) => t + (st.vals[i] || '').length, 0) >= need.join('').length : need.every((y, i) => (st.vals[i] || '').length >= y.length);
        if (full) setTimeout(() => act('check'), 150);
      };
    });
    if (solveK !== null && ins.length && st.focus) { (ins.find((o) => !o.value) || ins[0]).focus({ preventScroll: true }); st.focus = false; }
    slot.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a)));
  };
  const act = (a) => {
    if (a === 'table') { const x = M.steps[st.shown + 1]; document.dispatchEvent(new CustomEvent('open-table', { detail: { r: x && x.table } })); return; }
    st.msg = ''; st.msgCls = ''; st.errs = null;
    if (a === 'next' || a === 'help') { st.shown = Math.min(N - 1, st.shown + 1); st.vals = {}; st.tries = 0; st.focus = true; if (a === 'help') { st.msg = 'ככה עושים את השלב הזה 👆 עכשיו {נסי|נסה} את הבא!'; st.msgCls = 'info'; if (st.shown >= N - 1) st.solving = false; } }
    if (a === 'full') { st.shown = N - 1; st.solving = false; }
    if (a === 'reset') { st.shown = -1; st.vals = {}; }
    if (a === 'prev') st.shown = Math.max(-1, st.shown - 1);
    if (a === 'solve') { st.solving = true; st.focus = true; st.tries = 0; }
    if (a === 'stopsolve') st.solving = false;
    if (a === 'check') {
      const k = st.shown + 1, step = M.steps[k];
      const norm = (i) => (st.vals[i] ?? '').replace(/^0+(?=\d)/, '');
      let wrong = step.inputs.map((x, i) => (norm(i) === x ? null : i)).filter((x) => x !== null);
      if (step.anyOrder && wrong.length && step.inputs.map((_, i) => norm(i)).sort().join(',') === [...step.inputs].sort().join(',')) wrong = [];
      if (!wrong.length) {
        st.shown = k; st.vals = {}; st.tries = 0; st.focus = true;
        st.msg = st.shown >= N - 1 ? 'פתרת לבד את כל התרגיל! 🏅' : pick(['נכון! ⭐', 'יפה! ✨', 'בדיוק! 💜', 'מעולה! {E}']); st.msgCls = 'good';
        if (st.shown >= N - 1) { st.solving = false; setTimeout(() => slot.dispatchEvent(new CustomEvent('vert-solved', { bubbles: true, detail: { answer: M.answer } })), 0); }
      } else {
        st.tries++; st.errs = new Set(wrong.map(String)); wrong.forEach((i) => { st.vals[i] = ''; });
        st.msg = st.tries >= 2 ? `רמז: ${step.say}` : 'כמעט! {נסי|נסה} שוב 💕'; st.msgCls = 'soft';
      }
    }
    draw();
  };
  draw();
}
