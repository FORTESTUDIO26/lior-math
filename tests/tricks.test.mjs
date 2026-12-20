import test from 'node:test';
import assert from 'node:assert/strict';
import { generate, setRng, seeded, SUBS, BONUS, TOPICS, EXAM_PLAN } from '../js/gen.js';

const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/,(?=\d{3})/g, '');
test('טריקים: 3 תתי-נושאים, לא במבחן ולא בנושאי המורה', () => {
  assert.deepEqual(BONUS.subs, ['trick_mul', 'trick_check', 'trick_round']);
  for (const s of BONUS.subs) { assert.ok(SUBS[s]); assert.ok(!TOPICS.some((t) => t.subs.includes(s))); assert.ok(!EXAM_PLAN.flat(2).includes(s)); }
});
test('טריקים: תשובות נכונות, מגוון של לפחות 20 לכל רמה', () => {
  setRng(seeded(7));
  for (const sub of BONUS.subs) for (const L of [1, 2, 3]) {
    const seen = new Set();
    for (let i = 0; i < 600; i++) {
      const q = generate(sub, L); seen.add(q.prompt);
      const t = strip(q.prompt);
      assert.ok(q.hints.length && q.solution, sub);
      if (q.answer.kind === 'num') {
        const v = q.answer.value; assert.ok(Number.isInteger(v) && v >= 0);
        let m;
        if ((m = t.match(/(\d+) × (\d+) = \?/))) assert.equal(v, +m[1] * +m[2], t);
        else if ((m = t.match(/(\d+) ([+−]) (\d+) = \?/))) assert.equal(v, m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3], t);
        else if ((m = t.match(/השארית ב-(\d+) ÷ 10/))) assert.equal(v, +m[1] % 10, t);
        else assert.fail('unparsed ' + t);
        if (q.steps) assert.equal(q.steps.at(-1).value, v, t);
      } else {
        const c = strip(q.choices[q.answer.correct]);
        let m;
        if ((m = t.match(/האם (\d+) מתחלק ב-(\d)/))) assert.equal(c.startsWith('כן'), +m[1] % +m[2] === 0, t);
        else if ((m = t.match(/האם (\d+) ÷ (\d) = (\d+)(?: ושארית (\d))?/))) { const [N, d, q2, r = 0] = m.slice(1).map((x) => +(x || 0)); assert.equal(c.startsWith('כן'), q2 * d + r === N && r < d, t); }
        else assert.fail('unparsed ' + t);
      }
    }
    assert.ok(seen.size >= 20, `${sub} L${L}: ${seen.size}`);
  }
});
