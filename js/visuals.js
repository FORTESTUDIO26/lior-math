// ציורים מתמטיים כמחרוזות HTML/SVG — פונקציות טהורות (עובדות גם ב-Node לבדיקות)

export const C = {
  blue: '#CDEEFF', lilac: '#E4D5FA', pink: '#FFD6E8', white: '#FFFFFF', black: '#000000',
  blueD: '#7CC8F2', lilacD: '#B89AF0', pinkD: '#FF8DBE', mint: '#A8E6CF', peach: '#FFD3A8',
};
const FILL_ON = '#C7A6F7';
const CHART_COLORS = ['#FF9EC8', '#8FD3F7', '#BFA2F5', '#9EE0C4', '#FFC994', '#F7A8E0'];

// ---------- עיצוב מספרים ----------
export function fmt(n) {
  const s = String(n);
  if (Math.abs(n) < 10000) return s;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
export const M = (s) => `<span class="m" dir="ltr">${s}</span>`;
export const F = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
export const MX = (w, n, d) => (n === 0 ? `${w}` : w === 0 ? F(n, d) : `<span class="mx">${w}${F(n, d)}</span>`);
export const OP = { '+': '+', '-': '−', '*': '×', '/': '÷' };
export const box = () => `<span class="qbox">?</span>`;

// ---------- עיגול שברים ----------
export function pie(parts, shaded = [], opt = {}) {
  const size = opt.size || 150, r = size / 2 - 6, cx = size / 2, cy = size / 2;
  const on = new Set(shaded);
  const inter = opt.interactive ? ' interactive' : '';
  let s = `<svg class="pie${inter}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="עיגול מחולק ל-${parts} חלקים">`;
  if (parts === 1) {
    s += `<circle class="part${on.has(0) ? ' on' : ''}" data-part="0" cx="${cx}" cy="${cy}" r="${r}" fill="${on.has(0) ? FILL_ON : '#fff'}" stroke="#000" stroke-width="2"/>`;
  } else {
    for (let i = 0; i < parts; i++) {
      const a0 = (i / parts) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const large = 1 / parts > 0.5 ? 1 : 0;
      s += `<path class="part${on.has(i) ? ' on' : ''}" data-part="${i}" d="M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z" fill="${on.has(i) ? FILL_ON : '#fff'}" stroke="#000" stroke-width="2" stroke-linejoin="round"/>`;
    }
  }
  return s + '</svg>';
}

// ---------- מלבן שברים ----------
export function fbar(parts, shaded = [], opt = {}) {
  const w = opt.width || 280, h = opt.height || 56;
  const on = new Set(shaded);
  const inter = opt.interactive ? ' interactive' : '';
  const fill = opt.fill || FILL_ON;
  let s = `<svg class="fbar${inter}" viewBox="-2 -2 ${w + 4} ${h + 4}" width="${w}" height="${h}" role="img" aria-label="מלבן מחולק ל-${parts} חלקים">`;
  const pw = w / parts;
  for (let i = 0; i < parts; i++) {
    s += `<rect class="part${on.has(i) ? ' on' : ''}" data-part="${i}" x="${(i * pw).toFixed(2)}" y="0" width="${pw.toFixed(2)}" height="${h}" fill="${on.has(i) ? fill : '#fff'}" stroke="#000" stroke-width="2"/>`;
  }
  return s + '</svg>';
}

// ---------- ייצוג מספר מעורב ----------
export function mixedPics(w, n, d, kind = 'pie') {
  let s = '<div class="pics" dir="ltr">';
  for (let i = 0; i < w; i++) s += kind === 'pie' ? pie(d, [...Array(d).keys()], { size: 86 }) : fbar(d, [...Array(d).keys()], { width: 150, height: 36 });
  if (n > 0) s += kind === 'pie' ? pie(d, [...Array(n).keys()], { size: 86 }) : fbar(d, [...Array(n).keys()], { width: 150, height: 36 });
  return s + '</div>';
}

// ---------- ישר מספרים ----------
// max = מספר שלמים, div = חלוקה בכל שלם, mark = אינדקס שנתה מסומנת
export function numberLine({ max = 1, div = 4, mark = null, interactive = false, labels = 'wholes', labelTicks = [] } = {}) {
  const W = 320, pad = 22, H = 92, y = 46;
  const total = max * div, step = (W - 2 * pad) / total;
  let s = `<svg class="nline${interactive ? ' interactive' : ''}" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W * 1.3}px" role="img" aria-label="ישר מספרים">`;
  s += `<line x1="${pad - 10}" y1="${y}" x2="${W - pad + 10}" y2="${y}" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>`;
  for (let i = 0; i <= total; i++) {
    const x = pad + i * step, whole = i % div === 0;
    s += `<line x1="${x}" y1="${y - (whole ? 13 : 8)}" x2="${x}" y2="${y + (whole ? 13 : 8)}" stroke="#000" stroke-width="${whole ? 2.5 : 1.6}"/>`;
    if (whole) s += `<text x="${x}" y="${y + 34}" text-anchor="middle" font-size="17" font-weight="700" fill="#000">${i / div}</text>`;
    else if (labelTicks.includes(i)) s += `<text x="${x}" y="${y + 32}" text-anchor="middle" font-size="12" fill="#000">${i % div}/${div}</text>`;
  }
  if (interactive) {
    for (let i = 0; i <= total; i++) {
      const x = pad + i * step;
      s += `<rect class="tick-hit" data-tick="${i}" x="${x - step / 2}" y="${y - 30}" width="${step}" height="56" fill="transparent"/>`;
    }
  }
  if (mark !== null && mark !== undefined) {
    const x = pad + mark * step;
    s += `<g class="nl-mark"><circle cx="${x}" cy="${y}" r="9" fill="${C.pinkD}" stroke="#000" stroke-width="2"/><path d="M${x},${y - 14} l-7,-12 h14 z" fill="${C.lilacD}" stroke="#000" stroke-width="1.5"/></g>`;
  }
  return s + '</svg>';
}

// ---------- מרובעים ----------
const HEB = ['א', 'ב', 'ג', 'ד'];
export function quad({ pts, rightAngles = [], equal = [], interactive = false, labels = true, highlight = [], size = 240 }) {
  // pts: 4 נקודות [x,y] בתוך תיבה 0..200
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs) - 30, minY = Math.min(...ys) - 30, maxX = Math.max(...xs) + 30, maxY = Math.max(...ys) + 30;
  const vb = `${minX.toFixed(1)} ${minY.toFixed(1)} ${(maxX - minX).toFixed(1)} ${(maxY - minY).toFixed(1)}`;
  let s = `<svg class="quad${interactive ? ' interactive' : ''}" viewBox="${vb}" width="${size}" height="${size}" role="img" aria-label="מרובע">`;
  s += `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${C.blue}" stroke="none"/>`;
  // סימון זווית ישרה
  for (const v of rightAngles) {
    const P = pts[v], A = pts[(v + 1) % 4], B = pts[(v + 3) % 4];
    const u = norm([A[0] - P[0], A[1] - P[1]], 14), w = norm([B[0] - P[0], B[1] - P[1]], 14);
    s += `<path d="M${P[0] + u[0]},${P[1] + u[1]} L${P[0] + u[0] + w[0]},${P[1] + u[1] + w[1]} L${P[0] + w[0]},${P[1] + w[1]}" fill="none" stroke="#000" stroke-width="1.6"/>`;
  }
  // צלעות
  for (let i = 0; i < 4; i++) {
    const A = pts[i], B = pts[(i + 1) % 4];
    const hl = highlight.includes(i);
    s += `<line class="side${hl ? ' on' : ''}" data-side="${i}" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${hl ? C.pinkD : '#000'}" stroke-width="${hl ? 7 : 3}" stroke-linecap="round"/>`;
    if (interactive) s += `<line class="side-hit" data-side="${i}" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="transparent" stroke-width="26" stroke-linecap="round"/>`;
  }
  // סימוני צלעות שוות
  equal.forEach((grp, gi) => {
    for (const i of grp) {
      const A = pts[i], B = pts[(i + 1) % 4];
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      const d = norm([B[0] - A[0], B[1] - A[1]], 1), nrm = [-d[1] * 7, d[0] * 7];
      for (let k = 0; k <= gi; k++) {
        const off = (k - gi / 2) * 5;
        const cx = mx + d[0] * off, cy = my + d[1] * off;
        s += `<line x1="${cx - nrm[0]}" y1="${cy - nrm[1]}" x2="${cx + nrm[0]}" y2="${cy + nrm[1]}" stroke="#000" stroke-width="1.8" pointer-events="none"/>`;
      }
    }
  });
  if (labels) {
    const cx = xs.reduce((a, b) => a + b) / 4, cy = ys.reduce((a, b) => a + b) / 4;
    pts.forEach((p, i) => {
      const d = norm([p[0] - cx, p[1] - cy], 17);
      s += `<text x="${p[0] + d[0]}" y="${p[1] + d[1] + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#000" pointer-events="none">${HEB[i]}</text>`;
    });
  }
  return s + '</svg>';
}
export const sideName = (i) => HEB[i] + HEB[(i + 1) % 4];
function norm(v, len) {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [(v[0] / l) * len, (v[1] / l) * len];
}

