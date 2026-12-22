// בדיקות מנוע המחברת: כל פתרון במאונך נקרא משבצת-משבצת ומושווה לחשבון האמיתי
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVert, readRow, cellText, divSteps } from '../js/vertical.js';
import { SUBS, generate, setRng, seeded } from '../js/gen.js';

setRng(seeded(7));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function common(sh) {
  assert.ok(sh.steps.length > 0);
  for (const s of sh.steps) {
    assert.ok(s.text && s.ask, 'לכל שלב יש הסבר ושאלה');
    assert.ok(!/undefined|NaN/.test(s.text + s.ask), s.text);
    for (const x of s.inputs) assert.match(x.v, /^\d{1,2}$/, 'כל משבצת מכילה ספרה (או מספר קטן מעל עמודה)');
  }
  // אין שתי ספרות שונות שנכתבות לאותה משבצת באותו שלב
  for (const cl of Object.values(sh.cells)) {
    const seen = new Set(); for (const v of cl.main) { assert.ok(!seen.has(v.s), `משבצת נדרסה ${cl.r},${cl.c}`); seen.add(v.s); }
    assert.ok(cl.c >= 0 && cl.c < sh.cols && cl.r >= 0 && cl.r < sh.rows, 'משבצת מחוץ לרשת');
  }
}

test('כפל במאונך – הדוגמאות של המורה', () => {
  const m = buildVert({ op: 'mul', a: 234, b: 23 }).sheet;
  assert.equal(readRow(m, 5), '702'); assert.equal(readRow(m, 6), '4680'); assert.equal(readRow(m, 7), '5382');
  const m1 = buildVert({ op: 'mul', a: 234, b: 3 }).sheet;
  assert.equal(readRow(m1, 3), '702'); assert.equal(readRow(m1, 0), '11'); // שתי העברות של 1
  common(m); common(m1);
});

test('כפל במאונך – 3000 תרגילים אקראיים', () => {
  for (let i = 0; i < 3000; i++) {
    const a = rnd(11, 2999), b = i % 2 ? rnd(2, 9) : rnd(11, 39);
    const { sheet: sh } = buildVert({ op: 'mul', a, b }); common(sh);
    if (b < 10) assert.equal(Number(readRow(sh, 3)), a * b);
    else { assert.equal(Number(readRow(sh, 5)), a * (b % 10)); assert.equal(Number(readRow(sh, 6)), a * Math.floor(b / 10) * 10); assert.equal(Number(readRow(sh, 7)), a * b); }
  }
});

test('חיבור במאונך עם העברות', () => {
  const s = buildVert({ op: 'add', a: 358, b: 267 }).sheet;
  assert.equal(readRow(s, 3), '625'); assert.equal(readRow(s, 0), '11'); common(s);
  for (let i = 0; i < 3000; i++) { const a = rnd(10, 600000), b = rnd(10, 999999 - a); const sh = buildVert({ op: 'add', a, b }).sheet; common(sh); assert.equal(Number(readRow(sh, 3)), a + b); }
});

test('חיסור במאונך עם פריטה (כולל אפסים)', () => {
  const s = buildVert({ op: 'sub', a: 532, b: 278 }).sheet;
  assert.equal(readRow(s, 3), '254'); common(s);
  // 3 נמחק, 12 בעשרות; 5 נמחק והופך ל-4; ביחידות 12
  const top = (sh, c) => { const cl = sh.cells['0,' + c]; return cl ? cellText(cl, 99) : ''; };
  assert.equal(top(s, 1), '4'); assert.equal(top(s, 2), '12'); assert.equal(top(s, 3), '12');
  const z = buildVert({ op: 'sub', a: 700000, b: 245678 }).sheet; assert.equal(readRow(z, 3), '454322'); common(z);
  for (let i = 0; i < 4000; i++) {
    const a = i % 3 ? rnd(100, 1000000) : rnd(1, 10) * 100000, b = rnd(1, a);
    const { sheet: sh } = buildVert({ op: 'sub', a, b }); common(sh);
    assert.equal(Number(readRow(sh, 3) || '0'), a - b, `${a}-${b}`);
    // כל עמודה: (הספרה העליונה אחרי פריטה) − (התחתונה) = ספרת התוצאה
    const A = String(a).split('').reverse(), B = String(b).split('').reverse(), Rs = String(a - b).split('').reverse();
    for (let p = 0; p < A.length; p++) {
      const c = sh.cols - 1 - p; const tcl = sh.cells['0,' + c]; const t = tcl ? Number(cellText(tcl, 99)) : Number(A[p]);
      const r = t - Number(B[p] || 0); assert.ok(r >= 0 && r <= 9); if (p < Rs.length) assert.equal(r, Number(Rs[p]));
    }
  }
});

