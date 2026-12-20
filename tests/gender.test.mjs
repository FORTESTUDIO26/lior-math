// בדיקה: כל הטקסטים מוצגים נכון גם בלשון זכר וגם בלשון נקבה
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, SUBS, setRng, seeded, makeExam } from '../js/gen.js';
import { LEARN } from '../js/content.js';
import { buildVert } from '../js/vertical.js';

const TOK = /\{([^{}|]*)\|([^{}|]*)\}|\{N\}|\{E\}/g;
const gx = (s, g) => s.replace(TOK, (m, f, mm) => (m === '{N}' ? 'דני' : m === '{E}' ? '⚽' : g === 'm' ? mm : f));
// מילים בלשון נקבה שאסור שיישארו כשפונים לבן
const FEM = ['בדקי', 'בואי', 'בחרי', 'כתבי', 'לחצי', 'נסי', 'סמני', 'פתרי', 'חשבי', 'חפשי', 'מצאי', 'הראי', 'תסבירי', 'מוכנה', 'צריכה', 'אלופה', 'האלופה', 'אלופת', 'כותבות', 'מחברות', 'מחסרות', 'מורידות', 'פורטות', 'כופלות', 'ממשיכות', 'משתפרת', 'ליאור'];
const words = (s) => s.replace(/<[^>]*>/g, ' ').match(/[\u05d0-\u05ea]+/g) || [];
function check(s, where) {
  if (typeof s !== 'string') return;
  for (const g of ['f', 'm']) {
    const out = gx(s, g);
    assert.ok(!/\{[^{}"]*\|[^{}"]*\}|\{N\}|\{E\}/.test(out), `${where}: נשאר סימון ב-${out.slice(0, 80)}`);
    if (g === 'm') { const bad = words(out).filter((w) => FEM.includes(w)); assert.deepEqual(bad, [], `${where}: לשון נקבה בטקסט לבן: ${bad} — ${out.replace(/<[^>]*>/g, '').slice(0, 120)}`); }
  }
}
const texts = (q) => [q.prompt, q.solution, q.answerText, ...(q.hints || []), ...(q.steps || []).map((s) => s.text || ''), ...((q.answer && q.answer.options) || []).map(String)];

test('כל השאלות: לשון זכר ונקבה תקינות', () => {
  setRng(seeded(7));
  for (const sub of Object.keys(SUBS)) for (const lv of [1, 2, 3]) for (let i = 0; i < 60; i++) {
    const q = generate(sub, lv);
    texts(q).forEach((t, k) => check(t, `${sub}/${lv}#${k}`));
    if (q.vert) for (const st of buildVert(q.vert).sheet.steps) { check(st.text, sub + ' step'); check(st.ask, sub + ' ask'); }
  }
  for (const q of makeExam()) texts(q).forEach((t) => check(t, 'exam'));
});
test('דפי הלימוד: לשון זכר ונקבה תקינות', () => {
  for (const [sub, L] of Object.entries(LEARN)) for (const [k, v] of Object.entries(L)) {
    if (typeof v === 'string') check(v, `${sub}.${k}`);
    if (Array.isArray(v)) v.forEach((x) => check(String(x), `${sub}.${k}`));
  }
});
