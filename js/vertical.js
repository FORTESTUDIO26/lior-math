// מנוע "מחברת" — תרגילים במאונך, צעד אחר צעד, ספרה בכל משבצת
// המודל טהור (נבדק ב-Node); הרכבת הממשק נמצאת בסוף הקובץ ופועלת רק בדפדפן.

const PLACE_AB = ['א', 'ע', 'מ', 'א״ל', 'ע״א', 'מ״א', 'מ״ל'];
const PLACES = ['האחדות', 'העשרות', 'המאות', 'האלפים', 'עשרות האלפים', 'מאות האלפים', 'המיליונים'];
const digitsR = (n) => String(n).split('').reverse().map(Number); // ספרות מימין לשמאל
import { quad, barChart, pie, fbar, numberLine, twoLines, sideName } from './visuals.js';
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
    ask: 'אחדות מתחת לאחדות. {מתחילות|מתחילים} מימין.',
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
  sh.put(R.p2, col(0), 0, z, { cls: 'zero', input: false });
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
  sh.step({ title: 'מסדרים את התרגיל', eq: `${fmtN(a)} + ${fmtN(b)}`, focus: [[1, col(0)], [2, col(0)]], cols: [col(0)], phase: -1,
    say: 'אחדות מתחת לאחדות. {מתחילות|מתחילים} <b>מימין</b>, מעמודת האחדות.', q: '', text: 'אחדות מתחת לאחדות, ומתחילים מימין.', ask: 'מתחילים מימין, מעמודת האחדות.' });
  const L = Math.max(A.length, B.length); let carry = 0;
  for (let p = 0; p < L; p++) {
    const parts = [A[p], B[p]].filter((v) => v !== undefined), sum = parts.reduce((x, y) => x + y, 0) + carry, last = p === L - 1;
    const carry0 = carry;
    const focus = [[1, col(p)], [2, col(p)]].filter(([r]) => (r === 1 ? A[p] : B[p]) !== undefined); if (carry) focus.push([0, col(p)]);
    const s = sh.step({ title: `חיבור — עמודת ${placeName(p)}`, eq: `${parts.join(' + ')}${carry ? ` + ${carry}` : ''} = ${sum}`, focus, cols: [col(p)], ask: `עמודת ${placeName(p)}: כמה זה ${parts.join(' + ')}${carry ? ` ועוד ${carry} שהעברנו` : ''}?${last ? '' : ' {כתבי|כתוב} את האחדות, ואת ההעברה קטן מעל העמודה הבאה.'}`, text: '' });
    let txt = `עמודת ${placeName(p)}: ${parts.join(' + ')}${carry ? ` + ${carry} (שהעברנו)` : ''} = ${sum}.`;
    if (!last) { sh.put(3, col(p), sum % 10, s); const nc = Math.floor(sum / 10); if (nc) { sh.put(0, col(p + 1), nc, s, { cls: 'carry' }); txt += ` {כותבות|כותבים} ${sum % 10} {ומעבירות|ומעבירים} ${nc} לעמודת ${placeName(p + 1)}.`; } else txt += ` {כותבות|כותבים} ${sum}.`; carry = nc; }
    else { digitsR(sum).forEach((v, k) => sh.put(3, col(p + k), v, s)); txt += ` {כותבות|כותבים} ${sum}. התוצאה: ${fmtN(res)}.`; }
    sh.steps[s].text = txt;
    sh.steps[s].q = `${parts.join(' + ')}${carry0 ? ` + ${carry0}` : ''} = ?`;
    sh.steps[s].say = last ? `{כותבות|כותבים} ${sum}. התשובה: ${fmtN(res)} 🎉` : sum >= 10 ? `${sum} = 10 + ${sum % 10}. {כותבות|כותבים} ${sum % 10} למטה, ואת ה-1 — קטן מעל העמודה הבאה.` : `${sum} קטן מ-10 — {כותבות|כותבים} ${sum} למטה.`;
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
  sh.step({ title: 'מסדרים את התרגיל', eq: `${fmtN(a)} − ${fmtN(b)}`, focus: [[1, col(0)], [2, col(0)]], cols: [col(0)], phase: -1,
    say: 'אחדות מתחת לאחדות. {מתחילות|מתחילים} <b>מימין</b>, ובכל עמודה {בודקות|בודקים}: הספרה למעלה קטנה מדי?', q: '', text: 'אחדות מתחת לאחדות, ומתחילים מימין.', ask: 'מתחילים מימין, מעמודת האחדות.' });
  const cur = A.slice();
  const mark = (p, s) => { const cl = sh.cell(1, col(p)); if (cl.strike === null) cl.strike = s; sh.put(0, col(p), cur[p], s, { cls: 'carry' }); };
  let borrowed = false;
  for (let p = 0; p < A.length; p++) {
    const bot = B[p];
    if (bot !== undefined && cur[p] < bot) {
      let j = p + 1; while (cur[j] === 0) j++;
      const oldJ = cur[j], oldP = cur[p];
      if (j === p + 1) {
        // פריטה בשני צעדים קטנים — משבצת אחת בכל צעד
        const sa = sh.step({ title: 'פריטה — לוקחים 1 מהשכן', eq: `${oldJ} − 1 = ${oldJ - 1}`, focus: [[1, col(p)], [2, col(p)], [1, col(j)]], cols: [col(j)], ask: '', text: '' });
        cur[j]--; mark(j, sa);
        Object.assign(sh.steps[sa], { phase: [0, 1], q: E(`${oldJ} − 1 = ?`), qh: `${oldP} קטן מ-${bot}, אז {לוקחות|לוקחים} 1 מהשכן משמאל. {כתבי|כתוב} מעל ה-${oldJ} כמה נשאר בו.`,
          ask: `${oldP} קטן מ-${bot} — {לוקחות|לוקחים} 1 מה-${oldJ}. כמה נשאר בו?`,
          say: `${oldP} קטן מ-${bot}, אז {לוקחות|לוקחים} 1 מהשכן: ${E(`${oldJ} − 1 = ${cur[j]}`)}.`,
          text: `אי אפשר לחסר ${bot} מ-${oldP}, לכן {פורטות|פורטים}: {לוקחות|לוקחים} 1 מעמודת ${placeName(j)} — ${oldJ} הופך ל-${cur[j]} ({מוחקות|מוחקים} {וכותבות|וכותבים} למעלה).` });
        const sb = sh.step({ title: 'פריטה — העמודה מקבלת 10', eq: `10 + ${oldP} = ${oldP + 10}`, focus: [[1, col(p)], [2, col(p)]], cols: [col(p)], ask: '', text: '' });
        cur[p] += 10; mark(p, sb);
        Object.assign(sh.steps[sb], { phase: 1, q: E(`10 + ${oldP} = ?`), qh: `ה-1 שלקחנו שווה 10 בעמודה הזאת. {כתבי|כתוב} מעל ה-${oldP} כמה יש עכשיו.`,
          ask: `העמודה קיבלה 10. כמה זה 10 + ${oldP}?`,
          say: `ה-1 שלקחנו הוא 10 בעמודה הזאת: ${E(`10 + ${oldP} = ${cur[p]}`)}.`,
          text: `בעמודת ${placeName(p)} יש עכשיו ${E(`10 + ${oldP} = ${cur[p]}`)}.` });
      } else {
        // פריטה דרך אפסים — שלושה צעדים קטנים
        const s1 = sh.step({ title: 'פריטה — הולכים שמאלה', eq: `${oldP} < ${bot}`, focus: [[1, col(p)], [2, col(p)], [1, col(j)]], cols: [col(p), col(j)], ask: '', text: '' });
        cur[j]--; mark(j, s1);
        Object.assign(sh.steps[s1], { phase: [0, 1], ask: `השכן הוא 0 — {לכי|לך} שמאלה עד ${oldJ} {וקחי|וקח} ממנו 1.`, q: E(`${oldJ} − 1 = ?`), qh: `${oldP} קטן מ-${bot}, והשכן הוא 0 — {לכי|לך} שמאלה עד ${oldJ} {וקחי|וקח} ממנו 1. {כתבי|כתוב} מעליו כמה נשאר.`,
          say: `${oldP} קטן מ-${bot} — אי אפשר! השכנים משמאל הם 0, ואין מהם מה לקחת. {הולכות|הולכים} שמאלה עד ${oldJ}: ${oldJ} ← ${cur[j]}.`,
          text: `אי אפשר לחסר ${bot} מ-${oldP}, והעמודות שמשמאל הן 0 — {הולכות|הולכים} שמאלה עד ${oldJ} ו{לוקחות|לוקחים} ממנו 1: ${oldJ} הופך ל-${cur[j]}.` });
        const s2 = sh.step({ title: 'פריטה — האפסים', eq: '0 → 9', focus: [...Array(j - p - 1)].map((_, k) => [1, col(p + 1 + k)]), cols: [...Array(j - p - 1)].map((_, k) => col(p + 1 + k)), ask: '', text: '' });
        for (let m = p + 1; m < j; m++) { cur[m] = 9; mark(m, s2); }
        Object.assign(sh.steps[s2], { phase: 1, ask: 'כל 0 בדרך הופך ל-9. {כתבי|כתוב} 9 מעל כל 0.', q: 'כל 0 בדרך הופך ל-9', qh: '{כתבי|כתוב} 9 מעל כל 0 (הוא מקבל 10 ומעביר 1 הלאה).',
          say: `כל 0 בדרך מקבל 10 ומעביר 1 הלאה — אז הוא הופך ל-<b>9</b>.`, text: 'כל 0 בדרך הופך ל-9.' });
        const s3 = sh.step({ title: 'פריטה — העמודה שלנו', eq: `10 + ${oldP}`, focus: [[1, col(p)]], cols: [col(p)], ask: '', text: '' });
        cur[p] += 10; mark(p, s3);
        Object.assign(sh.steps[s3], { phase: 1, ask: `כמה יש עכשיו בעמודה? 10 + ${oldP}.`, q: E(`10 + ${oldP} = ?`), qh: `העמודה שלנו קיבלה 10. כמה יש בה עכשיו?`, say: `ועכשיו בעמודת ${placeName(p)} יש ${E(`10 + ${oldP} = ${cur[p]}`)}.`, text: `בעמודת ${placeName(p)} יש עכשיו ${cur[p]}.` });
      }
      borrowed = true;
    }
    const top = cur[p], r = top - (bot || 0);
    const leadingZero = p >= resLen;
    const s = sh.step({ title: `חיסור — עמודת ${placeName(p)}`, eq: `${top} ${MI} ${bot || 0} = ${r}`, focus: bot === undefined ? [[1, col(p)]] : [[1, col(p)], [2, col(p)]], cols: [col(p)], ask: bot === undefined ? `עמודת ${placeName(p)}: אין מה לחסר. מה {כותבות|כותבים}?` : `עמודת ${placeName(p)}: כמה זה ${top} ${MI} ${bot}?`, text: '' });
    if (leadingZero) sh.steps[s].text = `עמודת ${placeName(p)}: ${top} ${MI} ${bot || 0} = 0 — זו הספרה הראשונה משמאל, ולא כותבים 0 בהתחלה של מספר.`;
    else { sh.put(3, col(p), r, s); sh.steps[s].text = bot === undefined ? `עמודת ${placeName(p)}: אין מה לחסר — {מורידות|מורידים} את ${top}.` : `עמודת ${placeName(p)}: ${top} ${MI} ${bot} = ${r}.`; }
    sh.steps[s].q = bot === undefined ? `${top} — אין מה לחסר. מה {כותבות|כותבים}?` : `${top} ${MI} ${bot} = ?`;
    sh.steps[s].say = leadingZero ? 'יוצא 0 בהתחלה — לא {כותבות|כותבים} אותו.' : bot === undefined ? `אין מה לחסר — {מורידות|מורידים} את ${top}.` : borrowed ? `{כותבות|כותבים} ${r} למטה.` : `${top} ${top === bot ? 'שווה ל' : 'גדול מ'}-${bot}, אז אפשר לחסר. {כותבות|כותבים} ${r} למטה.`;
    sh.steps[s].phase = borrowed ? 2 : [0, 2]; borrowed = false;
    if (p === A.length - 1) { sh.steps[s].text += ` התוצאה: ${fmtN(res)}.`; sh.steps[s].say += ` התשובה: ${fmtN(res)} 🎉${a >= 1000 ? `<br><small>✔ בדיקה בחיבור: ${E(`${fmtN(res)} + ${fmtN(b)} = ${fmtN(a)}`)}</small>` : ''}`; }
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
  if (['rect', 'quad', 'chart', 'order', 'fid', 'nl', 'est', 'lines'].includes(op)) { const D = ({ rect: buildRect, chart: buildChart, order: buildOrder, quad: buildQuad, fid: buildFid, nl: buildNL, est: buildEst, lines: buildLines })[op](spec); return { sheet: { steps: D.steps.map((x) => ({ ...x, inputs: (x.inputs || []).map((v) => ({ v })) })) }, answer: D.answer }; }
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
export const vertSlot = (spec, mode = 'full') => `<div class="vert-slot" data-mode="${mode}" data-vert='${JSON.stringify(spec).replace(/'/g, '&#39;')}'></div>`;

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
    const oldVals = cl && sh.rowCls[r] && sh.rowCls[r].includes('borrow') ? cl.main.filter((v) => v.s >= 0 && v.s <= shown).map((v) => v.v) : [];
    const prevV = inputs.has(key) ? oldVals[oldVals.length - 1] : oldVals.length > 1 ? oldVals[oldVals.length - 2] : null;
    if (prevV != null && !st.scratch) { cls.push('hasold'); if (!inputs.has(key)) inner = `<s class="oldv">${prevV}</s>` + inner; }
    if (inputs.has(key)) {
      const id = inputs.get(key); cls.push('inputcell');
      if (st.errs && st.errs.has(String(id))) cls.push('err');
      inner = `<input class="nci" inputmode="numeric" maxlength="2" data-i="${id}" value="${st.vals?.[id] ?? ''}" aria-label="ספרה בעמודת ${placeName(sh.place(c) ?? 0)}">${prevV != null && !st.scratch ? `<s class="oldv">${prevV}</s>` : ''}`;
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
  if (spec.op === 'rect') return mountRect(slot, spec, mode);
  if (spec.op === 'quad') return mountQuad(slot, spec, mode);
  if (spec.op === 'chart') return mountChart(slot, spec, mode);
  if (spec.op === 'order') return mountOrder(slot, spec, mode);
  if (spec.op === 'fid') return mountFid(slot, spec, mode);
  if (spec.op === 'nl') return mountNL(slot, spec, mode);
  if (spec.op === 'est') return mountEst(slot, spec, mode);
  if (spec.op === 'lines') return mountLines(slot, spec, mode);
  const { sheet: sh, answer: ANS } = buildVert(spec);
  const N = sh.steps.length;
  const st = { shown: mode === 'full' ? N - 1 : -1, solving: mode === 'solve', vals: {}, errs: null, msg: '', tries: 0, scratch: mode === 'scratch' };
  const say = (x) => x.say || x.text, ask = (x) => x.q || x.ask;
  const draw = () => {
    // בפתרון עצמאי: שלב שאין בו מה לכתוב עובר לבד
    if (st.solving && !st.scratch) {
      while (st.shown < N - 1 && !sh.steps[st.shown + 1].inputs.length) st.shown++;
      if (st.shown >= N - 1) { st.solving = false; st.msg = 'פתרת לבד את כל התרגיל! 🏅'; st.msgCls = 'good'; setTimeout(() => slot.dispatchEvent(new CustomEvent('vert-solved', { bubbles: true, detail: { answer: ANS, clean: !st.errN } })), 0); }
    }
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
        h += `<div class="vbtns">${x.inputs.length ? '' : '<button class="btn primary" data-a="check">ממשיכים ▶</button>'}<button class="btn soft sm" data-a="help">💡 עזרה</button>${x.table ? `<button class="btn soft sm" data-a="table">🔢 {חפשי|חפש} בלוח הכפל</button>` : ''}<button class="btn ghost sm" data-a="stopsolve">👀 רק להסתכל</button></div>`;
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
        if (need.every((y, i) => (st.vals[i] || '').length >= y.v.length)) act('check');
      };
    });
    if (solveK !== null && ins.length && st.focus) { (ins.find((o) => !(o.value || '').length) || ins[0]).focus({ preventScroll: true }); st.focus = false; }
    slot.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a)));
  };
  const act = (a) => {
    if (a === 'table') { const x = sh.steps[st.shown + 1]; document.dispatchEvent(new CustomEvent('open-table', { detail: { r: x && x.table } })); return; }
    st.msg = ''; st.msgCls = ''; st.errs = null;
    if (a === 'help') st.errN = (st.errN || 0) + 1;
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
        if (st.shown >= N - 1) { st.solving = false; setTimeout(() => slot.dispatchEvent(new CustomEvent('vert-solved', { bubbles: true, detail: { answer: ANS, clean: !st.errN } })), 0); }
        hooks.onGood?.(slot);
      } else {
        st.tries++; st.errN = (st.errN || 0) + 1;
        st.errs = new Set(wrong.map(String)); st.focus = true;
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
    const tr = z > 0 && d > 1;
    if (tr) { steps.push({ title: 'כופלים', eq: `${s === 'b' ? `${m} × ${d}` : `${d} × ${m}`} = ${d * m} → ${ex(p)} = ${prods[i]}`, inputs: [String(d * m), String(prods[i])], phase: 1, part: i, trick: { d, dm: d * m, z },
      say: `${E(`${s === 'b' ? `${m} × ${d}` : `${d} × ${m}`} = ${d * m}`)}, {ומוסיפות|ומוסיפים} ${'0'.repeat(z)} בסוף: ${E(`${ex(p)} = ${fmtN(prods[i])}`)}.`, q: `${ex(p)} = ?`, qh: `קודם ${E(s === 'b' ? `${m} × ${d}` : `${d} × ${m}`)}, ואז {מוסיפות|מוסיפים} ${'0'.repeat(z)} בסוף.`, table: d <= 10 && m <= 10 ? m : 0 }); return; }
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
    D.parts.forEach((p, i) => { const t = D.steps[i + 1].trick; if (reach < i + 1) return;
      if (!t) { h += `<div class="dline dtrick c${i}t ${solveK === i + 1 ? 'cur' : ''}" dir="ltr"><span class="dpar c${i}">${D.ex(p)} = ${val(i + 1, 0, fmtN(D.prods[i]), k0)}</span></div>`; return; }
      h += `<div class="dline dtrick c${i}t ${solveK === i + 1 ? 'cur' : ''}" dir="ltr"><span class="dpar c${i}">${spec.s === 'b' ? `${D.m} × ${t.d}` : `${t.d} × ${D.m}`} = ${val(i + 1, 0, t.dm, k0)}</span><span class="darr">→</span><span class="dpar c${i}">${D.ex(p)} = ${val(i + 1, 1, fmtN(D.prods[i]), k0)}</span></div>`; });
    if (reach >= 1) h += `<div class="dline" dir="ltr"><span>=</span> ${D.parts.map((p, i) => (reach >= i + 1 ? `<span class="c${i}t dslot">${solveK === i + 1 ? '<span class="dq">?</span>' : val(i + 1, 0, fmtN(D.prods[i]), k0)}</span>` : '<span class="dq">?</span>')).join(' + ')}</div>`;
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
        if (full) act('check');
      };
    });
    if (solveK !== null && ins.length && st.focus) { (ins.find((o) => !o.value) || ins[0]).focus({ preventScroll: true }); st.focus = false; }
    slot.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a)));
  };
  const act = (a) => {
    if (a === 'table') { const x = D.steps[st.shown + 1]; document.dispatchEvent(new CustomEvent('open-table', { detail: { r: x && x.table } })); return; }
    st.msg = ''; st.msgCls = ''; st.errs = null;
    if (a === 'help') st.errN = (st.errN || 0) + 1;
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
        if (st.shown >= N - 1) { st.solving = false; setTimeout(() => slot.dispatchEvent(new CustomEvent('vert-solved', { bubbles: true, detail: { answer: D.res, clean: !st.errN } })), 0); }
      } else {
        st.tries++; st.errN = (st.errN || 0) + 1; st.errs = new Set(wrong.map(String)); wrong.forEach((i) => { st.vals[i] = ''; }); st.focus = true;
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
  if (arguments[0].word) {
    const X1 = one ? '1' : MXN(w1, n1, d1), Y1 = MXN(w2, n2, d2), v1 = (w1 * d1 + n1) * d2, v2 = (w2 * d2 + n2) * d1;
    const right = E(`${X1} ${sym} ${Y1}`), opts = [right];
    if (o === '+') { if (v1 >= v2) opts.push(E(`${X1} − ${Y1}`)); else opts.push(E(`${Y1} − ${X1}`)); }
    else opts.push(E(`${X1} + ${Y1}`));
    if (opts.length < 3 && o === '-') opts.push(E(`${Y1} + ${X1}`));
    const O = arguments[0].flip ? opts.slice().reverse() : opts;
    steps.push({ title: 'מה התרגיל?', phase: -1, inputs: [], choice: { opts: O, c: O.indexOf(right) }, line: `התרגיל: ${right}`, q: 'איזה תרגיל מתאים לסיפור?', qh: '"נשאר", "בכמה יותר" → חיסור. "יחד", "בסך הכול" → חיבור.', say: `${o === '+' ? '"יחד" / "בסך הכול" — {מחברות|מחברים}' : '"נשאר" / "בכמה יותר" — {מחסרות|מחסרים}'}: ${right}.` });
  }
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
// ציור שברים: פס אחד שמספר את הסיפור
const C1 = '#C7A6F7', C2 = '#FF9EC7';
function segBar(n, segs, W = 260) {
  const H = 34, pw = W / n; let s = `<svg class="fbar" viewBox="-2 -2 ${W + 4} ${H + 4}" width="${W}" height="${H}" aria-hidden="true">`;
  let i = 0;
  for (const g of segs) for (let k = 0; k < g.n; k++, i++) {
    const x = (i * pw).toFixed(2);
    s += `<rect x="${x}" y="0" width="${pw.toFixed(2)}" height="${H}" fill="${g.fill}" stroke="#000" stroke-width="1.5"/>`;
    if (g.cross) s += `<line x1="${(i * pw + 4).toFixed(2)}" y1="5" x2="${((i + 1) * pw - 4).toFixed(2)}" y2="${H - 5}" stroke="#000" stroke-width="2.5"/><line x1="${((i + 1) * pw - 4).toFixed(2)}" y1="5" x2="${(i * pw + 4).toFixed(2)}" y2="${H - 5}" stroke="#000" stroke-width="2.5"/>`;
  }
  for (; i < n; i++) s += `<rect x="${(i * pw).toFixed(2)}" y="0" width="${pw.toFixed(2)}" height="${H}" fill="#fff" stroke="#000" stroke-width="1.5"/>`;
  return s + '</svg>';
}
const barRow = (svg, lab) => `<div class="fpic"><span class="flabel">${lab}</span>${svg}</div>`;
function fracPics(D, shown, solveK) {
  const { sp } = D; if (!sp || (!D.one && (sp.x[0] || sp.y[0]))) return '';
  const [, n1, d1] = sp.x, [, n2, d2] = sp.y, L = D.L, plus = sp.o === '+';
  const reach = Math.max(shown, solveK ?? -1), lastP0 = D.steps.reduce((m, s, i) => (s.phase === 0 ? i : m), -1);
  const ready = lastP0 < 0 || shown >= lastP0;
  let h = '<div class="fpics">';
  if (D.one) {
    h += barRow(segBar(L, plus ? [] : [{ n: L - n2, fill: C1 }, { n: n2, fill: C2, cross: true }]), `${E(`1 = ${FR(L, L)}`)}`);
    h += `<p class="fcap">{מוחקות|מוחקים} ${n2} חלקים — {סופרות|סופרים} מה שנשאר</p>`;
    return h + '</div>';
  }
  if (d1 !== d2 || !ready) {
    h += barRow(segBar(d1, [{ n: n1, fill: C1 }]), E(FR(n1, d1)));
    h += barRow(segBar(d2, [{ n: n2, fill: plus ? C2 : C1 }]), E(FR(n2, d2)));
    if (!ready) return h + '<p class="fcap">החלקים בגדלים שונים — צריך לחתוך אותם לחלקים שווים</p></div>';
    h += '<p class="fcap">⬇️ חותכים לחלקים קטנים ושווים</p>';
  }
  const A = D.A0, B = D.B0;
  if (plus) {
    if (A + B <= L) h += barRow(segBar(L, [{ n: A, fill: C1 }, { n: B, fill: C2 }]), E(`${FR(A, L)} + ${FR(B, L)}`));
    else { h += barRow(segBar(L, [{ n: A, fill: C1 }, { n: L - A, fill: C2 }]), E(`${FR(A, L)} + ${FR(B, L)}`)); h += barRow(segBar(L, [{ n: A + B - L, fill: C2 }]), ''); }
    h += `<p class="fcap"><span class="dot" style="background:${C1}"></span> ${A} חלקים ועוד <span class="dot" style="background:${C2}"></span> ${B} חלקים</p>`;
  } else {
    h += barRow(segBar(L, [{ n: A - B, fill: C1 }, { n: B, fill: C2, cross: true }]), E(`${FR(A, L)} − ${FR(B, L)}`));
    h += `<p class="fcap">היו ${A} חלקים, {מוחקות|מוחקים} ${B} — {סופרות|סופרים} מה שנשאר</p>`;
  }
  return h + '</div>';
}
function mountFrac(slot, spec, mode) {
  const D = buildFrac(spec); D.sp = spec;
  const ltrM = (h) => `<span class="m fbig" dir="ltr">${h}</span>`;
  mountStepper(slot, mode, {
    steps: D.steps, answer: { w: D.rw, n: D.rn, d: D.d },
    strip: ['🧩 מכנה משותף', '🔢 שלמים', '🍕 שברים'],
    board: (shown, solveK, val) => {
      const reach = Math.max(shown, solveK ?? -1);
      const lastP0 = D.steps.reduce((m, s, i) => (s.phase === 0 ? i : m), -1);
      const showL = lastP0 < 0 || shown >= lastP0;
      let h = `<div class="dboard fboard"><div class="dhead">${ltrM(D.head)}</div>`;
      h += fracPics(D, shown, solveK);
      D.steps.forEach((s, k) => {
        if (k > reach) return;
        const v = (i, value) => (solveK === k ? val(i, String(value).length) : `<b class="dv">${value}</b>`);
        if (s.choice) { if (k !== solveK) h += `<div class="dline gline" dir="rtl">${s.line}</div>`; return; }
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
      if (solveK !== null) { const x = M.steps[solveK]; bub = `<div class="vq"><span>${x.q}</span></div><small>${x.qh || '{כתבי|כתוב} במשבצות המסומנות'}</small>${x.choice ? `<div class="vchoices">${x.choice.opts.map((o, i) => `<button class="btn soft vch ${st.bad === i ? 'bad' : ''}"${/[\u0590-\u05FF]/.test(o) ? '' : ' dir="ltr"'} data-pick="${i}">${o}</button>`).join('')}</div>` : ''}`; }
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
        if (full) act('check');
      };
    });
    if (solveK !== null && ins.length && st.focus) { (ins.find((o) => !o.value) || ins[0]).focus({ preventScroll: true }); st.focus = false; }
    slot.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => act(b.dataset.a)));
    slot.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => act('check', +b.dataset.pick)));
  };
  const act = (a, pickI) => {
    if (a === 'table') { const x = M.steps[st.shown + 1]; document.dispatchEvent(new CustomEvent('open-table', { detail: { r: x && x.table } })); return; }
    st.msg = ''; st.msgCls = ''; st.errs = null; st.bad = null;
    if (a === 'help') st.errN = (st.errN || 0) + 1;
    if (a === 'next' || a === 'help') { st.shown = Math.min(N - 1, st.shown + 1); st.vals = {}; st.tries = 0; st.focus = true; if (a === 'help') { st.msg = 'ככה עושים את השלב הזה 👆 עכשיו {נסי|נסה} את הבא!'; st.msgCls = 'info'; if (st.shown >= N - 1) st.solving = false; } }
    if (a === 'full') { st.shown = N - 1; st.solving = false; }
    if (a === 'reset') { st.shown = -1; st.vals = {}; }
    if (a === 'prev') st.shown = Math.max(-1, st.shown - 1);
    if (a === 'solve') { st.solving = true; st.focus = true; st.tries = 0; }
    if (a === 'stopsolve') st.solving = false;
    if (a === 'check') {
      const k = st.shown + 1, step = M.steps[k];
      const norm = (i) => (st.vals[i] ?? '').replace(/^0+(?=\d)/, '');
      let wrong = step.choice ? (pickI === step.choice.c ? [] : [pickI]) : step.inputs.map((x, i) => (norm(i) === x ? null : i)).filter((x) => x !== null);
      if (step.anyOrder && wrong.length && step.inputs.map((_, i) => norm(i)).sort().join(',') === [...step.inputs].sort().join(',')) wrong = [];
      if (!wrong.length) {
        st.shown = k; st.vals = {}; st.tries = 0; st.focus = true;
        st.msg = st.shown >= N - 1 ? 'פתרת לבד את כל התרגיל! 🏅' : pick(['נכון! ⭐', 'יפה! ✨', 'בדיוק! 💜', 'מעולה! {E}']); st.msgCls = 'good';
        if (st.shown >= N - 1) { st.solving = false; setTimeout(() => slot.dispatchEvent(new CustomEvent('vert-solved', { bubbles: true, detail: { answer: M.answer, clean: !st.errN } })), 0); }
      } else {
        st.tries++; st.errN = (st.errN || 0) + 1; if (step.choice) st.bad = pickI; else { st.errs = new Set(wrong.map(String)); wrong.forEach((i) => { st.vals[i] = ''; }); st.focus = true; }
        st.msg = st.tries >= 2 ? `רמז: ${step.say}` : 'כמעט! {נסי|נסה} שוב 💕'; st.msgCls = 'soft';
      }
    }
    draw();
  };
  draw();
}