test('חילוק ארוך: מנה, כפל, חיסור, הורדה בחץ, שארית', () => {
  const s = buildVert({ op: 'ldiv', a: 846, b: 3 }).sheet;
  assert.equal(readRow(s, 0), '282'); assert.equal(s.arrows.length, 2); common(s);
  const t = buildVert({ op: 'ldiv', a: 864, b: 12 }).sheet; assert.equal(readRow(t, 0), '72'); common(t);
  const r = buildVert({ op: 'ldiv', a: 845, b: 4 }); assert.equal(r.rem, 1); assert.equal(readRow(r.sheet, r.sheet.rows - 1), '1');
  for (let i = 0; i < 3000; i++) {
    const d = i % 3 ? rnd(2, 9) : rnd(11, 25), N = rnd(d, 9999);
    const { sheet: sh, answer, rem } = buildVert({ op: 'ldiv', a: N, b: d }); common(sh);
    assert.equal(Number(readRow(sh, 0)), Math.floor(N / d)); assert.equal(answer, Math.floor(N / d)); assert.equal(rem, N % d);
    // כל שורת כפל = ספרת מנה × מחלק
    divSteps(N, d).steps.forEach((st, k) => assert.equal(Number(readRow(sh, 2 + 2 * k)), st.prod));
    assert.equal(Number(readRow(sh, sh.rows - 1)), N % d);
  }
});

test('חילוק קצר: שאריות קטנות ליד הספרה הבאה', () => {
  const s = buildVert({ op: 'sdiv', a: 936, b: 4 }).sheet;
  assert.equal(readRow(s, 0), '234'); common(s);
  const smalls = Object.values(s.cells).filter((c) => c.small.length).map((c) => cellText(c, 99, 'small'));
  assert.deepEqual(smalls, ['1', '1']);
  for (let i = 0; i < 3000; i++) { const d = rnd(2, 9), N = rnd(d, 9999); const { sheet: sh } = buildVert({ op: 'sdiv', a: N, b: d }); common(sh); assert.equal(Number(readRow(sh, 0)), Math.floor(N / d)); }
});

test('כל תרגיל במאונך באפליקציה מגיע עם פריסת מחברת נכונה', () => {
  const ops = { mul_vertical: 'mul', addsub: null, div_long: 'ldiv', div_short: 'sdiv' };
  for (const sub of Object.keys(ops)) for (const L of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = generate(sub, L);
    assert.ok(q.vert, `חסר מאונך ב-${sub}`);
    assert.ok(q.solution.includes('vert-slot'), 'הפתרון מוצג במאונך');
    const { answer } = buildVert(q.vert);
    const val = q.answer.kind === 'num' ? q.answer.value : null;
    if (val !== null) assert.equal(answer, val, `${sub}: ${JSON.stringify(q.vert)}`);
    if (ops[sub]) assert.equal(q.vert.op, ops[sub]);
    assert.ok(!q.steps, 'אין שלבים במאוזן לתרגילים במאונך');
  }
  assert.ok(SUBS.mul_vertical);
});