// שני קטעים (מקבילים / מאונכים / אחר)
export function twoLines(kind, rot = 0) {
  let segs;
  if (kind === 'parallel') segs = [[[20, 40], [180, 40]], [[30, 110], [190, 110]]];
  else if (kind === 'perp') segs = [[[30, 140], [180, 140]], [[90, 20], [90, 140]]];
  else segs = [[[20, 50], [180, 70]], [[30, 140], [170, 100]]];
  const rotp = (p) => {
    const a = (rot * Math.PI) / 180, cx = 100, cy = 85;
    const x = p[0] - cx, y = p[1] - cy;
    return [+(cx + x * Math.cos(a) - y * Math.sin(a)).toFixed(1), +(cy + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)];
  };
  let s = `<svg viewBox="-10 -20 220 210" width="190" height="180" role="img" aria-label="שני קווים">`;
  segs.forEach((sg, i) => {
    const [A, B] = sg.map(rotp);
    s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${i ? '#B46AE8' : '#FF5FA2'}" stroke-width="5" stroke-linecap="round"/>`;
  });
  if (kind === 'perp') {
    const P = rotp([90, 140]), u = norm(sub(rotp([110, 140]), P), 14), w = norm(sub(rotp([90, 120]), P), 14);
    s += `<path d="M${P[0] + u[0]},${P[1] + u[1]} L${P[0] + u[0] + w[0]},${P[1] + u[1] + w[1]} L${P[0] + w[0]},${P[1] + w[1]}" fill="none" stroke="#000" stroke-width="1.6"/>`;
  }
  return s + '</svg>';
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];

