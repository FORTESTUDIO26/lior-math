// בדיקות אוטומטיות למחוללי התרגילים: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBS, TOPICS, generate, makeExam, makeRound, checkAnswer, setRng, seeded, reduceStep, evalSteps } from '../js/gen.js';
import { divSteps } from '../js/visuals.js';

setRng(seeded(20261229));
const N = 400;

// המרת HTML של תרגיל לביטוי JS (שברים → חילוק)
function toExpr(html) {
  let s = html
    .replace(/<span class="mx">(\d+)<span class="fr"><span class="fn">(\d+)<\/span><span class="fd">(\d+)<\/span><\/span><\/span>/g, '($1+$2/$3)')
    .replace(/<span class="fr"><span class="fn">(\d+)<\/span><span class="fd">(\d+)<\/span><\/span>/g, '($1/$2)')
    .replace(/<[^>]+>/g, '')
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '');
  return s;
}
function plain(html) { return String(html).replace(/<[^>]+>/g, ''); }
function correctResp(q) {
  const a = q.answer;
  switch (a.kind) {
    case 'num': return String(a.value);
    case 'frac': return { w: '', n: String(a.p), d: String(a.q) };
    case 'mc': return a.correct;
    case 'multi': return a.correct.slice();
    case 'shade': return [...Array(a.count).keys()];
    case 'nl': return a.tick;
    case 'sides': return a.pairs[0].slice();
    case 'match': return Object.fromEntries([...Array(a.n).keys()].map((i) => [i, i]));
    case 'bar': return a.value;
  }
}
function wrongResp(q) {
  const a = q.answer;
  switch (a.kind) {
    case 'num': return String(a.value + 1);
    case 'frac': return { w: '', n: String(a.p + 1), d: String(a.q) };
    case 'mc': return (a.correct + 1) % q.choices.length;
    case 'shade': return [...Array(a.count + 1).keys()];
    case 'nl': return a.tick + 1;
    case 'bar': return a.value + 1;
    default: return undefined;
  }
}