test('חוק הפילוג: פירוק, מכפלות וסכום נכונים', async () => {
  const { buildDist } = await import('../js/vertical.js');
  const d = buildDist({ a: 24, b: 6, s: 'a' });
  assert.deepEqual(d.parts, [20, 4]); assert.deepEqual(d.prods, [120, 24]); assert.equal(d.res, 144);
  assert.equal(buildDist({ a: 35, b: 16, s: 'b' }).steps[1].eq, '35 × 10 = 350');
  for (let i = 0; i < 3000; i++) {
    const s = Math.random() < 0.5 ? 'a' : 'b';
    const a = s === 'a' ? (Math.random() < 0.5 ? 12 + Math.floor(Math.random() * 38) : 101 + Math.floor(Math.random() * 399)) : 13 + Math.floor(Math.random() * 187);
    const b = s === 'a' ? 2 + Math.floor(Math.random() * 8) : 11 + Math.floor(Math.random() * 19);
    const D = buildDist({ a, b, s });
    const n = s === 'b' ? b : a;
    assert.equal(D.parts.reduce((x, y) => x + y, 0), n);
    assert.equal(D.prods.reduce((x, y) => x + y, 0), a * b);
    assert.equal(D.steps.at(-1).inputs[0], String(a * b));
    D.steps.forEach((x) => { assert.ok(x.say && x.q && x.inputs.length); assert.ok(!/undefined|NaN/.test(x.say + x.q + x.eq)); });
  }
});

test('שברים שלב אחר שלב: התוצאה שווה לחשבון האמיתי בכל השאלות', async () => {
  const { buildFrac } = await import('../js/vertical.js');
  const { gcd } = await import('../js/gen.js');
  let n = 0;
  for (const sub of ['frac_same', 'frac_diff', 'frac_mixed', 'frac_complete']) for (const L of [1, 2, 3]) for (let i = 0; i < 400; i++) {
    const q = generate(sub, L); if (!q.vert || q.vert.op !== 'frac') continue; n++;
    const { x, y, o } = q.vert, D = buildFrac(q.vert);
    const val = ([w, a, d]) => [w * d + a, d];
    const [p1, q1] = val(x), [p2, q2] = val(y);
    const P = o === '+' ? p1 * q2 + p2 * q1 : p1 * q2 - p2 * q1, Q = q1 * q2;
    assert.ok(P >= 0, JSON.stringify(q.vert));
    assert.equal((D.rw * D.d + D.rn) * Q, P * D.d, JSON.stringify(q.vert));
    assert.equal(P * q.answer.q, q.answer.p * Q, 'תואם את תשובת השאלה ' + JSON.stringify(q.vert));
    assert.ok(D.rn < D.d);
    for (const s of D.steps) { assert.ok(s.inputs.length && s.say && s.q); for (const v of s.inputs) assert.match(v, /^\d+$/); assert.ok(!/undefined|NaN/.test(s.say + s.tpl((i, v) => v))); }
  }
  assert.ok(n > 1500, 'נבדקו ' + n);
});

test('גיאומטריה שלב אחר שלב: תשובת המחברת = תשובת השאלה', async () => {
  const { buildRect, buildQuad, QNAMES } = await import('../js/vertical.js');
  let n = 0, nq = 0;
  for (const L of [1, 2, 3]) for (let i = 0; i < 500; i++) {
    const q = generate('geo_area_perim', L); if (!q.vert) continue; n++;
    const D = buildRect(q.vert);
    assert.equal(D.answer, q.answer.value, JSON.stringify(q.vert));
    for (const s of D.steps) { assert.ok(s.say && s.q); if (s.choice) assert.ok(s.choice.opts[s.choice.c]); else { assert.ok(s.inputs.length); s.inputs.forEach((v) => assert.match(v, /^\d+$/)); assert.ok(!/undefined|NaN/.test(s.say + s.tpl((i, v) => v))); } }
    if (['area', 'perim'].includes(q.vert.ask)) { const u = D.steps.at(-1); assert.ok(u.choice); assert.ok(q.unit.includes(u.choice.opts[u.choice.c]) || q.unit === u.choice.opts[u.choice.c], q.unit + ' ' + u.choice.opts[u.choice.c]); }
  }
  for (const L of [1, 2, 3]) for (let i = 0; i < 500; i++) {
    const q = generate('geo_quads', L); if (!q.vert) continue; nq++;
    const D = buildQuad(q.vert), name = QNAMES[D.steps[2].choice.c];
    if (q.type === 'mc') assert.equal(q.choices[q.answer.correct], name);
    else assert.deepEqual(q.answer.correct.map((i) => q.choices[i]).sort(), [...D.info.all].sort());
  }
  assert.ok(n > 1000 && nq > 300, n + ' ' + nq);
});