// ---------- מלבן עם מידות / רשת ----------
export function rectFig(w, h, { unit = 'ס"מ', grid = false, mode = 'none', square = false, labelW = null, labelH = null } = {}) {
  const maxPx = 220, sc = Math.min(maxPx / w, 150 / h, grid ? 26 : 40);
  const pw = w * sc, ph = h * sc, ox = 44, oy = 18;
  const W = pw + ox + 22, H = ph + oy + 42;
  let s = `<svg class="rectfig" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" width="${Math.min(W, 330).toFixed(0)}" role="img" aria-label="מלבן">`;
  s += `<rect class="area-fill" x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="${mode === 'area' ? FILL_ON : C.blue}"/>`;
  if (grid) {
    for (let i = 1; i < w; i++) s += `<line x1="${ox + i * sc}" y1="${oy}" x2="${ox + i * sc}" y2="${oy + ph}" stroke="#7a7a9a" stroke-width="1" stroke-dasharray="${mode === 'area' ? '0' : '3 3'}"/>`;
    for (let j = 1; j < h; j++) s += `<line x1="${ox}" y1="${oy + j * sc}" x2="${ox + pw}" y2="${oy + j * sc}" stroke="#7a7a9a" stroke-width="1" stroke-dasharray="${mode === 'area' ? '0' : '3 3'}"/>`;
  }
  s += `<rect class="perim-line" x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="none" stroke="${mode === 'perim' ? '#FF4F9A' : '#000'}" stroke-width="${mode === 'perim' ? 7 : 3}" stroke-linejoin="round"/>`;
  if (!grid || labelW !== null) {
    s += `<text x="${ox + pw / 2}" y="${oy + ph + 30}" text-anchor="middle" font-size="17" font-weight="700" fill="#000" direction="rtl">${labelW ?? w + ' ' + unit}</text>`;
    s += `<text x="${ox - 8}" y="${oy + ph / 2 + 6}" text-anchor="end" font-size="17" font-weight="700" fill="#000" direction="rtl">${labelH ?? h + ' ' + unit}</text>`;
  }
  return s + '</svg>';
}