for (const sub of Object.keys(SUBS)) {
  for (const L of [1, 2, 3]) {
    test(`${sub} רמה ${L}: ${N} תרגילים תקינים`, () => {
      const prompts = new Set();
      for (let i = 0; i < N; i++) {
        const q = generate(sub, L);
        prompts.add(q.prompt + q.visual + JSON.stringify(q.inter));
        const all = [q.prompt, q.visual, q.solution, q.answerText, ...(q.hints || []), ...(q.choices || []), ...((q.steps || []).map((s) => s.label))].join(' ');
        assert.ok(!/undefined|NaN|null|\[object/.test(all), `ערך לא תקין ב-${sub}: ${plain(all).slice(0, 300)}`);
        assert.ok(q.prompt.length > 5 && q.solution.length > 5 && q.hints.length >= 1, 'חסר טקסט/רמז/פתרון');
        assert.equal(q.sub, sub);
        // בדיקה עצמית של מנגנון הבדיקה
        assert.equal(checkAnswer(q, correctResp(q)), true, `תשובה נכונה נפסלה: ${plain(q.prompt)}`);
        const w = wrongResp(q); if (w !== undefined) assert.equal(checkAnswer(q, w), false, `תשובה שגויה התקבלה: ${plain(q.prompt)}`);
        const a = q.answer;
        if (a.kind === 'num') {
          assert.ok(Number.isInteger(a.value) && a.value >= 0 && a.value <= 1000000, `תוצאה מחוץ לתחום: ${a.value}`);
          // חישוב עצמאי של תרגילים מהצורה "... = ?"
          const m = q.prompt.match(/<span class="m" dir="ltr">([^]*?) = \?<\/span>/);
          if (m && !/qbox/.test(m[1])) {
            const v = Function(`return (${toExpr(m[1])})`)();
            assert.equal(v, a.value, `חישוב שגוי: ${plain(m[1])} → ${a.value} (צפוי ${v})`);
          }
        }
        if (a.kind === 'frac') {
          assert.ok(Number.isInteger(a.p) && a.p > 0 && Number.isInteger(a.q) && a.q >= 2 && a.q <= 12, `שבר לא תקין ${a.p}/${a.q}`);
          const m = q.prompt.match(/<span class="m" dir="ltr">([^]*?) = \?<\/span>/);
          if (m) {
            const v = Function(`return (${toExpr(m[1])})`)();
            assert.ok(Math.abs(v - a.p / a.q) < 1e-9, `שבר שגוי: ${plain(m[1])} → ${a.p}/${a.q} (צפוי ${v})`);
            assert.ok(v > 0, 'תוצאה לא חיובית');
          }
        }
        if (a.kind === 'mc' || a.kind === 'multi') {
          assert.ok(q.choices.length >= 2, 'מעט מדי אפשרויות');
          assert.equal(new Set(q.choices).size, q.choices.length, `אפשרויות כפולות: ${q.choices.map(plain)}`);
          const cs = a.kind === 'mc' ? [a.correct] : a.correct;
          assert.ok(cs.length >= 1 && cs.every((c) => c >= 0 && c < q.choices.length), 'אינדקס תשובה לא תקין');
        }
        if (q.steps) for (const s of q.steps) assert.ok(Number.isInteger(s.value) && s.value >= 0, `שלב לא תקין ${s.value}`);
        if (a.kind === 'sides') assert.ok(a.pairs.length >= 1);
      }
      assert.ok(prompts.size >= 20, `מגוון קטן מדי ב-${sub} רמה ${L}: ${prompts.size}`);
    });
  }
}

test('הגבלות רמה: כפל רמה 1 קטן מ-1000, חילוק ללא שארית, מכנים קטנים', () => {
  for (let i = 0; i < 500; i++) {
    const q = generate('mul_vertical', 1); assert.ok(q.answer.value < 1000);
    for (const L of [1, 2, 3]) {
      for (const sub of ['div_long', 'div_short']) {
        const d = generate(sub, L); const m = plain(d.prompt).match(/(\d+) ÷ (\d+)/);
        if (m && d.answer.kind === 'num') { const [N, dv] = [Number(m[1]), Number(m[2])]; assert.ok(dv > 1 && N % dv === 0 && N / dv === d.answer.value); if (sub === 'div_short') assert.ok(dv <= 9); }
      }
    }
  }
});

test('סדר פעולות: מימוש נכון של הכללים', () => {
  assert.deepEqual(evalSteps([36, '+', 6, '*', 4]).map((s) => s.val), [24, 60]);
  assert.deepEqual(evalSteps([[48, '+', 12], '/', 6]).map((s) => s.val), [60, 10]);
  assert.deepEqual(evalSteps([80, '-', 24, '/', 4]).map((s) => s.val), [6, 74]);
  assert.deepEqual(evalSteps([5, '*', [12, '+', 8]]).map((s) => s.val), [20, 100]);
  assert.deepEqual(evalSteps([20, '-', 5, '+', 3]).map((s) => s.val), [15, 18]); // משמאל לימין
  assert.deepEqual(evalSteps([24, '/', 4, '*', 2]).map((s) => s.val), [6, 12]);
  assert.equal(evalSteps([5, '-', 9]), null); // אין מספרים שליליים
  assert.equal(evalSteps([7, '/', 2]), null); // חילוק לא שלם נפסל
});

test('חילוק ארוך: שלבים נכונים לדוגמאות של המורה', () => {
  assert.equal(divSteps(846, 3).q, 282);
  assert.equal(divSteps(936, 4).q, 234);
  assert.equal(divSteps(864, 12).q, 72);
  assert.equal(divSteps(824, 4).q, 206);
  assert.equal(divSteps(864, 12).steps[0].cur, 86);
});

test('בדיקת שברים מקבלת תשובות שקולות ומספרים מעורבים', () => {
  const q = { answer: { kind: 'frac', p: 1, q: 2 } };
  assert.equal(checkAnswer(q, { w: '', n: '2', d: '4' }), true);
  assert.equal(checkAnswer(q, { w: '', n: '1', d: '2' }), true);
  assert.equal(checkAnswer(q, { w: '', n: '1', d: '3' }), false);
  const q2 = { answer: { kind: 'frac', p: 5, q: 4 } };
  assert.equal(checkAnswer(q2, { w: '1', n: '1', d: '4' }), true);
  assert.equal(checkAnswer(q2, { w: '', n: '10', d: '8' }), true);
  const q3 = { answer: { kind: 'frac', p: 2, q: 2 } };
  assert.equal(checkAnswer(q3, { w: '1', n: '', d: '' }), true);
  assert.equal(checkAnswer(q2, { w: '', n: '1', d: '0' }), null);
  assert.equal(checkAnswer({ answer: { kind: 'num', value: 345678 } }, '345,678'), true);
});

test('מבחן לדוגמה: 20 שאלות בחלוקה הנדרשת, 5 נקודות לשאלה', () => {
  for (let k = 0; k < 30; k++) {
    const ex = makeExam(); assert.equal(ex.length, 20);
    const count = {}; ex.forEach((q) => (count[q.topic] = (count[q.topic] || 0) + 1));
    assert.deepEqual(count, { mul: 4, ops: 4, frac: 6, geo: 4, chart: 2 });
    assert.equal(new Set(ex.map((q) => q.prompt + q.visual)).size, 20);
    assert.ok(JSON.parse(JSON.stringify(ex)).length === 20); // ניתן לשמירה
  }
});

test('כל הנושאים של המורה קיימים', () => {
  const titles = Object.values(SUBS).map((s) => s.title).join('|');
  for (const t of ['כפל במאונך', 'חוק הפילוג', 'חילוק ארוך', 'חילוק קצר', 'מיליון', 'סדר פעולות', 'סוגריים', 'ישר המספרים', 'זיהוי שבר', 'מכנה שווה', 'מכנה משותף', 'מעורבים', 'השלמה לשלם', 'בעיות מילוליות', 'אומדן', 'מקבילות', 'מאונכות', 'סמוכות', 'מרובעים', 'שטח והיקף', 'קריאת דיאגרמה', 'נתונים חסרים'])
    assert.ok(titles.includes(t), `חסר נושא: ${t}`);
  assert.equal(TOPICS.length, 5);
  assert.equal(makeRound('frac_diff', 2, 8).length, 8);
});