test('דיאגרמות שלב אחר שלב: תשובת המחברת = תשובת השאלה', async () => {
  const { buildChart } = await import('../js/vertical.js');
  let n = 0;
  for (const sub of ['chart_read', 'chart_complete']) for (const L of [1, 2, 3]) for (let i = 0; i < 400; i++) {
    const q = generate(sub, L); if (!q.vert) continue; n++;
    const D = buildChart(q.vert);
    if (typeof D.answer === 'string') assert.equal(q.choices[q.answer.correct], D.answer); else assert.equal(D.answer, q.answer.value, JSON.stringify(q.vert));
    for (const s of D.steps) { assert.ok(s.say && s.q); if (!s.choice) { assert.ok(s.inputs.length); s.inputs.forEach((v) => assert.match(v, /^\d+$/)); assert.ok(!/undefined|NaN/.test(s.say + s.tpl((i, v) => v))); } }
  }
  assert.ok(n > 1500, String(n));
});

test('סדר פעולות שלב אחר שלב: תשובה נכונה ובחירה נכונה', async () => {
  const { buildOrder } = await import('../js/vertical.js');
  let n = 0;
  for (const sub of ['order', 'paren']) for (const L of [1, 2, 3]) for (let i = 0; i < 400; i++) {
    const q = generate(sub, L); if (!q.vert) continue; n++;
    const D = buildOrder(q.vert);
    if (q.vert.first) assert.equal(q.choices[q.answer.correct].replace(/<[^>]+>/g, '').trim(), D.first);
    else assert.equal(D.answer, q.answer.value, JSON.stringify(q.vert));
    for (const s of D.steps) { assert.ok(s.say && s.q); if (s.choice) assert.ok(s.choice.c >= 0, JSON.stringify(s.choice)); else { s.inputs.forEach((v) => assert.match(v, /^\d+$/)); assert.ok(!/undefined|NaN/.test(s.say)); } }
  }
  assert.ok(n > 1500, String(n));
});

test('שברים (זיהוי, ישר, אומדן, מילוליות) וצלעות: תשובת השלבים = תשובת השאלה', async () => {
  const m = await import('../js/vertical.js');
  const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, '').trim();
  const cnt = {};
  for (const sub of ['frac_identify', 'frac_numberline', 'frac_estimate', 'frac_word', 'geo_lines']) for (const L of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = generate(sub, L); if (!q.vert) continue;
    cnt[sub] = (cnt[sub] || 0) + 1;
    const op = q.vert.op;
    const D = op === 'frac' ? m.buildFrac(q.vert) : { fid: m.buildFid, nl: m.buildNL, est: m.buildEst, lines: m.buildLines }[op](q.vert);
    const A = op === 'frac' ? { w: D.rw, n: D.rn, d: D.d } : D.answer, ctx = JSON.stringify(q.vert);
    for (const s of D.steps) { assert.ok(s.say && s.q, ctx); if (s.choice) assert.ok(s.choice.c >= 0 && s.choice.opts[s.choice.c] !== undefined, ctx); else { assert.ok(s.inputs.length, ctx); s.inputs.forEach((v) => assert.match(String(v), /^\d+$/, ctx)); } assert.ok(!/undefined|NaN/.test(s.say + (s.tpl ? s.tpl((i, v) => v) : '')), ctx); }
    const k = q.answer.kind;
    if (k === 'frac') assert.equal((A.w * A.d + A.n) * q.answer.q, q.answer.p * A.d, ctx);
    else if (k === 'num') assert.equal(A, q.answer.value, ctx);
    else if (k === 'shade') assert.equal(A.shade, q.answer.count, ctx);
    else if (k === 'nl') assert.equal(A.tick, q.answer.tick, ctx);
    else if (k === 'sides') assert.ok(q.answer.pairs.some((p) => p.join() === [...A.sides].sort().join()), ctx);
    else if (k === 'mc') assert.equal(strip(q.choices[q.answer.correct]), strip(A.choices[0]), ctx);
  }
  for (const s of ['frac_identify', 'frac_estimate', 'frac_word', 'geo_lines']) assert.ok(cnt[s] > 150, s + ' ' + cnt[s]);
  assert.ok(!cnt.frac_numberline, 'ישר המספרים — בלי שלבים, לוחצים ישר על הישר');
});