// ---------- דיאגרמת עמודות ----------
export function barChart({ title, yLabel, xLabel, cats, values, step, max, missing = -1, interactive = false, chosen = null, focus = [], guides = [], axisHl = false }) {
  const W = 340, H = 270, L = 46, R = 12, T = 34, B = 58;
  const pw = W - L - R, ph = H - T - B;
  const n = cats.length, slot = pw / n, bw = Math.min(42, slot * 0.6);
  const y = (v) => T + ph - (v / max) * ph;
  let s = `<svg class="chart${interactive ? ' interactive' : ''}" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:440px" role="img" aria-label="דיאגרמת עמודות: ${title}">`;
  s += `<text x="${W / 2}" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="#000" direction="rtl">${title}</text>`;
  for (let v = 0; v <= max; v += step) {
    s += `<line x1="${L}" y1="${y(v)}" x2="${W - R}" y2="${y(v)}" stroke="${v === 0 ? '#000' : '#d9d0ea'}" stroke-width="${v === 0 ? 2 : 1}"/>`;
    s += `${axisHl && v > 0 && v <= 2 * step ? `<rect x="${L - 30}" y="${y(v) - 8}" width="26" height="16" rx="5" fill="#FFD6E8"/>` : ''}<text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="${axisHl ? 13 : 11.5}" font-weight="${axisHl ? 800 : 400}" fill="#000">${v}</text>`;
  }
  s += `<line x1="${L}" y1="${T - 4}" x2="${L}" y2="${T + ph}" stroke="#000" stroke-width="2"/>`;
  cats.forEach((c, i) => {
    const cx = L + slot * i + slot / 2;
    if (i === missing) {
      if (chosen !== null && chosen !== undefined && chosen > 0) {
        s += `<rect x="${cx - bw / 2}" y="${y(chosen)}" width="${bw}" height="${(chosen / max) * ph}" fill="${CHART_COLORS[i % 6]}" stroke="#000" stroke-width="1.5" rx="3" class="chosen-bar"/>`;
      } else {
        s += `<text x="${cx}" y="${T + ph - 8}" text-anchor="middle" font-size="22" font-weight="800" fill="#000">?</text>`;
      }
      if (interactive) {
        for (let v = step; v <= max; v += step) {
          s += `<rect class="bar-hit" data-val="${v}" x="${cx - slot / 2}" y="${y(v) - (ph / (max / step)) / 2}" width="${slot}" height="${ph / (max / step)}" fill="transparent"/>`;
        }
        s += `<rect x="${cx - slot / 2 + 2}" y="${T}" width="${slot - 4}" height="${ph}" fill="none" stroke="#FF8DBE" stroke-width="2" stroke-dasharray="5 4" rx="6" pointer-events="none"/>`;
      }
    } else {
      const dim = focus.length && !focus.includes(i);
      s += `<rect x="${cx - bw / 2}" y="${y(values[i])}" width="${bw}" height="${(values[i] / max) * ph}" fill="${CHART_COLORS[i % 6]}" stroke="#000" stroke-width="${focus.includes(i) ? 3 : 1.5}" rx="3" opacity="${dim ? 0.3 : 1}"/>`;
      if (guides.includes(i)) s += `<line x1="${L}" y1="${y(values[i])}" x2="${cx - bw / 2}" y2="${y(values[i])}" stroke="#FF4F9A" stroke-width="2" stroke-dasharray="4 3"/><text x="${cx}" y="${y(values[i]) - 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#000">${values[i]}</text>`;
    }
    s += `<text x="${cx}" y="${T + ph + 18}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#000" direction="rtl">${c}</text>`;
  });
  if (xLabel) s += `<text x="${L + pw / 2}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#000" direction="rtl">${xLabel}</text>`;
  if (yLabel) s += `<text x="12" y="${T + ph / 2}" text-anchor="middle" font-size="12" fill="#000" direction="rtl" transform="rotate(-90 12 ${T + ph / 2})">${yLabel}</text>`;
  return s + '</svg>';
}