// ---------------- גיאומטריה: שלב אחר שלב ----------------
const UNITS = { cm: ['ס״מ', 'סמ״ר'], m: ['מטר', 'מ״ר'] };
// spec: { op: 'rect', w, h, ask: 'perim'|'area'|'sqside'|'rectside'|'areaside'|'compare', u: 'cm'|'m', P, A, w2, h2 }
export function buildRect(spec) {
  const { w, h, ask } = spec, [uL, uA] = UNITS[spec.u || 'cm'], sq = w === h;
  const steps = [];
  const S = (o) => { o.inputs = (o.inputs || []).map(String); steps.push(o); return o; };
  let ans;
  const what = (isP) => S({ phase: 0, inputs: [], choice: { opts: ['היקף — המסגרת', 'שטח — מה שבפנים'], c: isP ? 0 : 1 }, hl: isP ? { frame: true } : { fill: 1 },
    line: isP ? '🖍️ שואלים על <b>היקף</b> — המסגרת' : '🎨 שואלים על <b>שטח</b> — מה שבפנים',
    q: 'מה שואלים — היקף או שטח?', qh: '"היקף" = המסגרת מסביב. "שטח" = כמה מקום יש בפנים.',
    say: isP ? 'שואלים על <b>היקף</b> — אורך המסגרת מסביב. 🖍️' : 'שואלים על <b>שטח</b> — כמה משבצות יש בפנים. 🎨' });
  const unit = (isP) => S({ phase: 2, inputs: [], choice: { opts: [uL, uA], c: isP ? 0 : 1 }, line: `📐 יחידה: <b>${isP ? uL : uA}</b>`,
    q: 'באיזו יחידה?', qh: 'היקף הוא אורך. שטח הוא משבצות ("מרובעים").',
    say: isP ? `היקף הוא אורך, אז היחידה היא <b>${uL}</b>.` : `שטח סופרים במשבצות ריבועיות, אז היחידה היא <b>${uA}</b>.` });
  if (ask === 'perim') {
    what(true);
    if (sq) {
      S({ phase: 1, inputs: [4], hl: { sides: [0, 1, 2, 3] }, tpl: (v) => `כמה צלעות שוות? ${v(0, 4)}`, q: 'כמה צלעות?', qh: 'לריבוע יש צלעות שוות. {ספרי|ספור} אותן.', say: `לריבוע יש <b>4</b> צלעות שוות, כל אחת ${w}.` });
      ans = 4 * w;
      S({ phase: 1, inputs: [ans], hl: { sides: [0, 1, 2, 3] }, tpl: (v) => `4 × ${w} = ${v(0, ans)}`, table: w <= 10 ? 4 : 0, q: 'כל המסגרת', qh: `${E(`4 × ${w}`)} — ארבע צלעות של ${w}.`, say: `המסגרת: ${E(`4 × ${w} = ${ans}`)}.` });
    } else {
      S({ phase: 1, inputs: [2 * w], hl: { sides: [0, 2] }, tpl: (v) => `${w} + ${w} = ${v(0, 2 * w)}`, q: 'למעלה ולמטה', qh: `הצלע העליונה והתחתונה — כל אחת ${w}.`, say: `למעלה ולמטה: ${E(`${w} + ${w} = ${2 * w}`)}.` });
      S({ phase: 1, inputs: [2 * h], hl: { sides: [0, 2, 1, 3] }, tpl: (v) => `${h} + ${h} = ${v(0, 2 * h)}`, q: 'שני הצדדים', qh: `הצד הימני והשמאלי — כל אחד ${h}.`, say: `שני הצדדים: ${E(`${h} + ${h} = ${2 * h}`)}.` });
      ans = 2 * (w + h);
      S({ phase: 1, inputs: [ans], hl: { sides: [0, 1, 2, 3] }, tpl: (v) => `${2 * w} + ${2 * h} = ${v(0, ans)}`, q: 'כל המסגרת', qh: `{חברי|חבר} את שני החלקים: ${E(`${2 * w} + ${2 * h}`)}.`, say: `כל המסגרת: ${E(`${2 * w} + ${2 * h} = ${ans}`)}.` });
    }
    unit(true);
  } else if (ask === 'area') {
    what(false);
    S({ phase: 1, inputs: [w], hl: { rows: 1 }, tpl: (v) => `בשורה אחת: ${v(0, w)} משבצות`, q: 'שורה אחת', qh: 'כמה משבצות יש בשורה הצבועה? (זה האורך)', say: `בשורה אחת יש <b>${w}</b> משבצות — כמו האורך.` });
    S({ phase: 1, inputs: [h], hl: { rows: h, nums: true }, tpl: (v) => `כמה שורות? ${v(0, h)}`, q: 'כמה שורות?', qh: 'כמה שורות כאלה יש? (זה הרוחב)', say: `יש <b>${h}</b> שורות — כמו הרוחב.` });
    ans = w * h;
    S({ phase: 1, inputs: [ans], hl: { rows: h, nums: true }, tpl: (v) => `${h} × ${w} = ${v(0, ans)}`, table: w <= 10 && h <= 10 ? h : 0, q: 'כמה משבצות בסך הכול?', qh: `${h} שורות, ובכל אחת ${w}: ${E(`${h} × ${w}`)}.`, say: `${h} שורות של ${w}: ${E(`${h} × ${w} = ${ans}`)}.` });
    unit(false);
  } else if (ask === 'sqside') {
    const P = 4 * w; ans = w;
    S({ phase: 0, inputs: [4], hl: { sides: [0, 1, 2, 3], hide: true }, tpl: (v) => `כמה צלעות שוות? ${v(0, 4)}`, q: 'כמה צלעות שוות?', qh: 'בריבוע כל הצלעות שוות.', say: `ההיקף ${P} מתחלק שווה בין <b>4</b> צלעות.` });
    S({ phase: 1, inputs: [ans], hl: { sides: [0, 1, 2, 3] }, tpl: (v) => `${P} ÷ 4 = ${v(0, ans)}`, table: 4, q: 'צלע אחת', qh: `${E(`${P} ÷ 4`)} — {חפשי|חפש} בשורה של 4 את ${P}.`, say: `צלע אחת: ${E(`${P} ÷ 4 = ${ans}`)} ${uL}.` });
  } else if (ask === 'rectside') {
    const P = 2 * (w + h), half = w + h; ans = h;
    S({ phase: 0, inputs: [half], hl: { sides: [0, 1], hide: true }, tpl: (v) => `${P} ÷ 2 = ${v(0, half)}`, q: 'חצי מהמסגרת', qh: `אורך אחד ורוחב אחד הם בדיוק חצי מההיקף: ${E(`${P} ÷ 2`)}.`, say: `אורך + רוחב = חצי מההיקף: ${E(`${P} ÷ 2 = ${half}`)}.` });
    S({ phase: 1, inputs: [ans], hl: { sides: [0, 1] }, tpl: (v) => `${half} − ${w} = ${v(0, ans)}`, q: 'הרוחב', qh: `האורך ${w}, אז הרוחב הוא מה שנשאר: ${E(`${half} − ${w}`)}.`, say: `הרוחב: ${E(`${half} − ${w} = ${ans}`)} ${uL}.` });
  } else if (ask === 'areaside') {
    const A = w * h; ans = h;
    S({ phase: 1, inputs: [ans], hl: { rows: 1, hide: true }, tpl: (v) => `${w} × ${v(0, ans)} = ${A}`, table: w <= 10 ? w : 0, q: 'כמה שורות?', qh: `שטח = אורך × רוחב. כמה פעמים ${w} נכנס ב-${A}? ${E(`${A} ÷ ${w}`)}.`, say: `${E(`${A} ÷ ${w} = ${ans}`)} — הרוחב ${ans} ${uL}.` });
  } else if (ask === 'compare') {
    const a = w * h, b = spec.w2 * spec.h2, big = Math.max(a, b), sm = Math.min(a, b); ans = big - sm;
    S({ phase: 1, inputs: [a], tpl: (v) => `מלבן א׳: ${E(`${w} × ${h} = ${v(0, a)}`)}`, table: w <= 10 && h <= 10 ? w : 0, q: 'שטח מלבן א׳', qh: E(`${w} × ${h}`), say: `שטח מלבן א׳: ${E(`${w} × ${h} = ${a}`)}.` });
    S({ phase: 1, inputs: [b], tpl: (v) => `מלבן ב׳: ${E(`${spec.w2} × ${spec.h2} = ${v(0, b)}`)}`, table: spec.w2 <= 10 && spec.h2 <= 10 ? spec.w2 : 0, q: 'שטח מלבן ב׳', qh: E(`${spec.w2} × ${spec.h2}`), say: `שטח מלבן ב׳: ${E(`${spec.w2} × ${spec.h2} = ${b}`)}.` });
    S({ phase: 2, inputs: [ans], tpl: (v) => `${big} − ${sm} = ${v(0, ans)}`, q: 'ההפרש', qh: `"בכמה גדול" = {חסרי|חסר}: ${E(`${big} − ${sm}`)}.`, say: `ההפרש: ${E(`${big} − ${sm} = ${ans}`)} ${uA}.` });
  }
  const last = steps[steps.length - 1];
  const fin = ask === 'perim' ? `${ans} ${uL}` : ask === 'area' ? `${ans} ${uA}` : null;
  if (fin) last.say += ` התשובה: <b>${fin}</b> 🎉`; else last.say += ' 🎉';
  steps.forEach((s) => { s.text = s.say; s.ask = s.q + (s.qh ? ' ' + s.qh : ''); });
  return { steps, answer: ans };
}
function rectSVG(spec, H) {
  const { w, h } = spec, hide = H.hide, unit = UNITS[spec.u || 'cm'][0];
  const c = Math.min(200 / w, 140 / h, 30), pw = w * c, ph = h * c, ox = 66, oy = 26;
  const Wd = pw + ox + 66, Ht = ph + oy + 36, sides = new Set(H.sides || []);
  let s = `<svg class="rectfig" viewBox="0 0 ${Wd.toFixed(0)} ${Ht.toFixed(0)}" width="${Math.min(Wd, 320).toFixed(0)}" aria-hidden="true">`;
  s += `<rect x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="${H.fill || H.rows ? '#fff' : 'var(--blue)'}"/>`;
  const rows = H.fill ? h : H.rows || 0;
  for (let j = 0; j < rows; j++) s += `<rect x="${ox}" y="${oy + j * c}" width="${pw}" height="${c}" fill="${j % 2 ? 'var(--lilacM)' : 'var(--pinkM)'}"/>`;
  for (let i = 1; i < w; i++) s += `<line x1="${ox + i * c}" y1="${oy}" x2="${ox + i * c}" y2="${oy + ph}" stroke="#7a7a9a" stroke-width="1"/>`;
  for (let j = 1; j < h; j++) s += `<line x1="${ox}" y1="${oy + j * c}" x2="${ox + pw}" y2="${oy + j * c}" stroke="#7a7a9a" stroke-width="1"/>`;
  if (H.nums && c >= 11) for (let j = 0; j < h; j++) s += `<text x="${ox + pw + 10}" y="${oy + j * c + c / 2 + 5}" font-size="${Math.min(14, c - 1)}" font-weight="700" fill="#000">${j + 1}</text>`;
  const P = [[ox, oy], [ox + pw, oy], [ox + pw, oy + ph], [ox, oy + ph]];
  for (let i = 0; i < 4; i++) { const A = P[i], B = P[(i + 1) % 4], on = sides.has(i) || H.frame; s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${on ? (i % 2 ? '#B46AE8' : '#FF4F9A') : '#000'}" stroke-width="${on ? 7 : 3}" stroke-linecap="round"/>`; }
  const lab = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="16" font-weight="800" fill="#000" direction="rtl">${t}</text>`;
  const tW = hide && spec.ask === 'sqside' ? '?' : `${w} ${unit}`, tH = hide ? '?' : `${h} ${unit}`;
  s += lab(ox + pw / 2, oy - 8, tW) + lab(ox + pw / 2, oy + ph + 24, tW) + lab(ox - 32, oy + ph / 2 + 6, tH);
  if (!H.nums) s += lab(ox + pw + 32, oy + ph / 2 + 6, tH);
  return s + '</svg>';
}
function mountRect(slot, spec, mode) {
  const D = buildRect(spec);
  mountStepper(slot, mode, {
    steps: D.steps, answer: D.answer,
    strip: spec.ask === 'perim' || spec.ask === 'area' ? ['🤔 היקף או שטח?', '✏️ מחשבים', '📐 יחידה'] : spec.ask === 'compare' ? ['🟦 שטח א׳ וב׳', '✏️ מחשבים', '➖ הפרש'] : ['🤔 מה יודעים?', '✏️ מחשבים'],
    board: (shown, solveK, val) => {
      const reach = Math.max(shown, solveK ?? -1);
      let H = {};
      D.steps.forEach((s, k) => { if (k <= reach && s.hl) H = { ...s.hl, hide: k === solveK ? s.hl.hide : false }; });
      if (spec.ask === 'sqside' || spec.ask === 'rectside' || spec.ask === 'areaside') if (reach < D.steps.length - 1) H.hide = true;
      let h = `<div class="dboard gboard">`;
      if (spec.ask !== 'compare') h += `<div class="gfig" dir="ltr">${rectSVG(spec, H)}</div>`;
      D.steps.forEach((s, k) => {
        if (k > reach) return;
        const v = (i, value) => (solveK === k ? val(i, String(value).length) : `<b class="dv">${value}</b>`);
        if (s.choice) { if (k !== solveK) h += `<div class="dline gline" dir="rtl">${s.line}</div>`; return; }
        const t = s.tpl(v), heb = /[א-ת]/.test(t.replace(/<[^>]*>/g, ''));
        h += `<div class="dline ${k === solveK ? 'cur' : ''}" dir="rtl">${heb ? t : `<span class="m" dir="ltr">${t}</span>`}</div>`;
      });
      return h + '</div>';
    },
  });
}

// --- בלשית צורות: זוויות → צלעות → שם ---
function shapeInfo(pts) {
  const v = (i) => [pts[(i + 1) % 4][0] - pts[i][0], pts[(i + 1) % 4][1] - pts[i][1]], len = (i) => Math.hypot(...v(i));
  const right = [0, 1, 2, 3].filter((k) => { const a = v(k), b = v((k + 3) % 4); return Math.abs(a[0] * b[0] + a[1] * b[1]) / (len(k) * len((k + 3) % 4)) < 0.01; });
  const L = [0, 1, 2, 3].map(len), eq = L.every((x) => Math.abs(x - L[0]) < 0.5);
  const name = right.length === 4 && eq ? 'ריבוע' : right.length === 4 ? 'מלבן' : eq ? 'מעוין' : 'מרובע אחר';
  const all = ['מרובע', ...(right.length === 4 ? ['מלבן'] : []), ...(right.length === 4 && eq ? ['ריבוע'] : []), ...(eq ? ['מעוין'] : [])];
  return { right, eq, name, all };
}
export const QNAMES = ['ריבוע', 'מלבן', 'מעוין', 'מרובע אחר'];
export function buildQuad(spec) {
  const I = shapeInfo(spec.pts), n = I.right.length, steps = [];
  steps.push({ phase: 0, inputs: [String(n)], tpl: (v) => `זוויות ישרות: ${v(0, n)}`, q: 'כמה זוויות ישרות?', qh: 'זווית ישרה מסומנת בריבוע קטן בפינה ⦜. {ספרי|ספור} אותן.',
    say: n === 4 ? 'יש <b>4</b> זוויות ישרות — ריבוע קטן בכל פינה.' : n === 0 ? 'אין אף זווית ישרה (<b>0</b>) — אין ריבועים קטנים בפינות.' : `יש רק <b>${n}</b> זוויות ישרות, לא 4.` });
  steps.push({ phase: 1, inputs: [], choice: { opts: ['כן', 'לא'], c: I.eq ? 0 : 1 }, line: `4 צלעות שוות? <b>${I.eq ? 'כן' : 'לא'}</b>`, q: 'האם כל 4 הצלעות שוות?', qh: 'צלעות שוות מסומנות באותו קו קטן. האם יש קו כזה על <b>כל</b> הצלעות?',
    say: I.eq ? '<b>כן</b> — על כל 4 הצלעות יש אותו סימון קטן.' : '<b>לא</b> — לא כל הצלעות באותו אורך.' });
  const why = { 'ריבוע': '4 זוויות ישרות + 4 צלעות שוות = <b>ריבוע</b>! ⭐ ריבוע הוא גם מלבן וגם מעוין.', 'מלבן': '4 זוויות ישרות, אבל לא כל הצלעות שוות = <b>מלבן</b>.', 'מעוין': '4 צלעות שוות, בלי זוויות ישרות = <b>מעוין</b>.', 'מרובע אחר': 'אין 4 זוויות ישרות ואין 4 צלעות שוות — זה <b>מרובע</b>, אבל לא ריבוע, לא מלבן ולא מעוין.' };
  steps.push({ phase: 2, inputs: [], choice: { opts: QNAMES, c: QNAMES.indexOf(I.name) }, line: `🏷️ <b>${I.name}</b>`, q: 'אז מה הצורה?', qh: '4 זוויות ישרות → מלבן. 4 צלעות שוות → מעוין. גם וגם → ריבוע.', say: why[I.name] + ' 🎉' });
  steps.forEach((s) => { s.text = s.say; s.ask = s.q + ' ' + s.qh; });
  return { steps, info: I };
}
function mountQuad(slot, spec, mode) {
  const D = buildQuad(spec);
  mountStepper(slot, mode, {
    steps: D.steps, answer: { choices: spec.all ? D.info.all : [D.info.name] },
    strip: ['⦜ זוויות', '📏 צלעות', '🏷️ שם'],
    board: (shown, solveK, val) => {
      const reach = Math.max(shown, solveK ?? -1);
      let h = `<div class="dboard gboard"><div class="gfig" dir="ltr">${quad({ pts: spec.pts, rightAngles: D.info.right, equal: D.info.eq ? [[0, 1, 2, 3]] : [], labels: false, size: 190, highlight: reach >= 1 && D.info.eq ? [0, 1, 2, 3] : [] })}</div>`;
      D.steps.forEach((s, k) => {
        if (k > reach) return;
        const v = (i, value) => (solveK === k ? val(i, String(value).length) : `<b class="dv">${value}</b>`);
        if (s.choice) { if (k !== solveK) h += `<div class="dline gline" dir="rtl">${s.line}</div>`; return; }
        h += `<div class="dline ${k === solveK ? 'cur' : ''}" dir="rtl">${s.tpl(v)}</div>`;
      });
      return h + '</div>';
    },
  });
}

// ---------------- דיאגרמות: שלב אחר שלב ----------------
// spec: { op: 'chart', c: {title, y, cats, values, step, max, miss?}, k, i, j, ref, d, total }
export function buildChart(spec) {
  const { c, k } = spec, V = c.values, C = c.cats, steps = [];
  const S = (o) => { o.inputs = (o.inputs || []).map(String); o.focus = o.focus || []; o.read = o.read || []; steps.push(o); return o; };
  const axis = () => S({ phase: 0, inputs: [c.step], tpl: (v) => `כל קו בציר שווה ${v(0, c.step)}`, axis: true, q: 'בכמה עולה כל קו בציר?', qh: `{הסתכלי|הסתכל} על המספרים בצד: 0, ${c.step}, ${2 * c.step}…`, say: `{מסתכלות|מסתכלים} קודם על הציר: כל קו שווה <b>${c.step}</b>.` });
  const read = (t) => S({ phase: 1, inputs: [V[t]], focus: [t], read: [t], tpl: (v) => `${C[t]}: ${v(0, V[t])}`, q: `כמה ב"${C[t]}"?`, qh: '{עקבי|עקוב} באצבע מראש העמודה ישר אל הציר.', say: `ראש העמודה של "${C[t]}" מגיע ל-<b>${V[t]}</b>.` });
  const E2 = (h) => E(h);
  let ans;
  const others = C.map((_, t) => t).filter((t) => t !== c.miss);
  if (k === 'max' || k === 'min') {
    const v = k === 'max' ? Math.max(...V) : Math.min(...V), idx = V.indexOf(v); ans = C[idx];
    S({ phase: 1, inputs: [], choice: { opts: C, c: idx }, focus: [idx], read: [idx], line: `${k === 'max' ? '⬆️ הכי גבוהה' : '⬇️ הכי נמוכה'}: <b>${C[idx]}</b>`, q: k === 'max' ? 'איזו עמודה הכי גבוהה?' : 'איזו עמודה הכי נמוכה?', qh: k === 'max' ? 'הנתון הגדול ביותר = העמודה הגבוהה ביותר.' : 'הנתון הקטן ביותר = העמודה הנמוכה ביותר.', say: `העמודה של "${C[idx]}" ${k === 'max' ? 'הכי גבוהה' : 'הכי נמוכה'} — היא מגיעה ל-${v}.` });
  } else if (k === 'val') { axis(); read(spec.i); ans = V[spec.i]; }
  else if (k === 'diff' || k === 'more' || k === 'two') {
    let [a, b] = [spec.i, spec.j]; if (k !== 'two' && V[a] < V[b]) [a, b] = [b, a];
    axis(); read(a); read(b);
    const plus = k === 'two'; ans = plus ? V[a] + V[b] : V[a] - V[b];
    S({ phase: 2, inputs: [ans], focus: [a, b], tpl: (v) => E2(`${V[a]} ${plus ? '+' : '−'} ${V[b]} = ${v(0, ans)}`), q: plus ? 'יחד' : 'ההפרש', qh: plus ? '"יחד" = {מחברות|מחברים}.' : '"הפרש" / "בכמה יותר" = {מחסרות|מחסרים}: הגדול פחות הקטן.', say: `${plus ? '"יחד" — {מחברות|מחברים}' : 'הפרש — {מחסרות|מחסרים}'}: ${E2(`${V[a]} ${plus ? '+' : '−'} ${V[b]} = ${ans}`)}.` });
  } else if (k === 'diff2') {
    const mx = Math.max(...V), mn = Math.min(...V), a = V.indexOf(mx), b = V.indexOf(mn); ans = mx - mn;
    axis();
    S({ phase: 1, inputs: [mx], focus: [a], read: [a], tpl: (v) => `הכי גבוהה (${C[a]}): ${v(0, mx)}`, q: 'הנתון הגדול ביותר', qh: '{מצאי|מצא} את העמודה הגבוהה ביותר {וקראי|וקרא} אותה.', say: `הכי גבוהה: "${C[a]}" — <b>${mx}</b>.` });
    S({ phase: 1, inputs: [mn], focus: [b], read: [b], tpl: (v) => `הכי נמוכה (${C[b]}): ${v(0, mn)}`, q: 'הנתון הקטן ביותר', qh: '{מצאי|מצא} את העמודה הנמוכה ביותר.', say: `הכי נמוכה: "${C[b]}" — <b>${mn}</b>.` });
    S({ phase: 2, inputs: [ans], focus: [a, b], tpl: (v) => E2(`${mx} − ${mn} = ${v(0, ans)}`), q: 'ההפרש', qh: 'הגדול פחות הקטן.', say: `ההפרש: ${E2(`${mx} − ${mn} = ${ans}`)}.` });
  } else if (k === 'sum' || k === 'total') {
    const idx = k === 'sum' ? C.map((_, t) => t) : others, s = idx.reduce((t, x) => t + V[x], 0);
    axis();
    S({ phase: 1, inputs: idx.map((t) => V[t]), focus: idx, read: idx, multi: true, tpl: (v) => idx.map((t, n) => `<span class="cread">${C[t]}: ${v(n, V[t])}</span>`).join(''), q: k === 'sum' ? 'קוראות את כל העמודות' : 'קוראות את העמודות שרואים', qh: '{כתבי|כתוב} ליד כל שם את הגובה של העמודה שלו.', say: `{קוראות|קוראים} כל עמודה: ${idx.map((t) => `${C[t]} ${V[t]}`).join(', ')}.` });
    S({ phase: 2, inputs: [s], focus: idx, tpl: (v) => E2(`${idx.map((t) => V[t]).join(' + ')} = ${v(0, s)}`), q: k === 'sum' ? 'בסך הכול' : 'כמה ביחד בעמודות שרואים?', qh: '{חברי|חבר} את כל המספרים. אפשר שניים-שניים.', say: `{מחברות|מחברים}: ${E2(`${idx.map((t) => V[t]).join(' + ')} = ${s}`)}.` });
    if (k === 'sum') ans = s;
    else { ans = V[c.miss]; S({ phase: 2, inputs: [ans], focus: [c.miss], read: [c.miss], tpl: (v) => E2(`${spec.total} − ${s} = ${v(0, ans)}`), q: 'מה חסר?', qh: `בסך הכול ${spec.total}. מה חסר ל-${s}? ${E2(`${spec.total} − ${s}`)}`, say: `מה שחסר זו העמודה החסרה: ${E2(`${spec.total} − ${s} = ${ans}`)}.` }); }
  }
  if (spec.k === 'cmore' || spec.k === 'cless') {
    const r0 = spec.ref, d = spec.d; ans = V[c.miss];
    axis(); read(r0);
    const plus = spec.k === 'cmore';
    S({ phase: 2, inputs: [ans], focus: [c.miss], read: [c.miss], tpl: (v) => E2(`${V[r0]} ${plus ? '+' : '−'} ${d} = ${v(0, ans)}`), q: plus ? `${d} יותר` : `${d} פחות`, qh: plus ? '"יותר" = {מוסיפות|מוסיפים}.' : '"פחות" = {מחסרות|מחסרים}.', say: `${plus ? '"יותר" — {מוסיפות|מוסיפים}' : '"פחות" — {מחסרות|מחסרים}'}: ${E2(`${V[r0]} ${plus ? '+' : '−'} ${d} = ${ans}`)}.` });
  }
  if (c.miss !== undefined && c.miss >= 0) steps[steps.length - 1].say += ` העמודה של "${C[c.miss]}" בגובה <b>${ans}</b> 📊`;
  steps[steps.length - 1].say += ' 🎉';
  steps.forEach((s) => { s.text = s.say; s.ask = s.q + ' ' + s.qh; });
  return { steps, answer: ans };
}
function mountChart(slot, spec, mode) {
  const D = buildChart(spec), c = spec.c;
  mountStepper(slot, mode, {
    steps: D.steps, answer: typeof D.answer === 'string' ? { choices: [D.answer] } : D.answer,
    strip: spec.k === 'max' || spec.k === 'min' ? null : ['📏 הציר', '👆 קוראים', '✏️ מחשבים'],
    board: (shown, solveK, val) => {
      const reach = Math.max(shown, solveK ?? -1);
      const read = new Set(), cur = D.steps[reach] || {};
      D.steps.forEach((s, k) => { if (k <= shown) s.read.forEach((t) => read.add(t)); });
      const missDone = c.miss >= 0 && read.has(c.miss);
      let h = `<div class="dboard cboard"><div class="gfig">${barChart({ title: c.title, yLabel: c.y, cats: c.cats, values: c.values, step: c.step, max: c.max, missing: missDone ? -1 : c.miss ?? -1, focus: cur.focus || [], guides: [...read], axisHl: !!cur.axis })}</div>`;
      D.steps.forEach((s, k) => {
        if (k > reach) return;
        const v = (i, value) => (solveK === k ? val(i, String(value).length) : `<b class="dv">${value}</b>`);
        if (s.choice) { if (k !== solveK) h += `<div class="dline gline" dir="rtl">${s.line}</div>`; return; }
        h += `<div class="dline ${k === solveK ? 'cur' : ''} ${s.multi ? 'cmulti' : ''}" dir="rtl">${s.tpl(v)}</div>`;
      });
      return h + '</div>';
    },
  });
}

// ---------------- סדר פעולות: שלב אחר שלב ----------------
// spec: { op: 'order', t: [tokens, עם מערכים לסוגריים] }
const OSYM = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const isOpT = (x) => x in OSYM;
function oReduce(t, path = []) {
  for (let i = 0; i < t.length; i++) if (Array.isArray(t[i])) {
    const inner = t[i], s = oReduce(inner, [...path, i]), c = t.slice();
    c[i] = s.tokens.length === 1 ? s.tokens[0] : s.tokens;
    return { ...s, tokens: c, paren: true };
  }
  let idx = t.findIndex((x) => x === '*' || x === '/'); const md = idx >= 0;
  if (idx < 0) idx = t.findIndex((x) => x === '+' || x === '-');
  const a = t[idx - 1], op = t[idx], b = t[idx + 1];
  const val = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
  return { tokens: [...t.slice(0, idx - 1), val, ...t.slice(idx + 2)], a, op, b, val, path, idx, md, paren: false };
}
function oHTML(t, mark, path = []) {
  let h = '';
  t.forEach((x, i) => {
    const here = mark && mark.path.join() === path.join();
    const open = here && i === mark.idx - 1 ? '<span class="ohl">' : '', close = here && i === mark.idx + 1 ? '</span>' : '';
    h += open + (Array.isArray(x) ? `(${oHTML(x, mark, [...path, i])})` : isOpT(x) ? ` ${OSYM[x]} ` : oN(x)) + close;
  });
  return h;
}
const oN = (n) => (n >= 10000 ? n.toLocaleString('en-US') : String(n));
const oText = (s) => `${oN(s.a)} ${OSYM[s.op]} ${oN(s.b)}`;
export function buildOrder(spec) {
  let t = spec.t; const lines = [t], red = [], steps = [];
  while (t.length > 1 || Array.isArray(t[0])) { if (t.length === 1) { t = t[0]; continue; } const s = oReduce(t); red.push(s); t = s.tokens; lines.push(t); }
  const many = red.length > 1;
  red.forEach((s, m) => {
    const flat = lines[m].flat(5), cands = [];
    for (let i = 1; i < flat.length - 1; i++) if (isOpT(flat[i]) && !isOpT(flat[i - 1]) && !isOpT(flat[i + 1])) { const x = `${oN(flat[i - 1])} ${OSYM[flat[i]]} ${oN(flat[i + 1])}`; if (!cands.includes(x)) cands.push(x); }
    const right = oText(s); if (!cands.includes(right)) cands.push(right);
    const why = flat.filter(isOpT).length === 1 && !s.paren ? 'נשארה פעולה אחת.' : s.paren ? 'יש סוגריים — {מתחילות|מתחילים} בתוכם.' : s.md ? (flat.some((x) => x === '+' || x === '-') ? 'כפל וחילוק — לפני חיבור וחיסור.' : 'כפל וחילוק — משמאל לימין.') : (flat.filter(isOpT).length > 1 ? 'נשארו רק חיבור וחיסור — {הולכות|הולכים} משמאל לימין.' : 'נשארה פעולה אחת.');
    if (cands.length > 1) steps.push({ phase: 0, m, inputs: [], choice: { opts: cands.slice(0, 4), c: cands.slice(0, 4).indexOf(right) }, q: 'מה {מחשבות|מחשבים} עכשיו?', qh: 'קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור. כשהם שווים — משמאל לימין.', say: `${why} {מחשבות|מחשבים} קודם ${E(right)}.`, answerText: right });
    const nxt = lines[m + 1], last = m === red.length - 1;
    const tb = s.op === '*' && s.a <= 10 && s.b <= 10 ? s.a : s.op === '/' && s.b <= 10 && s.val <= 10 ? s.b : 0;
    steps.push({ phase: 1, m, inputs: [String(s.val)], table: tb, tpl: (v) => E(`${right} = ${v(0, s.val)}`), q: E(`${right} = ?`), qh: cands.length > 1 ? '' : why,
      say: `${cands.length > 1 ? '' : why + ' '}${E(`${right} = ${oN(s.val)}`)}${last ? '' : `, {ומעתיקות|ומעתיקים} את השאר: ${E('= ' + oHTML(nxt))}`}.` });
  });
  const ans = lines[lines.length - 1].flat(5)[0];
  steps[steps.length - 1].say += ` התשובה: <b>${oN(ans)}</b> 🎉`;
  steps.forEach((s) => { s.text = s.say; s.ask = s.q + (s.qh ? ' ' + s.qh : ''); });
  return { steps, answer: ans, lines, red, first: oText(red[0]), many };
}
function mountOrder(slot, spec, mode) {
  const D = buildOrder(spec);
  mountStepper(slot, mode, {
    steps: D.steps, answer: spec.first ? { choices: [D.first] } : D.answer,
    strip: ['🔍 מה קודם?', '✏️ מחשבים'],
    board: (shown, solveK, val) => {
      const reach = Math.max(shown, solveK ?? -1), cur = D.steps[reach];
      let h = '<div class="dboard oboard"><div class="orule">① סוגריים ← ② כפל וחילוק ← ③ חיבור וחיסור</div>';
      D.lines.forEach((ln, m) => {
        const doneM = D.steps.findIndex((s) => s.m === m - 1 && s.phase === 1);
        if (m > 0 && doneM > shown) return;
        const mark = cur && cur.m === m && reach >= 0 && (cur.phase === 1 || reach <= shown) ? D.red[m] : null;
        h += `<div class="dline oline ${mark ? 'cur' : ''}" dir="ltr"><span class="m">${m ? '= ' : ''}${oHTML(ln, mark)}</span></div>`;
        const vs = D.steps.findIndex((s) => s.m === m && s.phase === 1);
        if (vs >= 0 && vs === solveK) { const s = D.steps[vs]; h += `<div class="dline cur" dir="ltr"><span class="osub">${s.tpl((i, value) => val(i, String(value).length))}</span></div>`; }
      });
      return h + '</div>';
    },
  });
}

// ---------------- עוד שלב-אחר-שלב: זיהוי שבר, ישר מספרים, אומדן, צלעות ----------------
const stepsFin = (steps) => { steps.forEach((s) => { s.inputs = (s.inputs || []).map(String); s.text = s.say; s.ask = s.q + (s.qh ? ' ' + s.qh : ''); }); return steps; };
const simpleBoard = (D, figure) => (shown, solveK, val) => {
  const reach = Math.max(shown, solveK ?? -1);
  let h = `<div class="dboard gboard"><div class="gfig" dir="ltr">${figure(shown, reach)}</div>`;
  D.steps.forEach((s, k) => {
    if (k > reach) return;
    const v = (i, value) => (solveK === k ? val(i, String(value).length) : `<b class="dv">${value}</b>`);
    if (s.choice) { if (k !== solveK) h += `<div class="dline gline" dir="rtl">${s.line}</div>`; return; }
    h += `<div class="dline ${k === solveK ? 'cur' : ''}" dir="rtl">${s.tpl(v)}</div>`;
  });
  return h + '</div>';
};

// --- זיהוי שבר מציור ---
// spec: { op:'fid', mode:'what'|'not'|'mcf'|'shade'|'equiv'|'howmany', n, s, shape, parts, b:[bn,bd], N, m }
export function buildFid(sp) {
  const steps = [];
  if (sp.mode === 'equiv' || sp.mode === 'howmany') {
    const [bn, bd] = sp.b, m = sp.m, N = sp.N, need = bn * m;
    steps.push({ inputs: [m], tpl: (v) => `המכנה: ${E(`${bd} × ${v(0, m)} = ${N}`)}`, q: 'בכמה כפלו את המכנה?', qh: `${E(`${bd} × ? = ${N}`)}`, say: `המכנה ${bd} הפך ל-${N}: ${E(`${bd} × ${m} = ${N}`)}.` });
    steps.push({ inputs: [need], tpl: (v) => `המונה: ${E(`${bn} × ${m} = ${v(0, need)}`)}`, q: 'גם המונה — כפול אותו מספר', qh: E(`${bn} × ${m} = ?`), table: bn <= 10 && m <= 10 ? m : 0,
      say: `גם המונה כפול ${m}: ${E(`${FR(bn, bd)} = ${FR(need, N)}`)}. ${sp.mode === 'equiv' ? `{צובעות|צובעים} ${need} חלקים.` : `צריך לצבוע ${need} חלקים.`} 🎉` });
    return { steps: stepsFin(steps), answer: sp.mode === 'equiv' ? { shade: need } : need };
  }
  const k = sp.mode === 'not' ? sp.n - sp.s : sp.s;
  steps.push({ inputs: [sp.n], tpl: (v) => `מכנה (למטה): ${v(0, sp.n)}`, q: 'לכמה חלקים שווים מחולקת הצורה?', qh: '{ספרי|ספור} את כל החלקים — צבועים ולבנים.', say: `הצורה מחולקת ל-<b>${sp.n}</b> חלקים שווים — זה <b>המכנה</b> (המספר למטה).` });
  steps.push({ inputs: [k], tpl: (v) => `מונה (למעלה): ${v(0, k)}`, q: sp.mode === 'not' ? 'כמה חלקים לבנים?' : sp.mode === 'shade' ? 'כמה חלקים צריך לצבוע?' : 'כמה חלקים צבועים?', qh: sp.mode === 'shade' ? 'המונה אומר כמה חלקים לצבוע.' : '{ספרי|ספור} אותם — זה המונה.',
    say: `${sp.mode === 'not' ? `${k} חלקים לבנים` : sp.mode === 'shade' ? `{צובעות|צובעים} ${k} חלקים` : `${k} חלקים צבועים`} — זה <b>המונה</b>. ${sp.mode === 'shade' ? '' : `התשובה: ${E(FR(k, sp.n))}`} 🎉` });
  const ans = sp.mode === 'mcf' ? { choices: [`${k}${sp.n}`] } : sp.mode === 'shade' ? { shade: k } : { w: 0, n: k, d: sp.n };
  return { steps: stepsFin(steps), answer: ans };
}
function mountFid(slot, sp, mode) {
  const D = buildFid(sp);
  const fig = (shown) => {
    const n = sp.mode === 'equiv' || sp.mode === 'howmany' ? sp.N : sp.n;
    const cnt = sp.mode === 'equiv' || sp.mode === 'howmany' ? (shown >= 1 ? sp.b[0] * sp.m : 0) : sp.mode === 'shade' ? (shown >= 1 ? sp.s : 0) : null;
    const parts = cnt !== null ? [...Array(cnt).keys()] : sp.parts || [...Array(sp.s).keys()];
    return (sp.shape === 'bar' ? fbar(n, parts, { width: 240, height: 50 }) : pie(n, parts, { size: 150 }));
  };
  mountStepper(slot, mode, { steps: D.steps, answer: D.answer, strip: sp.mode === 'equiv' || sp.mode === 'howmany' ? ['✖️ המכנה', '✖️ המונה'] : ['🔢 כמה חלקים?', '🎨 כמה צבועים?'], board: simpleBoard(D, fig) });
}

// --- ישר המספרים ---
// spec: { op:'nl', max, div, tick, mode:'read'|'mark', eq:[p,q] }
export function buildNL(sp) {
  const steps = [], { div, tick } = sp, w = Math.floor(tick / div), n = tick % div;
  steps.push({ inputs: [div], tpl: (v) => `קפיצות בין 0 ל-1: ${v(0, div)}`, q: 'לכמה קפיצות שוות מחולק המרחק מ-0 ל-1?', qh: '{ספרי|ספור} את הרווחים בין השנתות, לא את השנתות.', say: `בין 0 ל-1 יש <b>${div}</b> קפיצות שוות — כל קפיצה היא ${E(FR(1, div))}.` });
  let label;
  if (sp.eq) {
    const [p, q] = sp.eq; label = FR(p, q);
    steps.push({ inputs: [tick], tpl: (v) => E(`${FR(p, q)} = ${FR(v(0, tick), div)}`), q: 'מרחיבים למכנה של הישר', qh: `${E(`${q} × ${div / q} = ${div}`)} — אז גם את המונה {כפלי|כפול} ב-${div / q}.`, say: `${E(`${FR(p, q)} = ${FR(tick, div)}`)}, אז {סופרות|סופרים} ${tick} קפיצות מ-0. 🎉` });
  } else {
    label = MXN(w, n, div);
    if (w) steps.push({ inputs: [w], tpl: (v) => `שלמים: ${v(0, w)}`, q: 'כמה שלמים שלמים עברנו?', qh: 'המספרים השלמים כתובים מתחת לישר.', say: `{עוברות|עוברים} <b>${w}</b> ${w === 1 ? 'שלם' : 'שלמים'} — {מגיעות|מגיעים} ל-${w}.` });
    steps.push({ inputs: [n], tpl: (v) => `${w ? `קפיצות אחרי ${w}` : 'קפיצות מ-0'}: ${v(0, n)}`, q: w ? `כמה קפיצות אחרי ה-${w}?` : 'כמה קפיצות מ-0?', qh: `{ספרי|ספור} את הקפיצות מ-${w}${sp.mode === 'mark' ? ` עד ${E(label)}` : ' עד הנקודה'}.`, say: `${n === 1 ? 'עוד קפיצה אחת' : `עוד ${n} קפיצות`} של ${E(FR(1, div))}: ${E(label)}. 🎉` });
  }
  return { steps: stepsFin(steps), answer: sp.mode === 'mark' ? { tick } : { w, n, d: div }, label };
}
function mountNL(slot, sp, mode) {
  const D = buildNL(sp);
  const fig = (shown) => numberLine({ max: sp.max, div: sp.div, mark: sp.mode === 'read' || shown >= D.steps.length - 1 ? sp.tick : null });
  mountStepper(slot, mode, { steps: D.steps, answer: D.answer, strip: sp.eq ? ['📏 כמה קפיצות?', '✖️ מרחיבים'] : ['📏 כמה קפיצות?', '👣 סופרים'], board: simpleBoard(D, fig) });
}

// --- אומדן שברים ---
// spec: { op:'est', mode:'near'|'half'|'sum1'|'mixed', ... }
const HALF3 = ['קטן מחצי', 'בדיוק חצי', 'גדול מחצי'];
const cmpHalf = (k, n) => (2 * k < n ? 0 : 2 * k === n ? 1 : 2);
const halfOf = (n) => (n % 2 ? `בין ${(n - 1) / 2} ל-${(n + 1) / 2}` : `${n / 2}`);
export function buildEst(sp) {
  const steps = []; let ans;
  const halfStep = (k, n) => { const c = cmpHalf(k, n); return { inputs: [], choice: { opts: HALF3, c }, line: `${E(FR(k, n))}: <b>${HALF3[c]}</b>`, q: `${E(FR(k, n))} — קטן מחצי, חצי או גדול מחצי?`, qh: `חצי מ-${n} הוא ${halfOf(n)}. {השווי|השווה} אליו את ${k}.`, say: `חצי מ-${n} הוא ${halfOf(n)}, ו-${k} ${c === 0 ? 'קטן ממנו' : c === 1 ? 'שווה לו' : 'גדול ממנו'} — ${E(FR(k, n))} ${HALF3[c]}.` }; };
  if (sp.mode === 'near') {
    const { n, k } = sp, best = sp.best, O = ['0', E(FR(1, 2)), '1'];
    steps.push(halfStep(k, n));
    steps.push({ inputs: [], choice: { opts: O, c: best }, line: `הכי קרוב ל: <b>${O[best]}</b>`, q: 'אז למה הכי קרוב — 0, חצי או 1?', qh: `${k} קפיצות מ-0, ${n - k} קפיצות עד 1, וחצי נמצא באמצע.`,
      say: `${E(FR(k, n))} ${best === 0 ? `ממש קרוב להתחלה — ${k === 1 ? 'קפיצה אחת' : `${k} קפיצות`} מ-0` : best === 2 ? `ממש קרוב לסוף — רק ${n - k === 1 ? 'קפיצה אחת' : `${n - k} קפיצות`} עד 1` : 'קרוב לאמצע — אל החצי'}. התשובה: ${O[best]} 🎉` });
    ans = { choices: [['0', '12', '1'][best]] };
  } else if (sp.mode === 'half') {
    const { n, k } = sp, big = 2 * k > n;
    if (n % 2 === 0) steps.push({ inputs: [n / 2], tpl: (v) => `חצי מ-${n} חלקים: ${v(0, n / 2)}`, q: `חצי מ-${n} חלקים = ? חלקים`, qh: E(`${n} ÷ 2`), say: `חצי מ-${n} חלקים הוא ${n / 2} חלקים.` });
    steps.push({ inputs: [], choice: { opts: ['גדול מחצי', 'קטן מחצי'], c: big ? 0 : 1 }, line: `<b>${big ? 'גדול מחצי' : 'קטן מחצי'}</b>`, q: `${E(FR(k, n))} — גדול או קטן מחצי?`, qh: `חצי מ-${n} הוא ${halfOf(n)}. האם ${k} יותר?`, say: `${k} ${big ? 'גדול' : 'קטן'} מ-${halfOf(n)}, לכן ${E(FR(k, n))} <b>${big ? 'גדול מחצי' : 'קטן מחצי'}</b> 🎉` });
    ans = { choices: [big ? 'גדול מחצי' : 'קטן מחצי'] };
  } else if (sp.mode === 'sum1') {
    const { a, d1, b, d2 } = sp, ca = cmpHalf(a, d1), cb = cmpHalf(b, d2);
    const Lc = (d1 * d2) / gcdN(d1, d2), S = a * (Lc / d1) + b * (Lc / d2), big = S > Lc;
    steps.push(halfStep(a, d1)); steps.push(halfStep(b, d2));
    const sure = (ca >= 1 && cb >= 1) || (ca <= 1 && cb <= 1);
    if (!sure) {
      steps.push({ inputs: [Lc], tpl: (v) => `מכנה משותף: ${v(0, Lc)}`, q: 'אחד גדול ואחד קטן מחצי — צריך לבדוק. מכנה משותף?', qh: `המספר הכי קטן ש-${d1} וגם ${d2} נכנסים בו.`, say: `אחד גדול מחצי ואחד קטן — אי אפשר לדעת בלי לבדוק. מכנה משותף: ${Lc}.` });
      steps.push({ inputs: [S], tpl: (v) => E(`${FR(a * (Lc / d1), Lc)} + ${FR(b * (Lc / d2), Lc)} = ${FR(v(0, S), Lc)}`), q: 'כמה יוצא יחד?', qh: `{הרחיבי|הרחב} {וחברי|וחבר} את המונים.`, say: `יחד: ${E(`${FR(S, Lc)}`)}. ${Lc} חלקים הם שלם אחד.` });
    }
    steps.push({ inputs: [], choice: { opts: ['גדול מ-1', 'קטן מ-1'], c: big ? 0 : 1 }, line: `<b>${big ? 'גדול מ-1' : 'קטן מ-1'}</b>`, q: 'אז הסכום — גדול או קטן מ-1?', qh: 'שני חצאים = שלם אחד.',
      say: `${sure ? (ca >= 1 && cb >= 1 ? 'שניהם לפחות חצי, ואחד מהם יותר — יחד יותר משלם.' : 'שניהם לכל היותר חצי, ואחד מהם פחות — יחד פחות משלם.') : `${E(FR(S, Lc))} ${big ? 'יותר' : 'פחות'} מ-${E(FR(Lc, Lc))}.`} התשובה: <b>${big ? 'גדול מ-1' : 'קטן מ-1'}</b> 🎉` });
    ans = { choices: [big ? 'גדול מ-1' : 'קטן מ-1'] };
  } else {
    const { w1, a, w2, b, d, near, opts } = sp, fs = a + b;
    steps.push({ inputs: [w1 + w2], tpl: (v) => `שלמים: ${E(`${w1} + ${w2} = ${v(0, w1 + w2)}`)}`, q: 'שלמים לחוד', qh: E(`${w1} + ${w2}`), say: `שלמים: ${E(`${w1} + ${w2} = ${w1 + w2}`)}.` });
    steps.push({ inputs: [fs], tpl: (v) => `שברים: ${E(`${FR(a, d)} + ${FR(b, d)} = ${FR(v(0, fs), d)}`)}`, q: 'שברים לחוד', qh: `המכנה נשאר ${d}.`, say: `שברים: ${E(`${FR(a, d)} + ${FR(b, d)} = ${FR(fs, d)}`)}${fs >= d ? ' — זה שלם אחד או יותר!' : ''}.` });
    steps.push({ inputs: [], choice: { opts: opts.map(String), c: opts.indexOf(near) }, line: `בערך: <b>${near}</b>`, q: 'אז התוצאה הכי קרובה ל...?', qh: `${w1 + w2} ועוד ${E(FR(fs, d))}. ${E(FR(fs, d))} — קרוב ל-0, לשלם או ליותר משלם?`, say: `${w1 + w2} ועוד ${E(FR(fs, d))} — בערך <b>${near}</b> 🎉` });
    ans = { choices: [String(near)] };
  }
  return { steps: stepsFin(steps), answer: ans };
}
function mountEst(slot, sp, mode) {
  const D = buildEst(sp);
  const fig = () => (sp.mode === 'near' ? numberLine({ max: 1, div: sp.n, mark: sp.k }) : sp.mode === 'half' ? fbar(sp.n, [...Array(sp.k).keys()], { width: 240, height: 44 }) : sp.mode === 'sum1' ? `${fbar(sp.d1, [...Array(sp.a).keys()], { width: 220, height: 30 })}<br>${fbar(sp.d2, [...Array(sp.b).keys()], { width: 220, height: 30 })}` : `<span class="m fbig" dir="ltr">${MXN(sp.w1, sp.a, sp.d)} + ${MXN(sp.w2, sp.b, sp.d)}</span>`);
  mountStepper(slot, mode, { steps: D.steps, answer: D.answer, strip: null, board: simpleBoard(D, fig) });
}

// --- צלעות: מקבילות, מאונכות, סמוכות ---
// spec: { op:'lines', mode:'two', kind, ang } | { op:'lines', mode:'click', pts, right, ask, ex, wrong:[[i,j]...] }
const DEF3 = ['לא נפגשות אף פעם', 'נפגשות בזווית ישרה', 'יש להן קודקוד משותף'];
const ASKI = { par: 0, perp: 1, adj: 2 }, ASKN = { par: 'מקבילות', perp: 'מאונכות', adj: 'סמוכות' };
export function buildLines(sp) {
  const steps = []; let ans;
  if (sp.mode === 'two') {
    const meet = sp.kind !== 'parallel', right = sp.kind === 'perp', O = ['מקבילים', 'מאונכים', 'לא מקבילים ולא מאונכים'], ci = sp.kind === 'parallel' ? 0 : right ? 1 : 2;
    steps.push({ inputs: [], choice: { opts: ['כן', 'לא'], c: meet ? 0 : 1 }, line: `נפגשים? <b>${meet ? 'כן' : 'לא'}</b>`, q: 'האם הקווים נפגשים — או ייפגשו אם נמשיך אותם?', qh: '{דמייני|דמיין} שממשיכים את שני הקווים הרבה הלאה.', say: meet ? '<b>כן</b> — הם נפגשים (או ייפגשו אם נמשיך אותם).' : '<b>לא</b> — הם הולכים באותו כיוון, והמרחק ביניהם שווה תמיד.' });
    if (meet) steps.push({ inputs: [], choice: { opts: ['כן', 'לא'], c: right ? 0 : 1 }, line: `זווית ישרה? <b>${right ? 'כן' : 'לא'}</b>`, q: 'האם יש ביניהם זווית ישרה?', qh: 'זווית ישרה מסומנת בריבוע קטן ⦜, כמו פינה של דף.', say: right ? '<b>כן</b> — יש ריבוע קטן: זווית ישרה.' : '<b>לא</b> — אין זווית ישרה ביניהם.' });
    steps.push({ inputs: [], choice: { opts: O, c: ci }, line: `🏷️ <b>${O[ci]}</b>`, q: 'אז הקווים…', qh: 'לא נפגשים → מקבילים. נפגשים בזווית ישרה → מאונכים.', say: `${ci === 0 ? 'לא נפגשים אף פעם → <b>מקבילים</b>.' : ci === 1 ? 'נפגשים בזווית ישרה → <b>מאונכים</b>.' : 'נפגשים, אבל לא בזווית ישרה → <b>לא מקבילים ולא מאונכים</b>.'} 🎉` });
    ans = { choices: [O[ci]] };
  } else {
    const nm = ASKN[sp.ask], pairName = (p) => p.map(sideName).join(' ו-');
    steps.push({ inputs: [], choice: { opts: DEF3, c: ASKI[sp.ask] }, line: `${nm} = <b>${DEF3[ASKI[sp.ask]]}</b>`, q: `מה זה צלעות ${nm}?`, qh: 'מקבילות, מאונכות או סמוכות — כל אחת מתנהגת אחרת.', say: `צלעות ${nm} — ${DEF3[ASKI[sp.ask]]}.` });
    const opts = [sp.ex, ...sp.wrong].map(pairName), c = 0;
    const order = opts.map((o, i) => i).sort((x, y) => opts[x].localeCompare(opts[y], 'he'));
    const O = order.map((i) => opts[i]);
    steps.push({ inputs: [], choice: { opts: O, c: O.indexOf(pairName(sp.ex)) }, hl: sp.ex, line: `✔ <b>${pairName(sp.ex)}</b>`, q: `אילו שתי צלעות ${nm}?`, qh: sp.ask === 'adj' ? '{חפשי|חפש} שתי צלעות שנוגעות באותה פינה.' : sp.ask === 'perp' ? '{חפשי|חפש} ריבוע קטן בפינה — שתי הצלעות שלו מאונכות.' : '{חפשי|חפש} שתי צלעות באותו כיוון, שלא ייפגשו.',
      say: `${pairName(sp.ex)} — ${sp.ask === 'adj' ? 'נוגעות באותו קודקוד' : sp.ask === 'perp' ? 'נפגשות בזווית ישרה' : 'באותו כיוון ולא נפגשות'}. 🎉` });
    ans = { sides: sp.ex };
  }
  return { steps: stepsFin(steps), answer: ans };
}
function mountLines(slot, sp, mode) {
  const D = buildLines(sp);
  const fig = (shown) => (sp.mode === 'two' ? twoLines(sp.kind, sp.ang) : quad({ pts: sp.pts, rightAngles: sp.right, size: 200, highlight: shown >= D.steps.length - 1 ? sp.ex : [] }));
  mountStepper(slot, mode, { steps: D.steps, answer: D.answer, strip: null, board: simpleBoard(D, fig) });
}

// אייפון: משבצת שקיבלה פוקוס מהקוד (בלי מגע) לא פותחת מקלדת גם כשלוחצים עליה.
// בלחיצה על משבצת כזו — משחררים ומחזירים פוקוס בתוך המגע עצמו, וכך המקלדת נפתחת.
if (typeof document !== 'undefined') {
  document.addEventListener('touchend', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('input.nci, input.inp') : null;
    if (!t || document.activeElement !== t || t.disabled) return;
    const vv = window.visualViewport, kbOpen = vv && vv.height < window.innerHeight * 0.8;
    if (kbOpen) return;
    t.blur(); t.focus({ preventScroll: true });
  }, { capture: true, passive: true });
}