// ---------- כתיבה במאונך ----------
function gridHTML(cols, rows, cls = '') {
  // rows: [{cells:[{t, cls}], cls}] — cells מיושרות לימין לפי cols
  let h = `<div class="vgrid ${cls}" dir="ltr" style="grid-template-columns:repeat(${cols},1.25em)">`;
  for (const r of rows) {
    const pad = cols - r.cells.length;
    for (let i = 0; i < pad; i++) h += `<span class="vc ${r.cls || ''}"></span>`;
    for (const c of r.cells) h += `<span class="vc ${r.cls || ''} ${c.cls || ''}">${c.t ?? ''}</span>`;
  }
  return h + '</div>';
}
const digs = (n) => String(n).split('');

export function vMul(a, b) {
  const res = a * b, bs = digs(b);
  const cols = Math.max(String(res).length, String(a).length, String(b).length) + 1;
  const rows = [];
  if (bs.length === 1) {
    const ad = digs(a).map(Number).reverse(); let carry = 0; const carries = [];
    for (let i = 0; i < ad.length; i++) { const p = ad[i] * b + carry; carry = Math.floor(p / 10); carries.push(carry); }
    // המספר שהעברנו נכתב קטן מעל העמודה הבאה
    const crow = [];
    for (let i = ad.length - 1; i >= 0; i--) crow.push({ t: i >= 1 && carries[i - 1] ? carries[i - 1] : '', cls: 'carry' });
    rows.push({ cells: crow, cls: 'carry-row' });
    rows.push({ cells: digs(a).map((t) => ({ t })) });
    rows.push({ cells: [{ t: '×', cls: 'op' }, ...bs.map((t) => ({ t }))], cls: 'uline' });
    rows.push({ cells: digs(res).map((t) => ({ t, cls: 'res' })) });
    return gridHTML(cols, fixUnderline(rows, cols));
  }
  const p1 = a * Number(bs[1]), p2 = a * Number(bs[0]) * 10;
  rows.push({ cells: digs(a).map((t) => ({ t })) });
  rows.push({ cells: [{ t: '×', cls: 'op' }, ...bs.map((t) => ({ t }))], cls: 'uline' });
  rows.push({ cells: digs(p1).map((t) => ({ t, cls: 'part1' })) });
  const p2d = digs(p2);
  rows.push({ cells: [{ t: '+', cls: 'op' }, ...p2d.map((t, i) => ({ t, cls: i === p2d.length - 1 ? 'zero' : 'part2' }))], cls: 'uline' });
  rows.push({ cells: digs(res).map((t) => ({ t, cls: 'res' })) });
  return gridHTML(cols, fixUnderline(rows, cols));
}
function fixUnderline(rows, cols) {
  // הקו התחתון לכל רוחב: מוסיפים תאים ריקים עם המחלקה
  return rows.map((r) => (r.cls && r.cls.includes('uline') ? { ...r, cells: [...Array(Math.max(0, cols - r.cells.length)).fill({ t: '' }), ...r.cells] } : r));
}

export function vAddSub(a, b, op) {
  const res = op === '+' ? a + b : a - b;
  const cols = Math.max(String(a).length, String(b).length, String(res).length) + 1;
  const rows = [];
  if (op === '+') {
    const ad = digs(a).map(Number).reverse(), bd = digs(b).map(Number).reverse();
    let carry = 0; const carries = {};
    for (let i = 0; i < Math.max(ad.length, bd.length); i++) { const s = (ad[i] || 0) + (bd[i] || 0) + carry; carry = s >= 10 ? 1 : 0; if (carry) carries[i + 1] = 1; }
    const len = String(res).length; const crow = [];
    for (let i = len - 1; i >= 0; i--) crow.push({ t: carries[i] ? '1' : '', cls: 'carry' });
    rows.push({ cells: crow, cls: 'carry-row' });
  }
  rows.push({ cells: digs(a).map((t) => ({ t })) });
  rows.push({ cells: [{ t: op === '+' ? '+' : '−', cls: 'op' }, ...digs(b).map((t) => ({ t }))], cls: 'uline' });
  rows.push({ cells: digs(res).map((t) => ({ t, cls: 'res' })) });
  return gridHTML(cols, fixUnderline(rows, cols));
}

export function divSteps(N, d) {
  const ds = digs(N).map(Number); const steps = []; let cur = 0, started = false, q = '';
  for (let i = 0; i < ds.length; i++) {
    cur = cur * 10 + ds[i];
    if (!started && cur < d && i < ds.length - 1) continue;
    started = true;
    const qd = Math.floor(cur / d);
    steps.push({ col: i, cur, qd, prod: qd * d, rem: cur - qd * d });
    q += qd; cur = cur - qd * d;
  }
  return { steps, q: Number(q), rem: cur };
}

export function longDiv(N, d, upto = Infinity) {
  const ds = digs(N), n = ds.length, { steps } = divSteps(N, d);
  const dl = String(d).length;
  const cols = dl + 1 + n; // divisor cells + bracket + digits
  const C0 = dl + 1; // index of first dividend digit
  const cell = (row, col, t, cls = '') => ({ row, col, t, cls });
  const cells = []; let row = 1;
  steps.forEach((st, k) => { if (k < upto) cells.push(cell(1, C0 + st.col, st.qd, 'res')); });
  row = 2;
  digs(d).forEach((t, i) => cells.push(cell(row, i, t, 'divisor')));
  cells.push(cell(row, dl, ')', 'bracket'));
  ds.forEach((t, i) => cells.push(cell(row, C0 + i, t, 'roof')));
  row = 3;
  steps.forEach((st, k) => {
    if (k >= upto) return;
    const cs = digs(st.cur);
    if (k > 0) { cs.forEach((t, j) => cells.push(cell(row, C0 + st.col - cs.length + 1 + j, t, j === cs.length - 1 ? 'brought' : ''))); row++; }
    const ps = digs(st.prod);
    const startCol = C0 + st.col - cs.length + 1;
    cells.push(cell(row, startCol - 1, '−', 'op'));
    for (let c = startCol; c <= C0 + st.col; c++) {
      const j = c - (C0 + st.col - ps.length + 1);
      cells.push(cell(row, c, j >= 0 ? ps[j] : '', 'uline'));
    }
    row++;
    if (k === steps.length - 1 || k === upto - 1) {
      cells.push(cell(row, C0 + st.col, st.rem, k === steps.length - 1 ? 'remfinal' : ''));
      row++;
    }
  });
  let h = `<div class="vgrid ldiv" dir="ltr" style="grid-template-columns:repeat(${cols},1.25em)">`;
  for (const c of cells) h += `<span class="vc ${c.cls}" style="grid-row:${c.row};grid-column:${c.col + 1}">${c.t}</span>`;
  return h + '</div>';
}

export function shortDiv(N, d) {
  const ds = digs(N), { steps } = divSteps(N, d);
  const cols = 2 + ds.length; const C0 = 2;
  const byCol = {}; steps.forEach((s) => (byCol[s.col] = s));
  let h = `<div class="vgrid sdiv" dir="ltr" style="grid-template-columns:repeat(${cols},1.5em)">`;
  steps.forEach((s) => (h += `<span class="vc res" style="grid-row:1;grid-column:${C0 + s.col + 1}">${s.qd}</span>`));
  h += `<span class="vc divisor" style="grid-row:2;grid-column:1">${d}</span><span class="vc bracket" style="grid-row:2;grid-column:2">)</span>`;
  ds.forEach((t, i) => {
    const prev = byCol[i - 1];
    const carry = prev && prev.rem > 0 ? `<sup class="sc">${prev.rem}</sup>` : '';
    h += `<span class="vc roof" style="grid-row:2;grid-column:${C0 + i + 1}">${carry}${t}</span>`;
  });
  return h + '</div>';
}
