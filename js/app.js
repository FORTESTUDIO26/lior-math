// אלופי החשבון — אפליקציה ראשית
import { TOPICS, BONUS, CHALLENGE, SUBS, makeRound, makeExam, checkAnswer, generate, exprStr, evalSteps } from './gen.js';
import { LEARN } from './content.js';
import { M, F, MX, pie, fbar, numberLine, quad, rectFig, barChart, twoLines, sideName } from './visuals.js';
import { hydrateVert, vertSlot } from './vertical.js';
import { medalSVG, sparkles, ribbonDivider } from './art.js';
import { THEMES, profiles, cur, theme, upsert, switchTo, removeProfile, cleanName, stateKey, examTime, startGx, setTitle, applyTheme, DEFAULT_TEST_DATE } from './profile.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app');
const LEVELS = { 1: { name: 'חימום', icon: '🌸' }, 2: { name: 'אימון', icon: '{E}' }, 3: { name: '{מוכנה|מוכן} למבחן', icon: '🏆' } };
const PRAISE = ['כל הכבוד {N}! {את|אתה} {אלופה|אלוף}! {E}', 'איזה ביצוע מושלם! 🏅', 'וואו, הצלחת! ⭐', '{את|אתה} ממש {משתפרת|משתפר}! 💜', 'עוד צעד קטן בדרך למדליה! 🥇', 'נחיתה מושלמת! ✨'];
const ENCOURAGE = ['כמעט! {בואי|בוא} ננסה שוב 💕', 'לא נורא, ככה לומדים! 🌸', '{בואי|בוא} נפתור את זה ביחד 💜', 'גם {אלופות|אלופים} {מתאמנות|מתאמנים}! {E}'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const TICONS = { challenge: '🧩', tricks: '🪄', mul: '✖️', ops: '➕', frac: '🍕', geo: '📐', chart: '📊' };
const temo = (t) => (cur()?.theme === 'gym' ? t.emoji : TICONS[t.id] || t.emoji);
const topicOf = (sub) => [...TOPICS, BONUS, CHALLENGE].find((t) => t.subs.includes(sub));

// =================== שמירה ===================
const KEY = () => stateKey(cur()?.id || 'p1');
const DEF = () => ({ stars: 0, correct: 0, answered: 0, subs: {}, medals: {}, review: [], exams: [], exam: null, lastExam: null, session: null, last: null, level: {}, rounds: 0, perfect: 0 });
let S;
function loadState() { try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY()) || '{}')); } catch { S = DEF(); } }
loadState();
const save = () => { if (!cur()) return; try { localStorage.setItem(KEY(), JSON.stringify(S)); } catch (e) { /* אחסון מלא */ } };
const subStat = (sub) => (S.subs[sub] ||= { learned: false, guided: 0, rounds: 0, best: 0, bestLevel: 0, last: null, ok: 0, total: 0 });
const levelOf = (sub) => S.level[sub] || 1;

// =================== צלילים ===================
let actx = null;
const soundOn = () => localStorage.getItem('lior-math-sound') !== 'off';
function sfx(kind) {
  if (!soundOn()) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const notes = kind === 'done' ? [523, 659, 784, 1047] : kind === 'medal' ? [784, 988, 1175, 1568] : [660, 880];
    notes.forEach((f, i) => {
      const t = actx.currentTime + i * 0.11, o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.start(t); o.stop(t + 0.4);
    });
  } catch { /* אין צליל — לא נורא */ }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#snd'); if (!b) return;
  localStorage.setItem('lior-math-sound', soundOn() ? 'off' : 'on');
  b.textContent = soundOn() ? '🔊' : '🔇'; toast(soundOn() ? '🔊 הצלילים פועלים' : '🔇 הצלילים כבויים'); b.setAttribute('aria-label', soundOn() ? 'השתקת צלילים' : 'הפעלת צלילים');
  if (soundOn()) sfx('good');
});

// =================== מדליות ===================
const MEDALS = [
  { id: 'ribbon', name: 'מדליית הסרט', icon: '{E}', tone: 'pink', desc: 'השלמת אימון ראשון', test: () => S.rounds >= 1 },
  { id: 'star', name: '{כוכבת|כוכב} החשבון', icon: '⭐', tone: 'lilac', desc: '10 תשובות נכונות', test: () => S.correct >= 10 },
  { id: 'bronze', name: 'מדליית ארד', icon: '🥉', tone: 'bronze', desc: 'השלמת שלושה אימונים', test: () => S.rounds >= 3 },
  { id: 'hoop', name: 'חישוק הקסם', icon: '⭕', tone: 'blue', desc: '50 תשובות נכונות', test: () => S.correct >= 50 },
  { id: 'clubs', name: 'אלות הדיוק', icon: '💯', tone: 'pink', desc: 'אימון "עכשיו {את|אתה} {האלופה|האלוף}" בלי אף טעות', test: () => S.perfect >= 1 },
  { id: 'ball', name: 'כדור האומץ', icon: '🔵', tone: 'blue', desc: 'סיום מבחן לדוגמה ראשון', test: () => S.exams.length >= 1 },
  { id: 'silver', name: 'מדליית כסף', icon: '🥈', tone: 'silver', desc: 'השלמת אימון בכל אחד מ-5 הנושאים', test: () => TOPICS.every((t) => t.subs.some((s) => subStat(s).rounds > 0)) },
  { id: 'gold', name: 'מדליית זהב', icon: '🥇', tone: 'gold', desc: 'ציון 85 ומעלה במבחן לדוגמה', test: () => S.exams.some((e) => e.score >= 85 && !e.short) },
  { id: 'trophy', name: 'גביע {האלופה|האלוף}', icon: '🏆', tone: 'gold', desc: 'שליטה בכל הנושאים: 80% ומעלה ב"עכשיו {את|אתה} {האלופה|האלוף}" בכל תת-נושא', test: () => Object.keys(SUBS).every((s) => mastered(s)) },
];
// שמות וסמלים של מדליות לפי העיצוב שנבחר
for (const m of MEDALS) { const base = { name: m.name, icon: m.icon }; Object.defineProperty(m, 'name', { get: () => theme().medals[m.id]?.[0] ?? base.name }); Object.defineProperty(m, 'icon', { get: () => theme().medals[m.id]?.[1] ?? base.icon }); }
const mastered = (sub) => subStat(sub).best >= 80 && subStat(sub).bestLevel >= 2;
function checkMedals() {
  const fresh = [];
  for (const m of MEDALS) if (!S.medals[m.id] && m.test()) { S.medals[m.id] = new Date().toISOString(); fresh.push(m); }
  if (fresh.length) { save(); setTimeout(() => medalPopup(fresh[0]), 600); }
}
function medalPopup(m) {
  confetti(200); sfx('medal');
  const d = document.createElement('div');
  d.className = 'modal-back show'; d.innerHTML = `<div class="modal medal-modal" role="dialog" aria-label="מדליה חדשה">${medalSVG(m.tone, m.icon, 110)}<h2>מדליה חדשה! 🎉</h2><h3>${m.name}</h3><p>${m.desc}</p><button class="btn primary big">יש! 💖</button></div>`;
  document.body.appendChild(d);
  d.querySelector('button').onclick = () => d.remove();
}

// =================== התקדמות והמלצה ===================
function subProgress(sub) {
  const s = subStat(sub); let p = 0;
  if (s.learned) p += 10; if (s.guided > 0) p += 20; if (s.rounds > 0) p += 30; if (mastered(sub)) p += 40; else p += Math.min(35, Math.round((s.best / 100) * 35));
  return Math.min(100, p);
}
const allSubs = () => TOPICS.flatMap((t) => t.subs);
const overall = () => Math.round(allSubs().reduce((a, s) => a + subProgress(s), 0) / allSubs().length);
function recommend() {
  const subs = allSubs();
  const weak = subs.filter((s) => subStat(s).rounds > 0 && subStat(s).last !== null && subStat(s).last < 70).sort((a, b) => subStat(a).last - subStat(b).last);
  if (weak.length) return { sub: weak[0], why: 'בפעם הקודמת היה פה קצת קשה — {בואי|בוא} נחזק!' };
  const fresh = subs.find((s) => subStat(s).rounds === 0);
  if (fresh) return { sub: fresh, why: subStat(fresh).learned ? 'כבר למדת — הגיע הזמן להתאמן!' : 'נושא חדש שמחכה לך!' };
  const notM = subs.find((s) => !mastered(s));
  if (notM) return { sub: notM, why: 'עוד קצת אימון {ותגיעי|ותגיע} לשליטה מלאה!' };
  return { sub: null, why: '{שלטת|שלטת} בכל הנושאים! {נסי|נסה} מבחן לדוגמה 🏆' };
}

// =================== ניתוב ===================
const routes = [];
const route = (re, fn) => routes.push([re, fn]);
function go(h) { if (location.hash === h) render(); else location.hash = h; }
window.addEventListener('hashchange', render);
new MutationObserver(() => hydrateVert(app)).observe(app, { childList: true, subtree: true });
function render() {
  let h = location.hash || '#/';
  closeTable(false);
  if (!cur() && !/^#\/welcome/.test(h)) h = '#/welcome';
  for (const [re, fn] of routes) { const m = h.match(re); if (m) { window.scrollTo(0, 0); fn(...m.slice(1)); app.focus({ preventScroll: true }); return; } }
  go('#/');
}
function setLast(label) { S.last = { hash: location.hash, label }; save(); }
const topbar = (title, back = '#/') => `<header class="topbar"><a class="btn ghost back" href="${back}" aria-label="חזרה">→</a><h1 class="tb-title">${title}</h1><button class="btn ghost tb-table" id="fab" type="button" aria-label="לוח הכפל שלי">🔢</button><a class="btn ghost home" href="#/" aria-label="לתפריט הראשי">🏠</a></header>`;

// =================== מסך פתיחה ופרופילים ===================
const AV = { f: '👧', m: '👦' };
route(/^#\/welcome(?:\/(new|edit))?$/, (mode) => profileForm(mode === 'edit' ? cur() : null));
function profileForm(edit) {
  const isFirst = !profiles().length;
  const f = edit ? { ...edit } : { name: '', g: null, theme: null, date: DEFAULT_TEST_DATE };
  setTitle('אלופי החשבון 🏆 · כיתה ה׳');
  const draw = (err = '') => {
    app.innerHTML = `${isFirst ? '' : topbar(edit ? '⚙️ שינוי שם ועיצוב' : '➕ ילד או ילדה חדשים', '#/profile')}
    <div class="welcome">
      <div class="class-banner" role="note"><span class="cb-ico">🏆</span><span>אפליקציה לתלמידי ותלמידות<br><b>כיתה ה׳1 האלופים</b></span><span class="cb-ico">🏆</span></div>
      <section class="w-hero">${(THEMES[f.theme] || THEMES.gym).hero('leap')}
        <h1>${edit ? 'הפרטים של ' + f.name : 'ברוכים הבאים לאלופי החשבון! 🏆'}</h1>
        <p class="lead">תרגול לקראת המבחן במתמטיקה · כיתה ה׳</p></section>
      <form class="card wf" id="wf" novalidate>
        <div><label class="ttl" for="wname">איך קוראים לך?</label><input id="wname" class="name-inp" maxlength="18" autocomplete="off" value="${String(f.name).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}" placeholder="השם שלי"></div>
        <div><span class="ttl">איך לפנות אליך?</span><div class="seg" role="radiogroup">
          <button type="button" class="opt ${f.g === 'f' ? 'on' : ''}" data-g="f" role="radio" aria-checked="${f.g === 'f'}"><span class="big">👧</span>בת<small>"בואי נתרגל, את אלופה!"</small></button>
          <button type="button" class="opt ${f.g === 'm' ? 'on' : ''}" data-g="m" role="radio" aria-checked="${f.g === 'm'}"><span class="big">👦</span>בן<small>"בוא נתרגל, אתה אלוף!"</small></button></div></div>
        <div><span class="ttl">איזה עיצוב הכי מתאים לך?</span><div class="themes" role="radiogroup">
          ${Object.entries(THEMES).map(([id, t]) => `<button type="button" class="opt th-opt ${f.theme === id ? 'on' : ''}" data-t="${id}" role="radio" aria-checked="${f.theme === id}">${t.hero('')}<span>${t.emoji} ${t.name}</span><span class="sw" data-theme="${id}"><i></i><i></i><i></i></span></button>`).join('')}</div></div>
        <div><label class="ttl" for="wdate">מתי המבחן?</label><div class="date-row">
          <input type="date" id="wdate" class="date-inp" value="${f.date || ''}" ${f.date ? '' : 'disabled'}>
          <label class="chk"><input type="checkbox" id="nodate" ${f.date ? '' : 'checked'}> עוד אין מועד</label></div>
          <small>נציג ספירה לאחור עד המבחן. אפשר לשנות בכל זמן.</small></div>
        ${err ? `<div class="w-err" role="alert">${err}</div>` : ''}
        <button class="btn primary big wide" type="submit">${edit ? 'שמירה ✔' : 'יאללה, מתחילים! ✨'}</button>
        <small class="center">הכול נשמר רק במכשיר הזה. בלי הרשמה ובלי איסוף מידע.</small>
      </form></div>`;
    $$('.sw', app).forEach((el) => { const t = el.dataset.theme; el.querySelectorAll('i').forEach((i, k) => { const v = { gym: ['#CDEEFF', '#E4D5FA', '#FFD6E8'], soccer: ['#CDEEFF', '#D4F5DC', '#FFF1B8'], space: ['#DCE3FF', '#E9DDFF', '#FFE9C7'], ocean: ['#CDEEFF', '#CFF4EE', '#FFE0D2'] }[t][k]; i.style.background = v; }); });
    const nm = $('#wname'); nm.oninput = () => { f.name = nm.value; };
    $$('[data-g]', app).forEach((b) => (b.onclick = () => { f.g = b.dataset.g; f.name = nm.value; draw(); }));
    $$('[data-t]', app).forEach((b) => (b.onclick = () => { f.theme = b.dataset.t; f.name = nm.value; applyTheme(f.theme); draw(); }));
    $('#nodate').onchange = (e) => { f.name = nm.value; f.date = e.target.checked ? '' : (f.date || DEFAULT_TEST_DATE); draw(); };
    $('#wdate').onchange = (e) => { f.date = e.target.value; };
    $('#wf').onsubmit = (e) => {
      e.preventDefault(); f.name = cleanName(nm.value);
      if (!f.name) return draw('צריך לכתוב שם 🙂');
      if (!f.g) return draw('צריך לבחור איך לפנות אליך: בת או בן 🙂');
      if (!f.theme) return draw('צריך לבחור עיצוב 🙂');
      upsert(f); loadState(); go('#/');
    };
  };
  draw();
}
route(/^#\/profile$/, () => {
  setTitle('אלופי החשבון 🏆');
  const c = cur();
  app.innerHTML = `${topbar('👥 מי מתאמן היום?')}
  <section class="card"><h3>בחירת משתמש</h3><div class="who">
    ${profiles().map((p) => `<button class="who-btn ${c && p.id === c.id ? 'cur' : ''}" data-p="${p.id}"><span class="av ${p.theme}">${AV[p.g] || '🙂'}</span><span>${p.name}<small>${THEMES[p.theme]?.emoji || ''} ${THEMES[p.theme]?.name || ''}${c && p.id === c.id ? ' · עכשיו' : ''}</small></span></button>`).join('')}
  </div><a class="btn soft wide" href="#/welcome/new" style="margin-top:12px">➕ הוספת ילד או ילדה</a></section>
  ${c ? `<section class="card"><h3>${c.name}</h3><a class="btn soft" href="#/welcome/edit">⚙️ שינוי שם, לשון פנייה, עיצוב ומועד מבחן</a>
  <p><button class="btn link" id="delp">🗑️ מחיקת ${c.name} מהמכשיר הזה</button></p></section>` : ''}`;
  $$('[data-p]', app).forEach((b) => (b.onclick = () => { switchTo(b.dataset.p); loadState(); go('#/'); }));
  const d = $('#delp'); if (d) d.onclick = () => { if (confirm(`למחוק את ${c.name} ואת כל ההתקדמות שלו/שלה מהמכשיר? אי אפשר לבטל.`)) { removeProfile(c.id); loadState(); go(profiles().length ? '#/profile' : '#/welcome'); } };
});

// =================== מסך הבית ===================
route(/^#\/?$/, home);
function home() {
  setTitle('{N} {אלופת|אלוף} החשבון {E}');
  const rec = recommend(), prog = overall();
  const medals = MEDALS.filter((m) => S.medals[m.id]);
  const cards = [
    ...TOPICS.map((t) => ({ href: `#/topic/${t.id}`, emoji: temo(t), title: t.title, cls: t.cls, sub: `${Math.round(t.subs.reduce((a, s) => a + subProgress(s), 0) / t.subs.length)}%` })),
    { href: '#/topic/challenge', emoji: '🧩', title: 'שאלות אתגר', cls: 'pink', sub: `שאלות חשיבה · ${Math.round(CHALLENGE.subs.reduce((a, s) => a + subProgress(s), 0) / CHALLENGE.subs.length)}%` },
    { href: '#/topic/tricks', emoji: '🪄', title: 'טריקים', cls: 'lilac', sub: `בונוס · ${BONUS.subs.length} נושאים · ${Math.round(BONUS.subs.reduce((a, s) => a + subProgress(s), 0) / BONUS.subs.length)}%` },
    { href: '#/exam', emoji: '🏆', title: 'מבחן לדוגמה', cls: 'gold', sub: 'בלי הגבלת זמן' },
    { href: '#/review', emoji: '⭐', title: 'התרגילים שכדאי לי לחזק', cls: 'lilac', sub: S.review.length ? `${S.review.length} תרגילים מחכים` : 'עוד אין — מעולה!' },
    { href: '#/achievements', emoji: '🥇', title: 'ההישגים שלי', cls: 'pink', sub: `${medals.length} מדליות · האימונים שלי` },
    { href: '#table', emoji: '🔢', title: 'לוח הכפל שלי', cls: 'blue', sub: 'תמיד כאן בשבילך', table: true },
    { href: '#/print', emoji: '🖨️', title: 'דף עבודה להדפסה', cls: 'pink', sub: 'תרגול על נייר + דף תשובות' },
  ];
  const go1 = S.last && S.last.hash !== '#/' && !/^#\/(exam\/results|welcome|profile)/.test(S.last.hash) ? { href: S.last.hash, t: '▶ להמשיך', s: S.last.label } : rec.sub ? { href: `#/go/${rec.sub}`, t: '✨ {בואי|בוא} נתרגל', s: SUBS[rec.sub].title } : { href: '#/exam', t: '🏆 למבחן לדוגמה', s: '' };
  app.innerHTML = `
  <div class="home-top"><button class="prof-chip snd-chip" id="snd" type="button" aria-label="${soundOn() ? 'השתקת צלילים' : 'הפעלת צלילים'}">${soundOn() ? '🔊' : '🔇'}</button><button class="prof-chip" type="button" data-table="1" aria-label="לוח הכפל שלי">🔢 לוח הכפל</button><a class="prof-chip" href="#/profile" aria-label="החלפת משתמש והגדרות"><span>${AV[cur().g]}</span> {N}</a></div>
  <div class="class-banner" role="note"><span class="cb-ico">🏆</span><span>אפליקציה לתלמידי ותלמידות<br><b>כיתה ה׳1 האלופים</b></span><span class="cb-ico">🏆</span></div>
  <section class="hero">
    ${sparkles()}
    <div class="hero-art">${theme().hero('leap')}</div>
    <div class="hero-text">
      <h1>היי {N}, {אלופה|אלוף} שלי! {E}</h1>
      <p class="lead">{מוכנה|מוכן} לאימון של היום?</p>
    </div>
  </section>
  <div id="countdown"></div>
  <a class="btn primary big wide go1" href="${go1.href}">${go1.t}${go1.s ? ` <small>${go1.s}</small>` : ''}</a>
  <div class="mini-stats"><span>⭐ ${S.stars}</span><span>🏅 ${medals.length}</span><span>📈 ${prog}%</span></div>
  <section class="grid cards">
    ${cards.slice(0, TOPICS.length).concat(cards.filter((c) => c.href === '#/exam')).map((c) => `<a class="tcard ${c.cls}" href="${c.href}"><span class="tc-emoji">${c.emoji}</span><span class="tc-title">${c.title}</span><span class="tc-sub">${c.sub}</span></a>`).join('')}
  </section>
  <section class="mini-cards">
    ${cards.slice(TOPICS.length).filter((c) => c.href !== '#/exam' && !c.table).map((c) => `<a class="mcard ${c.cls}" href="${c.href}"><span class="tc-emoji">${c.emoji}</span><span><b>${c.title}</b><small>${c.sub}</small></span></a>`).join('')}
  </section>
  <details class="more-menu">
    <summary>⚙️ הגדרות</summary>
    <div class="foot">
      <a class="btn link" href="#/profile">שינוי שם ועיצוב · הוספת ילד או ילדה</a>
      <button class="btn link" id="reset">איפוס ההתקדמות של {N}</button>
      <p class="small">ההתקדמות נשמרת במכשיר הזה בלבד</p>
    </div>
  </details>`;
  $$('[data-table]').forEach((b) => (b.onclick = (e) => { e.preventDefault(); openTable(); }));
  $('#reset').onclick = () => { if (confirm('למחוק את כל ההתקדמות, הכוכבים והמדליות? אי אפשר לבטל.')) { S = DEF(); save(); render(); } };
  tickCountdown();
}
let cdTimer;
function tickCountdown() {
  clearInterval(cdTimer);
  const upd = () => {
    const el = $('#countdown'); if (!el) return clearInterval(cdTimer);
    const ET = examTime(); if (!ET) { el.innerHTML = ''; return clearInterval(cdTimer); }
    const now = Date.now(), diff = ET - now;
    if (diff <= 0) { el.innerHTML = now < ET + 864e5 ? '<div class="card countdown today-exam">היום המבחן! בהצלחה {אלופה|אלוף} {E}🏆</div>' : ''; return; }
    const d = Math.floor(diff / 864e5), h = Math.floor((diff % 864e5) / 36e5), m = Math.floor((diff % 36e5) / 6e4);
    el.innerHTML = `<div class="card countdown"><span class="cd-label">עד המבחן (${cur().date.split('-').reverse().join('.')}):</span><div class="cd-nums" dir="rtl"><span><b>${d}</b><small>ימים</small></span><span><b>${h}</b><small>שעות</small></span><span><b>${m}</b><small>דקות</small></span></div></div>`;
  };
  upd(); cdTimer = setInterval(upd, 20000);
}

// =================== מסך נושא ===================
route(/^#\/topic\/(\w+)$/, (tid) => {
  const t = [...TOPICS, BONUS, CHALLENGE].find((x) => x.id === tid); if (!t) return go('#/');
  app.innerHTML = `${topbar(`${temo(t)} ${t.title}`)}
  ${t.note ? `<p class="intro bonus-note">${t.note}</p>` : t.bonus ? '<p class="intro bonus-note">🪄 <b>פרק בונוס.</b> הטריקים לא חלק מרשימת המורה ולא יופיעו במבחן — הם פשוט עוזרים לחשב מהר ובקלות.</p>' : ''}
  <p class="intro">{בחרי|בחר} נושא — ומתחילים לתרגל ✨</p>
  <section class="sublist">${t.subs.map((s, i) => { const st = subStat(s), p = subProgress(s); return `<a class="subcard ${t.cls}" href="#/go/${s}"><span class="sc-num">${i + 1}</span><span class="sc-body"><b>${SUBS[s].title}</b><span class="bar"><i style="width:${p}%"></i></span><small>${mastered(s) ? '🏆 {שולטת|שולט} בנושא!' : st.rounds ? `⭐ הציון הכי טוב: ${st.best}%` : st.learned ? '📖 למדת — אפשר להתאמן' : 'עוד לא התחלת'}</small></span><span class="sc-go">←</span></a>`; }).join('')}</section>`;
});

// =================== מסך תת-נושא ===================
route(/^#\/sub\/(\w+)$/, (sub) => go(SUBS[sub] ? `#/go/${sub}` : '#/'));
route(/^#\/go\/(\w+)$/, (sub) => startPractice({ sub, mode: 'play', level: levelOf(sub) }));

// =================== בואי נלמד ===================
route(/^#\/learn\/(\w+)$/, (sub) => {
  const L = LEARN[sub]; if (!L) return go('#/');
  setLast(`${SUBS[sub].title} – {בואי|בוא} נלמד`);
  app.innerHTML = `${topbar(`📖 ${SUBS[sub].title}`, `#/go/${sub}`)}
  <article class="card learn">
    <p class="big-intro">${L.intro}</p>
    <ul class="points">${L.points.map((p) => `<li>${p}</li>`).join('')}</ul>
  </article>
  ${L.demo ? `<article class="card demo"><h3>✨ {נסי|נסה} בעצמך</h3><div id="demo"></div></article>` : ''}
  ${L.example ? `<article class="card example"><h3>{E} דוגמה פתורה שלב אחר שלב</h3>${L.example}</article>` : ''}
  <div class="learn-next"><a class="btn primary big" href="#/go/${sub}">לתרגול ✏️</a></div>`;
  subStat(sub).learned = true; save();
  if (L.demo) DEMOS[L.demo]($('#demo'));
});

// =================== המחשות אינטראקטיביות ===================
const DEMOS = {
  fracplay(el) {
    let n = 4, on = new Set([0]), shape = 'pie';
    const draw = () => {
      el.innerHTML = `<p>{בחרי|בחר} לכמה חלקים לחלק, {ולחצי|ולחץ} על החלקים כדי לצבוע:</p>
      <div class="chips">${[2, 3, 4, 5, 6, 8, 10, 12].map((k) => `<button class="chip ${k === n ? 'on' : ''}" data-n="${k}">${k}</button>`).join('')}</div>
      <div class="chips"><button class="chip ${shape === 'pie' ? 'on' : ''}" data-s="pie">עיגול</button><button class="chip ${shape === 'bar' ? 'on' : ''}" data-s="bar">מלבן</button></div>
      <div class="demo-stage">${shape === 'pie' ? pie(n, [...on], { interactive: true, size: 190 }) : fbar(n, [...on], { interactive: true, width: 300, height: 70 })}<div class="demo-val">${M(F(on.size, n))}${on.size === n ? '<small>= שלם אחד!</small>' : `<small>חסר ${M(F(n - on.size, n))} לשלם</small>`}</div></div>`;
      $$('[data-n]', el).forEach((b) => (b.onclick = () => { n = +b.dataset.n; on = new Set([0]); draw(); }));
      $$('[data-s]', el).forEach((b) => (b.onclick = () => { shape = b.dataset.s; draw(); }));
      $$('.part', el).forEach((p) => (p.onclick = () => { const i = +p.dataset.part; on.has(i) ? on.delete(i) : on.add(i); draw(); }));
    };
    draw();
  },
  nlplay(el) {
    let d = 4, t = 1;
    const draw = () => {
      el.innerHTML = `<p>{בחרי|בחר} לכמה קפיצות לחלק כל שלם, {ולחצי|ולחץ} על הישר:</p><div class="chips">${[2, 3, 4, 5, 6, 8, 10].map((k) => `<button class="chip ${k === d ? 'on' : ''}" data-d="${k}">${k}</button>`).join('')}</div>
      <div class="demo-stage col">${numberLine({ max: 2, div: d, mark: t, interactive: true })}<div class="demo-val">${M(t % d === 0 ? String(t / d) : t > d ? MX(Math.floor(t / d), t % d, d) : F(t, d))}</div></div>`;
      $$('[data-d]', el).forEach((b) => (b.onclick = () => { d = +b.dataset.d; t = 1; draw(); }));
      $$('.tick-hit', el).forEach((h) => (h.onclick = () => { t = +h.dataset.tick; draw(); }));
    };
    draw();
  },
  expand(el) {
    let base = [1, 2], k = 2;
    const draw = () => {
      const [a, b] = base;
      el.innerHTML = `<p>הרחבת שבר: {כופלות|כופלים} מונה ומכנה באותו מספר. החלק הצבוע נשאר באותו גודל!</p>
      <div class="chips">${[[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]].map(([x, y]) => `<button class="chip ${x === a && y === b ? 'on' : ''}" data-b="${x},${y}">${M(F(x, y))}</button>`).join('')}</div>
      <div class="chips"><span>כפול:</span>${[1, 2, 3, 4].map((m) => `<button class="chip ${m === k ? 'on' : ''}" data-k="${m}">${m}</button>`).join('')}</div>
      <div class="demo-stage col">${fbar(b, [...Array(a).keys()], { width: 300, height: 44 })}${fbar(b * k, [...Array(a * k).keys()], { width: 300, height: 44 })}<div class="demo-val">${M(`${F(a, b)} = ${F(`${a}${k > 1 ? ' × ' + k : ''}`, `${b}${k > 1 ? ' × ' + k : ''}`)} = ${F(a * k, b * k)}`)}</div></div>`;
      $$('[data-b]', el).forEach((x) => (x.onclick = () => { base = x.dataset.b.split(',').map(Number); draw(); }));
      $$('[data-k]', el).forEach((x) => (x.onclick = () => { k = +x.dataset.k; draw(); }));
    };
    draw();
  },
  mixedplay(el) {
    let w = 2, n = 1, d = 3;
    const draw = () => {
      let pics = ''; for (let i = 0; i < w; i++) pics += pie(d, [...Array(d).keys()], { size: 80 }); pics += pie(d, [...Array(n).keys()], { size: 80 });
      el.innerHTML = `<div class="steppers"><label>שלמים <button class="chip" data-w="-1">−</button><b>${w}</b><button class="chip" data-w="1">+</button></label><label>חלקים <button class="chip" data-n="-1">−</button><b>${n}</b><button class="chip" data-n="1">+</button></label><label>מכנה <button class="chip" data-d="-1">−</button><b>${d}</b><button class="chip" data-d="1">+</button></label></div>
      <div class="pics" dir="ltr">${pics}</div><div class="demo-val">${M(n ? MX(w, n, d) : String(w))}</div>`;
      $$('[data-w]', el).forEach((b) => (b.onclick = () => { w = Math.max(0, Math.min(4, w + +b.dataset.w)); draw(); }));
      $$('[data-n]', el).forEach((b) => (b.onclick = () => { n = Math.max(0, Math.min(d - 1, n + +b.dataset.n)); draw(); }));
      $$('[data-d]', el).forEach((b) => (b.onclick = () => { d = Math.max(2, Math.min(8, d + +b.dataset.d)); n = Math.min(n, d - 1); draw(); }));
    };
    draw();
  },
  areaperim(el) {
    let w = 5, h = 3, mode = 'area';
    const draw = () => {
      el.innerHTML = `<div class="chips"><button class="chip ${mode === 'area' ? 'on' : ''}" data-m="area">🟪 שטח – צביעת הפנים</button><button class="chip ${mode === 'perim' ? 'on' : ''}" data-m="perim">🩷 היקף – המסגרת</button></div>
      <div class="steppers"><label>אורך <button class="chip" data-w="-1">−</button><b>${w}</b><button class="chip" data-w="1">+</button></label><label>רוחב <button class="chip" data-h="-1">−</button><b>${h}</b><button class="chip" data-h="1">+</button></label></div>
      <div class="demo-stage col">${rectFig(w, h, { grid: true, mode, labelW: `${w} ס״מ`, labelH: `${h} ס״מ` })}
      <div class="demo-val">${mode === 'area' ? `שטח = ${M(`${w} × ${h} = ${w * h}`)} סמ״ר <small>(${w * h} משבצות)</small>` : `היקף = ${M(`${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}`)} ס״מ`}</div></div>`;
      $$('[data-m]', el).forEach((b) => (b.onclick = () => { mode = b.dataset.m; draw(); }));
      $$('[data-w]', el).forEach((b) => (b.onclick = () => { w = Math.max(1, Math.min(9, w + +b.dataset.w)); draw(); }));
      $$('[data-h]', el).forEach((b) => (b.onclick = () => { h = Math.max(1, Math.min(6, h + +b.dataset.h)); draw(); }));
    };
    draw();
  },
  quadexplore(el) {
    const info = {
      square: { name: 'ריבוע', pts: [[0, 0], [130, 0], [130, 130], [0, 130]], props: ['4 צלעות שוות', '4 זוויות ישרות', '2 זוגות של צלעות מקבילות', 'הוא גם מלבן וגם מעוין!'] },
      rect: { name: 'מלבן', pts: [[0, 0], [190, 0], [190, 100], [0, 100]], props: ['4 זוויות ישרות', 'צלעות נגדיות שוות', '2 זוגות של צלעות מקבילות'] },
      rhombus: { name: 'מעוין', pts: [[0, 0], [120, 0], [180, 104], [60, 104]], props: ['4 צלעות שוות', 'צלעות נגדיות מקבילות', 'הזוויות לא חייבות להיות ישרות'] },
    };
    let k = 'square', ang = 0;
    const rotp = (pts) => { const a = (ang * Math.PI) / 180, cx = pts.reduce((s, p) => s + p[0], 0) / 4, cy = pts.reduce((s, p) => s + p[1], 0) / 4; return pts.map(([x, y]) => [+(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)).toFixed(1), +(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)).toFixed(1)]); };
    const draw = () => {
      const it = info[k], right = k === 'rhombus' ? [] : [0, 1, 2, 3], equal = k === 'rect' ? [[0, 2], [1, 3]] : [[0, 1, 2, 3]];
      el.innerHTML = `<div class="chips">${Object.keys(info).map((x) => `<button class="chip ${x === k ? 'on' : ''}" data-k="${x}">${info[x].name}</button>`).join('')}<button class="chip" data-r="1">↻ לסובב</button></div>
      <div class="demo-stage">${quad({ pts: rotp(it.pts), rightAngles: right, equal, size: 220 })}<ul class="props">${it.props.map((p) => `<li>✔ ${p}</li>`).join('')}</ul></div>
      <p class="note">{סובבי|סובב} את הצורה — התכונות לא משתנות! ∟ = זווית ישרה, קווקוו קטן = צלעות שוות.</p>`;
      $$('[data-k]', el).forEach((b) => (b.onclick = () => { k = b.dataset.k; draw(); }));
      $('[data-r]', el).onclick = () => { ang = (ang + 30) % 360; draw(); };
    };
    draw();
  },
  linesdemo(el) {
    const pts = [[0, 0], [180, 0], [180, 110], [0, 110]];
    let mode = 'par';
    const sets = { par: [0, 2], perp: [0, 1], adj: [1, 2] };
    const txt = { par: `${sideName(0)} ו-${sideName(2)} <b>מקבילות</b> — לא ייפגשו לעולם.`, perp: `${sideName(0)} ו-${sideName(1)} <b>מאונכות</b> — נפגשות בזווית ישרה.`, adj: `${sideName(1)} ו-${sideName(2)} <b>סמוכות</b> — יש להן קודקוד משותף (ג).` };
    const draw = () => {
      el.innerHTML = `<div class="chips"><button class="chip ${mode === 'par' ? 'on' : ''}" data-m="par">מקבילות</button><button class="chip ${mode === 'perp' ? 'on' : ''}" data-m="perp">מאונכות</button><button class="chip ${mode === 'adj' ? 'on' : ''}" data-m="adj">סמוכות</button></div>
      <div class="demo-stage col">${quad({ pts, rightAngles: [0, 1, 2, 3], highlight: sets[mode], size: 230 })}<p class="demo-val small">${txt[mode]}</p></div>`;
      $$('[data-m]', el).forEach((b) => (b.onclick = () => { mode = b.dataset.m; draw(); }));
    };
    draw();
  },
  orderdemo(el) {
    const exs = [[36, '+', 6, '*', 4], [[48, '+', 12], '/', 6], [80, '-', 24, '/', 4], [5, '*', [12, '+', 8]], [20, '-', 5, '+', 3], [[2, '+', 3], '*', 4], [2, '+', 3, '*', 4]];
    let e = 0, k = 0;
    const draw = () => {
      const t = exs[e], st = evalSteps(t);
      const shown = [exprStr(t), ...st.slice(0, k).map((s) => '= ' + exprStr(s.tokens))];
      el.innerHTML = `<div class="chips">${exs.map((x, i) => `<button class="chip ${i === e ? 'on' : ''}" data-e="${i}">${i + 1}</button>`).join('')}</div>
      <div class="eqlines big" dir="ltr">${shown.map((l) => `<div>${l}</div>`).join('')}</div>
      <p class="demo-val small">${k < st.length ? `הצעד הבא: ${M(`${st[k].a} ${{ '+': '+', '-': '−', '*': '×', '/': '÷' }[st[k].op]} ${st[k].b}`)}` : '🎉 סיימנו!'}</p>
      <button class="btn soft" id="nx" ${k >= st.length ? 'disabled' : ''}>לשלב הבא ←</button> <button class="btn ghost" id="rs">מההתחלה</button>`;
      $$('[data-e]', el).forEach((b) => (b.onclick = () => { e = +b.dataset.e; k = 0; draw(); }));
      $('#nx', el).onclick = () => { k++; draw(); }; $('#rs', el).onclick = () => { k = 0; draw(); };
    };
    draw();
  },
};

// =================== רכיב שאלה ===================
function emptyResp(q) { return { num: '', frac: { w: '', n: '', d: '' }, mc: null, multi: [], shade: [], nl: null, sides: [], match: {}, bar: null }[q.answer.kind === 'num' ? 'num' : q.answer.kind]; }
function renderQuestion(q, box, ctx) {
  // ctx: { resp, onChange(resp), locked }
  let resp = ctx.resp ?? emptyResp(q);
  const set = (r) => { resp = r; ctx.onChange(r); };
  const kind = q.answer.kind;
  let inter = '';
  if (kind === 'shade') inter = q.inter.shape === 'pie' ? pie(q.inter.parts, resp, { interactive: true, size: 200 }) : fbar(q.inter.parts, resp, { interactive: true, width: 300, height: 70 });
  if (kind === 'nl') inter = numberLine({ max: q.inter.max, div: q.inter.div, mark: resp, interactive: true });
  if (kind === 'sides') inter = quad({ pts: q.inter.pts, rightAngles: q.inter.right, interactive: true, size: 250 });
  if (kind === 'bar') inter = barChart({ ...q.inter, interactive: true, chosen: resp });
  let ans = '';
  if (kind === 'num') ans = `<div class="ans-num"><label class="sr" for="a-${q.id}">התשובה שלך</label><input id="a-${q.id}" class="inp" inputmode="numeric" autocomplete="off" dir="ltr" placeholder="?" value="${resp}">${q.unit ? `<span class="unit">${q.unit}</span>` : ''}</div>`;
  if (kind === 'frac') ans = `<div class="ans-frac" dir="ltr"><div class="fw"><input class="inp w" inputmode="numeric" aria-label="שלמים" placeholder="" value="${resp.w}"><small>שלם</small></div><div class="ff"><input class="inp n" inputmode="numeric" aria-label="מונה" value="${resp.n}"><span class="fline"></span><input class="inp d" inputmode="numeric" aria-label="מכנה" value="${resp.d}"></div>${q.unit ? `<span class="unit">${q.unit}</span>` : ''}</div><p class="tip">אפשר למלא רק שבר, או שלם ושבר (מספר מעורב). התיבה "שלם" לא חובה.</p>`;
  if (kind === 'mc' || kind === 'multi') ans = `<div class="choices ${q.picChoices ? 'pics' : ''}">${q.choices.map((c, i) => `<button class="choice ${(kind === 'mc' ? resp === i : resp.includes(i)) ? 'on' : ''}" data-i="${i}">${c}</button>`).join('')}</div>${kind === 'multi' ? '<p class="tip">אפשר לבחור יותר מתשובה אחת.</p>' : ''}`;
  if (kind === 'shade') ans = `<p class="tip center">צבעת <b class="cnt">${resp.length}</b> חלקים. לחיצה נוספת מוחקת צבע.</p>`;
  if (kind === 'sides') ans = `<p class="tip center">נבחרו: <b class="sel-names">${resp.map(sideName).join(', ') || '—'}</b></p>`;
  if (kind === 'match') {
    const { left, right, order } = q.inter;
    ans = `<div class="match"><div class="mcol">${left.map((l, i) => `<button class="mitem L" data-l="${i}">${l}</button>`).join('')}</div><div class="mcol">${order.map((ri) => `<button class="mitem R" data-r="${ri}">${right[ri]}</button>`).join('')}</div></div>`;
  }
  box.innerHTML = `<div class="prompt">${q.prompt}</div>${q.visual ? `<div class="visual">${q.visual}</div>` : ''}${inter ? `<div class="visual inter">${inter}</div>` : ''}<div class="answer">${ans}</div>`;
  if (ctx.locked) { box.classList.add('locked'); $$('input,button', box).forEach((x) => (x.disabled = true)); return; }
  // חיבור אירועים
  if (kind === 'num') { const i = $('input', box); i.oninput = () => set(i.value); i.onkeydown = (e) => { if (e.key === 'Enter') ctx.onEnter?.(); }; }
  if (kind === 'frac') { const [w, n, d] = ['.w', '.n', '.d'].map((s) => $(s, box)); const up = () => set({ w: w.value, n: n.value, d: d.value });
    const P = q.answer.p, Qd = q.answer.q, nLen = () => String(w.value ? P % Qd : P).length;
    w.addEventListener('input', () => { w.value = w.value.replace(/\D/g, ''); if (w.value.length >= String(Math.max(1, Math.floor(P / Qd))).length) n.focus(); });
    n.addEventListener('input', () => { n.value = n.value.replace(/\D/g, ''); if (n.value.length >= nLen()) d.focus(); });
    [w, n, d].forEach((x) => { x.addEventListener('input', up); x.onkeydown = (e) => { if (e.key === 'Enter') ctx.onEnter?.(); }; }); }
  if (kind === 'mc') $$('.choice', box).forEach((b) => (b.onclick = () => { set(+b.dataset.i); $$('.choice', box).forEach((x) => x.classList.toggle('on', x === b)); }));
  if (kind === 'multi') $$('.choice', box).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; const r = resp.includes(i) ? resp.filter((x) => x !== i) : [...resp, i]; set(r); b.classList.toggle('on', r.includes(i)); }));
  if (kind === 'shade') $$('.part', box).forEach((p) => (p.onclick = () => { const i = +p.dataset.part; const r = resp.includes(i) ? resp.filter((x) => x !== i) : [...resp, i]; set(r); p.classList.toggle('on', r.includes(i)); p.setAttribute('fill', r.includes(i) ? '#C7A6F7' : '#fff'); $('.cnt', box).textContent = r.length; }));
  if (kind === 'nl') $$('.tick-hit', box).forEach((h) => (h.onclick = () => { set(+h.dataset.tick); renderQuestion(q, box, { ...ctx, resp }); }));
  if (kind === 'bar') $$('.bar-hit', box).forEach((h) => (h.onclick = () => { set(+h.dataset.val); renderQuestion(q, box, { ...ctx, resp }); }));
  if (kind === 'sides') {
    const paint = () => { $$('.side', box).forEach((s) => s.classList.toggle('sel', resp.includes(+s.dataset.side))); $('.sel-names', box).textContent = resp.map(sideName).join(', ') || '—'; };
    $$('.side-hit', box).forEach((h) => (h.onclick = () => { const i = +h.dataset.side; let r = resp.includes(i) ? resp.filter((x) => x !== i) : [...resp, i]; if (r.length > 2) r = r.slice(-2); set(r); paint(); }));
    paint();
  }
  if (kind === 'match') {
    let selL = null; const colors = ['c0', 'c1', 'c2', 'c3'];
    const paint = () => {
      $$('.mitem', box).forEach((b) => b.classList.remove('c0', 'c1', 'c2', 'c3', 'sel'));
      Object.entries(resp).forEach(([l, r]) => { $(`[data-l="${l}"]`, box).classList.add(colors[l]); $(`[data-r="${r}"]`, box).classList.add(colors[l]); });
      if (selL !== null) $(`[data-l="${selL}"]`, box).classList.add('sel');
    };
    $$('.L', box).forEach((b) => (b.onclick = () => { selL = +b.dataset.l; const r = { ...resp }; delete r[selL]; set(r); paint(); }));
    $$('.R', box).forEach((b) => (b.onclick = () => { if (selL === null) { toast('קודם {לחצי|לחץ} על תיאור מהעמודה הימנית 🙂'); return; } const ri = +b.dataset.r; const r = { ...resp }; for (const k of Object.keys(r)) if (r[k] === ri) delete r[k]; r[selL] = ri; selL = null; set(r); paint(); }));
    paint();
  }
}
function respText(q, r) {
  const k = q.answer.kind;
  if (r === null || r === undefined) return '—';
  if (k === 'num') return r ? M(r) : '—';
  if (k === 'frac') return r.n || r.w ? M(r.n && r.d ? (r.w ? MX(r.w, r.n, r.d) : F(r.n, r.d)) : r.w) : '—';
  if (k === 'mc') return q.choices[r] ?? '—';
  if (k === 'multi') return r.map((i) => q.choices[i]).join(', ') || '—';
  if (k === 'shade') return `${r.length} חלקים`;
  if (k === 'sides') return r.map(sideName).join(' ו-') || '—';
  if (k === 'nl') return `שנתה ${r}`;
  if (k === 'bar') return `${r}`;
  if (k === 'match') return Object.keys(r).length ? 'התאמה' : '—';
  return '—';
}

// =================== תרגול ===================
route(/^#\/practice\/(\w+)\/(guided|champ)\/([123])$/, (sub, mode, lv) => startPractice({ sub, mode, level: +lv }));
route(/^#\/review$/, reviewHome);
function startPractice({ sub, mode, level }) {
  if (!SUBS[sub]) return go('#/');
  let ses = S.session;
  if (!ses || ses.sub !== sub || ses.mode !== mode || (mode !== 'play' && ses.level !== level) || ses.done) {
    const n = mode === 'guided' ? 5 : 8;
    ses = mode === 'play' ? { sub, mode, level, n: 8, qs: makeRound(sub, level, 1), i: 0, st: [], done: false } : { sub, mode, level, qs: makeRound(sub, level, n), i: 0, st: [], done: false };
    S.session = ses; save();
  }
  S.level[sub] = level;
  setLast(mode === 'play' ? SUBS[sub].title : `${SUBS[sub].title} – ${mode === 'guided' ? '{בואי|בוא} נתרגל יחד' : 'עכשיו {את|אתה} {האלופה|האלוף}'}`);
  practiceView(ses);
}
function reviewHome() {
  if (!S.review.length) {
    app.innerHTML = `${topbar('⭐ התרגילים שכדאי לי לחזק')}<div class="card center empty">${theme().mid[2]('mid')}<h2>אין כרגע תרגילים לחיזוק! 🎉</h2><p>כאן יופיעו תרגילים שהיה בהם קצת קשה — כדי {שתוכלי|שתוכל} לנסות אותם שוב.</p><a class="btn primary" href="#/">לתפריט</a></div>`;
    return;
  }
  const ses = { sub: 'review', mode: 'review', level: 0, qs: S.review.slice(-10).reverse(), i: 0, st: [], done: false };
  setLast('התרגילים שכדאי לי לחזק');
  practiceView(ses);
}
const FORCED = new Set(['mul', 'add', 'sub', 'ldiv', 'sdiv', 'dist', 'order', 'frac', 'rect']);
function practiceView(ses) {
  const isReview = ses.mode === 'review';
  const play = ses.mode === 'play', total = ses.n || ses.qs.length, steps = ses.mode === 'guided' || play || ses.fix;
  const title = ses.fix ? '🔧 תיקון המבחן' : isReview ? '⭐ לחזק' : play ? SUBS[ses.sub].title : `${ses.mode === 'guided' ? '💕' : '🏅'} ${SUBS[ses.sub].title}`;
  const back = ses.fix ? '#/exam/results' : isReview ? '#/' : play ? `#/topic/${topicOf(ses.sub).id}` : `#/sub/${ses.sub}`;
  const q = ses.qs[ses.i];
  const qs = (ses.st[ses.i] ||= { tries: 0, hint: 0, solved: false, first: null, resp: null, stepAt: 0, sol: false });
  app.innerHTML = `${topbar(title, back)}
  <div class="round-dots" aria-label="התקדמות">${Array.from({ length: total }, (_, i) => `<span class="${i === ses.i ? 'cur' : ''} ${ses.st[i]?.solved ? (ses.st[i].first ? 'ok' : 'soft') : ''}"></span>`).join('')}</div>
  <article class="card qcard ${q.vert && FORCED.has(q.vert.op) ? 'via-steps' : ''} ${play ? 'simple' : ''}" id="qcard">
    <div class="qmeta"><span>${play ? `תרגיל ${ses.i + 1} מתוך ${total}` : ses.fix ? '🔧 תיקון' : isReview ? 'התרגילים שכדאי לי לחזק' : ses.mode === 'guided' ? '{בואי|בוא} נתרגל יחד 💕' : 'עכשיו {את|אתה} {האלופה|האלוף} 🏅'} ${play ? '' : ` · תרגיל ${ses.i + 1} מתוך ${ses.qs.length}`}</span>${q.level ? `<span class="lvchip">${LEVELS[q.level].icon} ${LEVELS[q.level].name}</span>` : `<span class="lvchip">${SUBS[q.sub].title}</span>`}</div>
    <div id="qbox"></div>
    ${q.vert ? `<div class="nb-box" id="nbbox"${q.vert && !FORCED.has(q.vert.op) && !qs.helpOpen ? ' hidden' : ''}><h4>${['fid', 'nl', 'est', 'lines'].includes(q.vert.op) ? `🔍 ${ses.mode === 'guided' ? '{בואי|בוא} נפתור יחד, שלב אחר שלב:' : 'פתרון שלב אחר שלב:'}` : q.vert.op === 'order' ? `🔍 ${ses.mode === 'guided' ? '{בואי|בוא} נפתור יחד, פעולה אחרי פעולה:' : 'פתרון פעולה אחרי פעולה:'}` : q.vert.op === 'chart' ? `📊 ${ses.mode === 'guided' ? '{בואי|בוא} נקרא יחד, שלב אחר שלב:' : 'פתרון שלב אחר שלב:'}` : q.vert.op === 'rect' ? `📐 ${ses.mode === 'guided' ? '{בואי|בוא} נפתור יחד, שלב אחר שלב:' : 'פתרון שלב אחר שלב:'}` : q.vert.op === 'quad' ? `🔍 {בואי|בוא} נבלוש יחד — מה הצורה?` : q.vert.op === 'frac' ? `🍕 ${ses.mode === 'guided' ? '{בואי|בוא} נפתור יחד, שלב אחר שלב:' : 'פתרון שלב אחר שלב:'}` : q.vert.op === 'dist' ? `✂️ ${ses.mode === 'guided' ? '{בואי|בוא} נפרק יחד, שלב אחר שלב:' : '{מפרקות|מפרקים} {ופותרות|ופותרים}:'}` : `📒 ${ses.mode === 'guided' ? '{בואי|בוא} נפתור יחד במאונך, שלב אחר שלב:' : 'המחברת שלי — {פותרות|פותרים} במאונך:'}`}</h4>${vertSlot(q.vert, steps ? 'solve' : 'interactive')}</div>` : ''}
    ${ses.mode === 'guided' ? '<div id="guided"></div>' : ''}
    ${/^frac_(word|complete|mixed)$/.test(q.sub) ? `<div class="padwrap"><button class="btn soft sm" id="padBtn" type="button">✏️ דף טיוטה</button><div class="pad" id="pad" hidden><canvas id="padC" aria-label="דף טיוטה לציור עם האצבע"></canvas><button class="btn ghost sm" id="padClr" type="button">🧽 מחיקה</button></div></div>` : ''}
    <div class="feedback" id="fb" aria-live="polite"></div>
    <div class="hintbox" id="hints"></div>
    <div class="solbox" id="sol"></div>
    <div class="actions qacts">
      <button class="btn primary big" id="check">{בדקי|בדוק} תשובה ✔</button>
      <button class="btn next big" id="next">לתרגיל הבא ←</button>
      <div class="helps">
        <button class="btn soft sm" id="hint">💡 אני {צריכה|צריך} רמז</button>
        <button class="btn soft sm" id="explain">📖 {תסבירי|תסביר} לי איך פותרים</button>
        <button class="btn soft sm" id="retry" hidden>🔄 {נסי|נסה} שוב</button>
      </div>
      ${play && LEARN[ses.sub] ? `<a class="btn link sm howto" href="#/learn/${ses.sub}">📖 איך עושים?</a>` : ''}
    </div>
  </article>
  ${play ? '' : `<div class="bottom-nav"><a class="btn ghost" href="${back}">↩ חזרה לתפריט</a></div>`}`;
  const qbox = $('#qbox');
  const nbb = $('#nbbox');
  const viaSteps = !!q.vert && FORCED.has(q.vert.op);
  if (nbb) nbb.addEventListener('vert-solved', (e) => {
    if (qs.solved) return;
    fillFromSteps(e);
    if (q.vert) { if (qs.first === null) qs.first = viaSteps && e.detail.clean !== false; setTimeout(() => { $('#check').click(); $('#fb').scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); }
  });
  function fillFromSteps(e) {
    const toast = () => {};
    const ans = e.detail.answer;
    if (ans && ans.shade !== undefined) {
      const ps = $$('#qbox .part'); if (!ps.length || $$('#qbox .part.on').length) return;
      ps.slice(0, ans.shade).forEach((p) => p.dispatchEvent(new MouseEvent('click', { bubbles: true })));
      toast('🎨 צבענו — {לחצי|לחץ} "{בדקי|בדוק} תשובה"'); $('#qbox').scrollIntoView({ block: 'center' }); return;
    }
    if (ans && ans.tick !== undefined) {
      const h = $(`#qbox .tick-hit[data-tick="${ans.tick}"]`); if (!h) return;
      h.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      toast('📍 סימנו על הישר — {לחצי|לחץ} "{בדקי|בדוק} תשובה"'); $('#qbox').scrollIntoView({ block: 'center' }); return;
    }
    if (ans && ans.sides) {
      if ($('#qbox .side.sel')) return;
      ans.sides.forEach((i) => $(`#qbox .side-hit[data-side="${i}"]`)?.dispatchEvent(new MouseEvent('click', { bubbles: true })));
      toast('✔ סימנו את הצלעות — {לחצי|לחץ} "{בדקי|בדוק} תשובה"'); $('#qbox').scrollIntoView({ block: 'center' }); return;
    }
    if (ans && ans.choices) {
      const chs = $$('#qbox .choice').filter((c) => ans.choices.includes(c.textContent.trim()));
      if (!chs.length || $$('#qbox .choice.on').length) return;
      chs.forEach((c) => c.click());
      toast('📝 סימנו את התשובה — {לחצי|לחץ} "{בדקי|בדוק} תשובה"'); chs[0].scrollIntoView({ block: 'center' }); return;
    }
    if (ans && typeof ans === 'object') {
      const [w, n, d] = ['.w', '.n', '.d'].map((c) => $('#qbox ' + c)); if (!n || n.value) return;
      if (w) w.value = ans.w ? String(ans.w) : ''; n.value = String(ans.n); d.value = String(ans.d);
      if (!ans.n && ans.w) { n.value = ''; d.value = ''; }
      (w || n).dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('input', { bubbles: true }));
      toast('📝 התשובה הועתקה למעלה — {לחצי|לחץ} "{בדקי|בדוק} תשובה"'); n.scrollIntoView({ block: 'center' }); return;
    }
    const bh = $(`#qbox .bar-hit[data-val="${ans}"]`);
    if (bh) { bh.dispatchEvent(new MouseEvent('click', { bubbles: true })); toast('📊 ציירנו את העמודה — {לחצי|לחץ} "{בדקי|בדוק} תשובה"'); $('#qbox').scrollIntoView({ block: 'center' }); return; }
    const inp = $('#qbox input.inp');
    if (inp) {
      if (inp.value) return;
      inp.value = String(e.detail.answer); inp.dispatchEvent(new Event('input', { bubbles: true }));
      toast('📝 התשובה מהמחברת הועתקה למעלה — {לחצי|לחץ} "{בדקי|בדוק} תשובה"');
      inp.scrollIntoView({ block: 'center' });
    } else {
      const ch = $$('#qbox .choice').find((c) => c.textContent.replace(/[^\d]/g, '') === String(e.detail.answer));
      if (!ch) return;
      if (!ch.classList.contains('on')) ch.click();
      toast('📝 סימנו את התשובה מהמחברת — {לחצי|לחץ} "{בדקי|בדוק} תשובה"');
      ch.scrollIntoView({ block: 'center' });
    }
  }
  if ($('#padBtn')) {
    const pad = $('#pad'), cv = $('#padC'); let ctx2, drawing = false, lx = 0, ly = 0;
    const setup = () => { const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr; ctx2 = cv.getContext('2d'); ctx2.scale(dpr, dpr); ctx2.lineWidth = 2.5; ctx2.lineCap = 'round'; ctx2.lineJoin = 'round'; ctx2.strokeStyle = '#000'; };
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    $('#padBtn').onclick = () => { pad.hidden = !pad.hidden; if (!pad.hidden) { setup(); pad.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
    cv.onpointerdown = (e) => { drawing = true; [lx, ly] = pos(e); cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (!drawing) return; const [x, y] = pos(e); ctx2.beginPath(); ctx2.moveTo(lx, ly); ctx2.lineTo(x, y); ctx2.stroke(); lx = x; ly = y; };
    cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
    $('#padClr').onclick = () => setup();
  }
  const draw = () => renderQuestion(q, qbox, { resp: qs.resp, locked: qs.solved, onChange: (r) => { qs.resp = r; saveSes(); }, onEnter: () => $('#check').click() });
  const saveSes = () => { if (!isReview && !ses.fix) { S.session = ses; save(); } };
  draw();
  const showHints = () => { $('#hints').innerHTML = q.hints.slice(0, qs.hint).map((h, i) => `<div class="hint"><b>רמז ${i + 1}:</b> ${h}</div>`).join(''); $('#hint').disabled = play ? qs.sol : qs.hint >= q.hints.length; if (play && qs.hint >= q.hints.length) $('#hint').textContent = '📖 איך פותרים?'; };
  const showSol = () => { if (qs.sol) $('#sol').innerHTML = `<div class="solution"><h4>📖 כך פותרים:</h4>${q.solution}<p class="ans-line">התשובה הנכונה: <b>${q.answerText}</b></p></div>`; };
  if (ses.mode === 'guided' && qs.hint === 0 && !q.vert && !(q.steps && q.steps.length)) qs.hint = 1;
  if (play) { $('#explain').hidden = true; if (viaSteps) $('#hint').hidden = true; }
  showHints(); showSol();
  if (qs.solved) lockUI(true);
  // תרגול מודרך — צעדים
  if (ses.mode === 'guided') renderGuided();
  function renderGuided() {
    const g = $('#guided'); if (!g) return;
    let html = '';
    if (q.guide) html += `<div class="guide-vis">${q.guide}</div>`;
    if (q.steps && q.steps.length && !q.vert) {
      html += `<div class="steps"><h4>💕 {בואי|בוא} נפתור יחד, צעד אחר צעד:</h4>`;
      q.steps.forEach((s, i) => {
        if (i > qs.stepAt) return;
        const done = i < qs.stepAt;
        html += `<div class="step ${done ? 'done' : ''}"><span class="step-n">${i + 1}</span><span class="step-l">${s.label}</span>${done ? `<b class="step-v" dir="ltr">${s.value} ✔</b>` : `<input class="inp small" inputmode="numeric" dir="ltr" id="stepin"><button class="btn soft sm" id="stepok">בדיקה</button>`}</div>`;
      });
      if (qs.stepAt >= q.steps.length) html += `<p class="step-fin">מעולה! עכשיו {כתבי|כתוב} את התשובה הסופית למעלה ✨</p>`;
      html += `</div>`;
    }
    g.innerHTML = html;
    const inp = $('#stepin', g);
    if (inp) {
      const ok = () => {
        const v = inp.value.replace(/[,\s]/g, '');
        if (v === '') return;
        if (Number(v) === q.steps[qs.stepAt].value) { qs.stepAt++; saveSes(); renderGuided(); sparkle(g); }
        else { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 500); toast(pick(ENCOURAGE)); }
      };
      $('#stepok', g).onclick = ok; inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
    }
  }
  function lockUI(solved) { $('#check').disabled = true; $('#check').hidden = true; $('#retry').hidden = true; $('#next').classList.add('pulse'); if (solved) qbox.classList.add('locked'); }
  $('#hint').onclick = () => { if (q.vert && !viaSteps && !qs.helpOpen) { qs.helpOpen = true; nbb.hidden = false; nbb.scrollIntoView({ block: 'start', behavior: 'smooth' }); saveSes(); return; } if (play && qs.hint >= q.hints.length) { qs.sol = true; showSol(); $('#sol').scrollIntoView({ block: 'nearest' }); } else { qs.hint = Math.min(q.hints.length, qs.hint + 1); showHints(); } if (play) $('#hint').disabled = qs.sol; saveSes(); };
  $('#explain').onclick = () => { qs.sol = true; showSol(); saveSes(); $('#sol').scrollIntoView({ block: 'nearest' }); };
  $('#retry').onclick = () => { qs.resp = null; $('#fb').innerHTML = ''; $('#retry').hidden = true; draw(); saveSes(); };
  $('#check').onclick = () => {
    const res = checkAnswer(q, qs.resp);
    if (res === null) { $('#fb').innerHTML = `<div class="fb info">עוד לא ענית 🙂 ${q.answer.kind === 'frac' ? '{מלאי|מלא} מונה ומכנה.' : ''}</div>`; return; }
    qs.tries++;
    if (qs.first === null) qs.first = res;
    S.answered++;
    if (res) {
      qs.solved = true; S.correct++; S.stars++;
      if (isReview) S.review = S.review.filter((x) => x.id !== q.id);
      const st = subStat(q.sub); st.total++; if (qs.first) st.ok++;
      $('#fb').innerHTML = `<div class="fb good"><span class="pop">⭐</span> ${pick([...PRAISE, theme().praise])} <small>+1 כוכב</small></div>`; sfx('good');
      $('#qcard').classList.add('success'); sparkle($('#qcard')); lockUI(true); renderGuidedSolved(); draw();
    } else {
      if (qs.tries === 1 && !isReview && !S.review.some((x) => x.prompt === q.prompt && x.visual === q.visual)) { S.review.push(q); if (S.review.length > 40) S.review.shift(); }
      qs.hint = Math.min(q.hints.length, qs.hint + 1); showHints();
      $('#fb').innerHTML = `<div class="fb soft">${pick(ENCOURAGE)}${qs.tries >= 2 ? ' <br><small>רוצה לראות איך פותרים? {לחצי|לחץ} על "{תסבירי|תסביר} לי איך פותרים" 📖</small>' : ''}</div>`;
      if (play) { $('#fb').innerHTML = `<div class="fb soft">${pick(ENCOURAGE)}</div>`; if (qs.tries >= 2 && !qs.sol) $('#hint').classList.add('pulse'); }
      else { $('#retry').hidden = false; if (qs.tries >= 2 && !qs.sol) $('#explain').classList.add('pulse'); }
    }
    saveSes(); save(); checkMedals();
  };
  function renderGuidedSolved() { if (ses.mode === 'guided' && q.steps) { qs.stepAt = q.steps.length; renderGuided(); } }
  if (play) $('#next').textContent = ses.i < total - 1 ? 'הבא ←' : 'סיום 🏁';
  $('#next').onclick = () => {
    if (!qs.solved && qs.first === null) qs.first = false; // דילוג — לא מורידים כוכבים
    if (play && ses.i < total - 1 && ses.qs.length <= ses.i + 1) {
      const lv0 = q.level || ses.level, nl = qs.first ? Math.min(3, lv0 + 1) : qs.solved ? lv0 : Math.max(1, lv0 - 1);
      ses.level = nl; S.level[ses.sub] = nl;
      let nq; for (let k = 0; k < 15; k++) { nq = makeRound(ses.sub, nl, 1)[0]; if (!ses.qs.some((x) => x.prompt === nq.prompt && x.visual === nq.visual)) break; }
      ses.qs.push(nq);
    }
    if (ses.i < total - 1) { ses.i++; saveSes(); practiceView(ses); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else finishRound(ses);
  };
}
function finishRound(ses) {
  const n = ses.n || ses.qs.length, ok = ses.st.filter((s) => s && s.first).length, solved = ses.st.filter((s) => s && s.solved).length;
  const pct = Math.round((ok / n) * 100);
  let bonus = 0;
  if (ses.mode !== 'review') {
    const st = subStat(ses.sub);
    if (ses.mode === 'guided') st.guided++;
    else { st.rounds++; S.rounds++; st.last = pct; if (pct > st.best || (pct === st.best && ses.level > st.bestLevel)) { st.best = Math.max(st.best, pct); st.bestLevel = Math.max(st.bestLevel, pct >= 80 ? ses.level : st.bestLevel); } if (pct >= 80) st.bestLevel = Math.max(st.bestLevel, ses.level); if (pct === 100) S.perfect++; }
    bonus = 3; S.stars += bonus; ses.done = true; S.session = null;
  }
  const up = ses.mode === 'champ' && ses.level < 3 && pct >= 80 && levelOf(ses.sub) <= ses.level;
  if (up) S.level[ses.sub] = ses.level + 1;
  save();
  const msg = pct >= 90 ? 'ביצוע של {אלופה|אלוף}! 🏆' : pct >= 70 ? 'אימון מצוין! {E}' : pct >= 40 ? 'יפה מאוד! עוד קצת אימון {ותגיעי|ותגיע} לשם 💜' : 'כל אימון מקדם אותך! 🌸';
  const back = ses.fix ? '#/exam/results' : ses.mode === 'review' ? '#/' : ses.mode === 'play' ? `#/topic/${topicOf(ses.sub).id}` : `#/sub/${ses.sub}`;
  app.innerHTML = `${topbar(ses.fix ? 'סיימנו לתקן' : 'סיום אימון', back)}
  <section class="card center finish">
    ${theme().mid[0]('leap mid')}
    <h2>${msg}</h2>
    <p class="big-num">פתרת ${solved} תרגילים${ses.mode === 'champ' ? ` · ${ok} מתוך ${n} בניסיון הראשון` : ''}</p>
    ${up ? `<p class="lvup">🎉 עלית רמה! מעכשיו התרגול יהיה ברמת <b>${LEVELS[ses.level + 1].icon} ${LEVELS[ses.level + 1].name}</b>.</p>` : ''}
    <p>⭐ צברת עוד כוכבים${bonus ? ` (כולל בונוס ${bonus} על סיום האימון)` : ''}!</p>
    <div class="actions center">
      ${ses.fix ? '<a class="btn primary big" href="#/exam">למבחן חדש 🏆</a>' : ses.mode === 'review' ? '<a class="btn primary big" href="#/review">עוד תרגילים לחיזוק</a>' : `<button class="btn primary big" id="again">עוד סבב 🔁</button>`}
      ${ses.mode === 'guided' ? `<a class="btn soft big" href="#/practice/${ses.sub}/champ/${ses.level}">עכשיו {את|אתה} {האלופה|האלוף} 🏅</a>` : ''}
      ${ses.mode === 'champ' && ses.level < 3 && pct >= 80 ? `<a class="btn soft big" href="#/practice/${ses.sub}/champ/${ses.level + 1}">לרמה הבאה: ${LEVELS[ses.level + 1].name} ${LEVELS[ses.level + 1].icon}</a>` : ''}
      <a class="btn ghost" href="${back}">חזרה לתפריט</a>
    </div>
  </section>`;
  confetti(pct >= 70 ? 180 : 90); sfx('done');
  const ag = $('#again'); if (ag) ag.onclick = () => { S.session = null; save(); startPractice({ sub: ses.sub, mode: ses.mode, level: ses.level }); };
  checkMedals();
}

// =================== מבחן לדוגמה ===================
const TNAMES = { mul: 'כפל וחילוק', ops: 'ארבע פעולות וסדר פעולות', frac: 'שברים', geo: 'גיאומטריה', chart: 'דיאגרמות' };
route(/^#\/exam$/, () => {
  if (S.exam) return examView();
  app.innerHTML = `${topbar('🏆 מבחן לדוגמה')}
  <section class="card center exam-intro">
    ${theme().mid[1]('mid')}
    <h2>מבחן לדוגמה — 20 שאלות</h2>
    <p class="note-box">{שימי|שים} לב: זהו <b>מבחן תרגול</b> המבוסס על רשימת הנושאים — ולא המבחן האמיתי של המורה.</p>
    <ul class="exam-list"><li>${temo(TOPICS[0])} 4 שאלות כפל וחילוק</li><li>${temo(TOPICS[1])} 4 שאלות פעולות חשבון וסדר פעולות</li><li>${temo(TOPICS[2])} 6 שאלות שברים</li><li>${temo(TOPICS[3])} 4 שאלות גיאומטריה</li><li>📊 2 שאלות דיאגרמות</li></ul>
    <p>כל שאלה שווה 5 נקודות. <b>אין הגבלת זמן.</b> אפשר לעבור בין שאלות, לחזור אחורה ולסמן שאלות 🚩.<br>מותר להשתמש בלוח הכפל כמה שרוצים 🔢 — בלי הורדת נקודות!</p>
    <button class="btn primary big" id="start">בהצלחה! להתחלת המבחן {E}</button>
    <div class="short-exam"><b>⏱️ אין זמן למבחן שלם?</b><span>מבחן קצר: 10 שאלות מכל הנושאים, כל שאלה 10 נקודות.</span><button class="btn soft big" id="startShort">למבחן הקצר ✨</button></div>
    ${S.exams.length ? `<p class="small">ציון קודם: ${S.exams[S.exams.length - 1].score}</p>` : ''}
  </section>`;
  $('#start').onclick = () => { S.exam = { qs: makeExam(), resp: {}, flags: {}, i: 0 }; save(); examView(); };
  $('#startShort').onclick = () => { S.exam = { qs: makeExam(true), resp: {}, flags: {}, i: 0, short: true }; save(); examView(); };
});
function examView() {
  const E = S.exam; const q = E.qs[E.i], N = E.qs.length, pts = 100 / N;
  setLast(E.short ? 'מבחן קצר' : 'מבחן לדוגמה');
  const answered = (i) => checkAnswer(E.qs[i], E.resp[i]) !== null;
  app.innerHTML = `${topbar(E.short ? '⏱️ מבחן קצר' : '🏆 מבחן לדוגמה')}
  <nav class="exam-nav" aria-label="ניווט בין שאלות">${E.qs.map((_, i) => `<button class="en ${i === E.i ? 'cur' : ''} ${answered(i) ? 'ans' : ''} ${E.flags[i] ? 'flag' : ''}" data-i="${i}">${i + 1}${E.flags[i] ? '<i>🚩</i>' : ''}</button>`).join('')}</nav>
  <article class="card qcard">
    <div class="qmeta"><span>שאלה ${E.i + 1} מתוך ${N} · ${pts} נקודות</span><span class="lvchip">${TNAMES[q.topic]}</span></div>
    <div id="qbox"></div>
    ${q.vert && !['dist', 'frac', 'rect', 'quad', 'chart', 'order', 'fid', 'nl', 'est', 'lines'].includes(q.vert.op) ? `<div class="nb-box"><h4>📒 טיוטה במאונך</h4>${vertSlot(q.vert, 'scratch')}</div>` : ''}
    <div class="actions exam-actions">
      <button class="btn soft" id="prev" ${E.i === 0 ? 'disabled' : ''}>→ הקודמת</button>
      <button class="btn ghost flagbtn ${E.flags[E.i] ? 'on' : ''}" id="flag">🚩 ${E.flags[E.i] ? 'מסומנת לחזרה' : '{סמני|סמן} לחזרה'}</button>
      ${E.i < N - 1 ? '<button class="btn primary" id="nextq">הבאה ←</button>' : '<button class="btn primary" id="fin2">סיום המבחן 🏁</button>'}
    </div>
  </article>
  <div class="exam-foot"><span class="saved">💾 התשובות נשמרות אוטומטית</span><button class="btn next" id="finish">סיום המבחן 🏁</button></div>`;
  renderQuestion(q, $('#qbox'), { resp: E.resp[E.i], onChange: (r) => { E.resp[E.i] = r; save(); const b = $(`.en[data-i="${E.i}"]`); b && b.classList.toggle('ans', checkAnswer(q, r) !== null); }, onEnter: () => $('#nextq')?.click() });
  $$('.en').forEach((b) => (b.onclick = () => { E.i = +b.dataset.i; save(); examView(); }));
  $('#prev').onclick = () => { E.i--; save(); examView(); };
  const nx = $('#nextq'); if (nx) nx.onclick = () => { E.i++; save(); examView(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  $('#flag').onclick = () => { E.flags[E.i] = !E.flags[E.i]; save(); examView(); };
  const fin = () => {
    const missing = E.qs.filter((_, i) => !answered(i)).length, flagged = Object.values(E.flags).filter(Boolean).length;
    if ((missing || flagged) && !confirm(`${missing ? `יש ${missing} שאלות שעוד לא ענית עליהן. ` : ''}${flagged ? `סימנת ${flagged} שאלות לחזרה. ` : ''}לסיים בכל זאת?`)) return;
    finishExam();
  };
  $('#finish').onclick = fin; const f2 = $('#fin2'); if (f2) f2.onclick = fin;
}
function finishExam() {
  const E = S.exam; const res = E.qs.map((q, i) => checkAnswer(q, E.resp[i]) === true);
  const N = E.qs.length, ok = res.filter(Boolean).length, score = Math.round((ok * 100) / N);
  const by = {}; E.qs.forEach((q, i) => { (by[q.topic] ||= { ok: 0, n: 0 }).n++; if (res[i]) by[q.topic].ok++; });
  S.exams.push({ date: new Date().toISOString(), score, by, ...(E.short ? { short: true } : {}) });
  S.stars += ok;
  S.lastExam = { qs: E.qs, resp: E.resp, res, score, ok, by, n: N, short: !!E.short };
  E.qs.forEach((q, i) => { if (!res[i] && !S.review.some((x) => x.id === q.id)) S.review.push(q); });
  while (S.review.length > 40) S.review.shift();
  S.exam = null; save(); checkMedals();
  go('#/exam/results');
}
route(/^#\/exam\/fix\/(\d+|all)$/, (which) => {
  const R = S.lastExam; if (!R) return go('#/exam');
  const idx = R.qs.map((_, i) => i).filter((i) => !R.res[i]); if (!idx.length) return go('#/exam/results');
  const start = which === 'all' ? 0 : Math.max(0, idx.indexOf(+which));
  setLast('תיקון טעויות במבחן');
  practiceView({ sub: 'review', mode: 'review', fix: true, level: 0, qs: idx.map((i) => R.qs[i]), i: start, st: [], done: false });
});
route(/^#\/exam\/results$/, () => {
  const R = S.lastExam; if (!R) return go('#/exam');
  const weakest = Object.entries(R.by).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)[0];
  const weakSub = (() => { const i = R.qs.findIndex((q, k) => !R.res[k]); return i >= 0 ? R.qs[i].sub : null; })();
  const msg = R.score >= 90 ? 'ביצוע של {אלופה|אלוף}! 🏆' : R.score >= 75 ? 'כל הכבוד! {את|אתה} בדרך הנכונה {E}' : R.score >= 50 ? 'יפה! עם עוד קצת אימון {תגיעי|תגיע} רחוק 💜' : 'כל מבחן תרגול מלמד אותנו משהו 🌸';
  app.innerHTML = `${topbar('🏆 תוצאות המבחן')}
  <section class="card center result">
    ${medalSVG(R.score >= 85 ? 'gold' : R.score >= 70 ? 'silver' : 'bronze', R.score >= 85 ? '🥇' : '⭐', 100)}
    <div class="score"><b>${R.score}</b><span>/100</span></div>
    <h2>${msg}</h2>
    <p>ענית נכון על <b>${R.ok}</b> מתוך ${R.n || 20} שאלות${R.short ? ' (מבחן קצר)' : ''}</p>
  </section>
  <section class="card"><h3>הצלחה לפי נושאים</h3>${Object.entries(R.by).map(([t, v]) => `<div class="tbar"><span>${TNAMES[t]}</span><span class="bar"><i style="width:${(v.ok / v.n) * 100}%"></i></span><b>${v.ok}/${v.n}</b></div>`).join('')}</section>
  <div class="actions center">
    ${weakSub ? `<a class="btn primary big" href="#/sub/${weakSub}">לתרגל את מה שצריך חיזוק 💪</a>` : ''}
    <button class="btn soft big" id="newexam">מבחן חדש עם שאלות אחרות 🔁</button>
    <a class="btn ghost" href="#/">לתפריט</a>
  </div>
  ${R.res.some((x) => !x) ? `<section class="card fix-card"><h3>🔧 {בואי|בוא} נתקן את הטעויות</h3><p>נפתור שוב, יחד ושלב אחר שלב, את ${R.res.filter((x) => !x).length === 1 ? 'השאלה שבה טעית' : `${R.res.filter((x) => !x).length} השאלות שבהן טעית`}.</p><a class="btn primary big" href="#/exam/fix/all">{בואי|בוא} נתקן 🔧</a></section>
  <section class="card"><h3>📖 פתרונות לשאלות שכדאי לחזור עליהן</h3>${R.qs.map((q, i) => (R.res[i] ? '' : `<details class="wrong"><summary><b>שאלה ${i + 1}</b> · ${TNAMES[q.topic]}</summary><div class="prompt">${q.prompt}</div>${q.visual ? `<div class="visual">${q.visual}</div>` : ''}<p>התשובה שלך: ${respText(q, R.resp[i])}</p><p>התשובה הנכונה: <b>${q.answerText}</b></p><a class="btn primary fixbtn" href="#/exam/fix/${i}">🔧 {בואי|בוא} נתקן — שלב אחר שלב</a><div class="solution">${q.solution}</div></details>`)).join('')}</section>` : '<section class="card center"><h3>אין אף טעות! מושלם! 🏆</h3></section>'}`;
  $('#newexam').onclick = () => { S.exam = R.short ? { qs: makeExam(true), resp: {}, flags: {}, i: 0, short: true } : { qs: makeExam(), resp: {}, flags: {}, i: 0 }; save(); go('#/exam'); };
  if (R.score >= 70) confetti(220); sfx('done');
});

// =================== הישגים והאימונים שלי ===================
route(/^#\/achievements$/, () => {
  const weak = allSubs().filter((s) => subStat(s).rounds && subStat(s).last < 70);
  app.innerHTML = `${topbar('🥇 ההישגים שלי')}
  <section class="stats">
    <div class="stat"><span class="stat-ico">⭐</span><b>${S.stars}</b><small>כוכבים</small></div>
    <div class="stat"><span class="stat-ico">✔</span><b>${S.correct}</b><small>תשובות נכונות</small></div>
    <div class="stat"><span class="stat-ico">{E}</span><b>${S.rounds}</b><small>אימונים</small></div>
  </section>
  <section class="card"><h3>המדליות שלי</h3><div class="medals">${MEDALS.map((m) => `<div class="medal ${S.medals[m.id] ? 'got' : 'locked'}">${medalSVG(m.tone, m.icon, 64)}<b>${m.name}</b><small>${m.desc}</small></div>`).join('')}</div></section>
  <section class="card"><h3>📒 האימונים שלי</h3>${[...TOPICS, BONUS, CHALLENGE].map((t) => `<div class="my-topic"><h4>${temo(t)} ${t.title}</h4>${t.subs.map((s) => { const st = subStat(s); return `<a class="my-sub" href="#/sub/${s}"><span>${SUBS[s].title}</span><span class="badges">${st.learned ? '📖' : '<i>📖</i>'}${st.guided ? '💕' : '<i>💕</i>'}${st.rounds ? '🏅' : '<i>🏅</i>'}${mastered(s) ? '🏆' : ''}</span><span class="pct">${st.rounds ? st.best + '%' : '—'}</span></a>`; }).join('')}</div>`).join('')}
  <p class="small">📖 למדתי · 💕 תרגלתי יחד · 🏅 התאמנתי לבד · 🏆 {שולטת|שולט} (80% ומעלה ברמת אימון או מבחן)</p></section>
  <section class="card"><h3>💪 מה כדאי לחזק</h3>${weak.length || S.review.length ? `<ul>${weak.map((s) => `<li><a href="#/sub/${s}">${SUBS[s].title}</a> — בפעם האחרונה: ${subStat(s).last}%</li>`).join('')}${S.review.length ? `<li><a href="#/review">${S.review.length} תרגילים שמורים לחיזוק</a></li>` : ''}</ul>` : '<p>כרגע אין נושא שדורש חיזוק — מעולה! 🌟</p>'}</section>
  <section class="card share-card"><h3>📤 דוח להורים</h3><p>סיכום קצר של ההתקדמות — נשלח רק דרך הוואטסאפ שלך, לאן {שתבחרי|שתבחר}. שום מידע לא נשמר מחוץ למכשיר.</p><a class="btn primary big wa" id="report" href="${reportLink()}" target="_blank" rel="noopener">שליחה בוואטסאפ 💬</a><details class="rep-prev"><summary>מה יישלח?</summary><pre>${reportText().replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre></details></section>
  ${S.exams.length ? `<section class="card"><h3>🏆 מבחנים לדוגמה</h3><ul>${S.exams.slice(-8).reverse().map((e) => `<li>${new Date(e.date).toLocaleDateString('he-IL')} — ${e.short ? 'מבחן קצר, ' : ''}ציון <b>${e.score}</b></li>`).join('')}</ul>${S.lastExam ? '<a class="btn soft" href="#/exam/results">לתוצאות המבחן האחרון</a>' : ''}</section>` : ''}`;
});

function reportText() {
  const p = cur(), sub = (s) => SUBS[s].title;
  const tp = TOPICS.map((t) => `• ${t.title}: ${Math.round(t.subs.reduce((a, s) => a + subProgress(s), 0) / t.subs.length)}%`).join('\n');
  const strong = allSubs().filter((s) => mastered(s) || (subStat(s).rounds && subStat(s).last >= 80));
  const weak = allSubs().filter((s) => subStat(s).rounds && subStat(s).last < 70);
  const notYet = allSubs().filter((s) => !subStat(s).rounds && !subStat(s).guided);
  const ex = S.exams.length ? S.exams[S.exams.length - 1] : null;
  return [`🎀 דוח התקדמות במתמטיקה — ${p.name}`, `התקדמות כללית: ${overall()}%`, `⭐ ${S.stars} כוכבים · ✔ ${S.correct} תשובות נכונות · ${S.rounds} אימונים`, ex ? `🏆 ${ex.short ? 'מבחן קצר' : 'מבחן לדוגמה'} אחרון: ${ex.score}/100` : '🏆 עוד לא נעשה מבחן לדוגמה', '', 'לפי נושאים:', tp, '',
    strong.length ? `💪 חזק: ${strong.slice(0, 6).map(sub).join(', ')}` : '', weak.length ? `🌱 כדאי לחזק: ${weak.slice(0, 6).map(sub).join(', ')}` : '', notYet.length ? `📌 עוד לא תורגל: ${notYet.slice(0, 6).map(sub).join(', ')}${notYet.length > 6 ? ' ועוד' : ''}` : '✅ כל הנושאים תורגלו!', '', `נשלח מהאפליקציה: ${location.origin}${location.pathname}`].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
}
const reportLink = () => `https://wa.me/?text=${encodeURIComponent(reportText())}`;

// =================== דף עבודה להדפסה ===================
const PRINTABLE = (q) => q.answer.kind !== 'match' && !q.picChoices && !/{גררי|גרור}/.test(q.prompt);
// גרסת נייר לתרגילים של לחיצה: אותו ציור בלי סימון, ו"סמני / צבעי / ציירי" במקום "לחצי"
function paperQ(q) {
  const k = q.answer.kind, I = q.inter; let prompt = q.prompt, visual = q.visual || '';
  if (k === 'shade') { visual = I.shape === 'pie' ? pie(I.parts, [], { size: 150 }) : fbar(I.parts, [], { width: 260, height: 50 }); prompt = prompt.replace('{לחצי|לחץ} על החלקים כדי לצבוע', '{צבעי|צבע}'); }
  if (k === 'nl') { visual = numberLine({ max: I.max, div: I.div }); prompt = prompt.replace('{לחצי|לחץ} על ישר המספרים במקום של', '{סמני|סמן} על ישר המספרים את').replace('{לחצי|לחץ} על המקום של', '{סמני|סמן} על הישר את'); }
  if (k === 'sides') { visual = quad({ pts: I.pts, rightAngles: I.right, size: 190 }); prompt = prompt.replace('{לחצי|לחץ} על שתי צלעות', '{כתבי|כתוב} את השמות של שתי צלעות'); }
  if (k === 'bar') { visual = barChart(I); prompt = prompt.replace('{לחצי|לחץ} בתוך המסגרת המקווקוות כדי לצייר', '{ציירי|צייר}'); }
  prompt = prompt.replace(/\{לחצי\|לחץ\} על/g, '{סמני|סמן} את').replace(/\{לחצי\|לחץ\}/g, '{סמני|סמן}');
  return { prompt, visual, paper: ['shade', 'nl', 'bar'].includes(k) };
}
route(/^#\/print$/, () => {
  const subs = [...TOPICS].flatMap((t) => t.subs.map((s) => ({ s, t })));
  app.innerHTML = `${topbar('🖨️ דף עבודה להדפסה')}
  <section class="card print-pick">
    <p>{בחרי|בחר} נושא ורמה, ונכין 5 דפים שונים, 10 תרגילים בכל דף — ודף תשובות לכולם בסוף.</p>
    <label>נושא<select id="psub">${TOPICS.map((t) => `<optgroup label="${t.title}">${t.subs.map((s) => `<option value="${s}">${SUBS[s].title}</option>`).join('')}</optgroup>`).join('')}<option value="mix">🎯 ערבוב מכל הנושאים</option></select></label>
    <div class="lv-row">${[1, 2, 3].map((l) => `<label class="lvopt"><input type="radio" name="plv" value="${l}" ${l === 2 ? 'checked' : ''}> ${LEVELS[l].icon} ${LEVELS[l].name}</label>`).join('')}</div>
    <button class="btn primary big" id="mk">להכנת הדף 🖨️</button>
  </section>`;
  $('#mk').onclick = () => { const s = $('#psub').value, l = +$('input[name=plv]:checked').value; go(`#/print/${s}/${l}`); };
});
route(/^#\/print\/(\w+)\/([123])$/, (sub, lv) => {
  if (sub !== 'mix' && !SUBS[sub]) return go('#/print');
  const L = +lv, qs = [], seen = new Set(), pool = sub === 'mix' ? allSubs() : [sub];
  const PAGES = 5, PER = 10;
  const lvls = [L, L, L, L === 3 ? 2 : L + 1, L === 1 ? 3 : L - 1];
  for (let k = 0; qs.length < PAGES * PER && k < 6000; k++) { const q = generate(pool[k % pool.length], k < 2500 ? L : lvls[k % 5]); if (!PRINTABLE(q) || seen.has(q.prompt + (q.visual || ''))) continue; seen.add(q.prompt + (q.visual || '')); qs.push(q); }
  const pages = []; for (let i = 0; i < qs.length; i += PER) pages.push(qs.slice(i, i + PER));
  const title = sub === 'mix' ? 'ערבוב מכל הנושאים' : SUBS[sub].title, ABC = ['א', 'ב', 'ג', 'ד', 'ה'];
  app.innerHTML = `${topbar('🖨️ דף עבודה', '#/print')}
  <div class="actions center no-print"><button class="btn primary big" id="doPrint">הדפסה 🖨️ (${pages.length} דפים + תשובות)</button><a class="btn soft" href="#/print/${sub}/${lv}" id="again">דפים אחרים 🔁</a></div>
  ${pages.map((pg, pi) => `<section class="sheet">
    <header class="sh-head"><h2>${title} · ${LEVELS[L].icon} ${LEVELS[L].name} · דף ${pi + 1}</h2><p>שם: ____________ &nbsp; תאריך: ________</p></header>
    <ol class="sh-list">${pg.map((q) => { const P = paperQ(q); return `<li><div class="prompt">${P.prompt}</div>${P.visual ? `<div class="visual">${P.visual}</div>` : ''}${P.paper ? '' : q.answer.kind === 'mc' || q.answer.kind === 'multi' ? `<div class="sh-mc">${q.choices.map((c, i) => `<span>${ABC[i]}. ${c}</span>`).join('')}</div>` : '<div class="sh-work"><span>פתרון:</span></div><div class="sh-ans">תשובה: __________</div>'}</li>`; }).join('')}</ol>
  </section>`).join('')}
  <section class="sheet answers">
    <header class="sh-head"><h2>✔ דף תשובות — ${title}</h2></header>
    ${pages.map((pg, pi) => `<h3 class="sh-pg">דף ${pi + 1}</h3><ol class="sh-key">${pg.map((q) => `<li>${q.answer.kind === 'mc' ? `${ABC[q.answer.correct]}. ` : q.answer.kind === 'multi' ? `${q.answer.correct.map((i) => ABC[i]).join(', ')}. ` : ''}<b>${q.answerText}</b></li>`).join('')}</ol>`).join('')}
  </section>`;
  $('#doPrint').onclick = () => window.print();
  $('#again').onclick = (e) => { e.preventDefault(); render(); };
});

// =================== לוח הכפל ===================
let tbl = null, tr = null, tc = null, paintTable = null;
function buildTable() {
  tbl = document.createElement('div');
  tbl.className = 'modal-back'; tbl.id = 'tableModal';
  tbl.innerHTML = `<div class="modal table-modal" role="dialog" aria-modal="true" aria-labelledby="tt">
    <div class="modal-head"><h2 id="tt">🔢 לוח הכפל שלי</h2><button class="btn ghost close" aria-label="סגירה">✕</button></div>
    <div class="t-display" dir="ltr" aria-live="polite"></div>
    <div class="t-wrap"><table class="mtable" dir="ltr"><tbody>${[...Array(11)].map((_, r) => `<tr>${[...Array(11)].map((_, c) => (r === 0 && c === 0 ? '<th class="corner">×</th>' : r === 0 ? `<th data-c="${c}">${c}</th>` : c === 0 ? `<th data-r="${r}">${r}</th>` : `<td data-r="${r}" data-c="${c}">${r * c}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="t-tip">💡 <b>גם לחילוק!</b> כדי לפתור ${M('56 ÷ 7')}, {חפשי|חפש} בשורה של 7 את המספר 56 {ובדקי|ובדוק} באיזו עמודה הוא נמצא — בעמודה של 8. לכן ${M('56 ÷ 7 = 8')}.</p>
  </div>`;
  document.body.appendChild(tbl);
  const paint = () => {
    $$('td,th', tbl).forEach((x) => x.classList.remove('hr', 'hc', 'hx'));
    $$(`[data-r="${tr}"]`, tbl).forEach((x) => x.classList.add('hr'));
    $$(`[data-c="${tc}"]`, tbl).forEach((x) => x.classList.add('hc'));
    const cell = tr && tc && $(`td[data-r="${tr}"][data-c="${tc}"]`, tbl); cell && cell.classList.add('hx');
    $('.t-display', tbl).innerHTML = !tr && !tc ? '<span class="t-empty" dir="rtl">{לחצי|לחץ} על משבצת בלוח 👇</span>' : `<span class="tr${tr ? '' : ' q'}">${tr || '?'}</span> × <span class="tc${tc ? '' : ' q'}">${tc || '?'}</span> = <span class="tx${tr && tc ? '' : ' q'}">${tr && tc ? tr * tc : '?'}</span>`;
  };
  tbl.addEventListener('click', (e) => {
    const t = e.target.closest('td,th,button');
    if (e.target === tbl || (t && t.classList.contains('close'))) return closeTable(true);
    if (!t) return;
    if (t.matches('td')) { tr = +t.dataset.r; tc = +t.dataset.c; }
    else if (t.matches('th[data-r]')) tr = +t.dataset.r;
    else if (t.matches('th[data-c]')) tc = +t.dataset.c;
    paint();
  });
  paintTable = paint;
}
let lastFocus = null;
function openTable(o = {}) { if (!tbl) buildTable(); tr = o.r || null; tc = o.c || null; paintTable(); if (tr) setTimeout(() => { const c = $(`th[data-r="${tr}"]`, tbl); c && c.scrollIntoView({ block: 'nearest' }); }, 50); lastFocus = document.activeElement; tbl.classList.add('show'); document.body.classList.add('noscroll'); $('.close', tbl).focus(); }
function closeTable(restore) { if (!tbl || !tbl.classList.contains('show')) return; tbl.classList.remove('show'); document.body.classList.remove('noscroll'); if (restore && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTable(true); });
document.addEventListener('click', (e) => { if (e.target.closest('#fab')) openTable(); });
document.addEventListener('open-table', (e) => openTable(e.detail || {}));

// =================== אפקטים ===================
const toastMsg = (m) => toast(m);
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.classList.add('show'), 10); setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2200); }
function sparkle(el) {
  if (!el) return; const r = el.getBoundingClientRect();
  for (let i = 0; i < 10; i++) { const s = document.createElement('span'); s.className = 'spark'; s.textContent = pick(theme().sparks); s.style.left = r.left + r.width * Math.random() + 'px'; s.style.top = r.top + Math.min(r.height, 300) * Math.random() + 'px'; document.body.appendChild(s); setTimeout(() => s.remove(), 1200); }
}
function confetti(n = 150) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const W = (c.width = innerWidth * devicePixelRatio), H = (c.height = innerHeight * devicePixelRatio); const x = c.getContext('2d');
  const cols = theme().confetti;
  const ps = [...Array(n)].map(() => ({ x: Math.random() * W, y: -Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.2, s: (5 + Math.random() * 8) * devicePixelRatio, c: pick(cols), k: Math.random() < 0.25 ? 'rib' : Math.random() < 0.5 ? 'c' : 'r' }));
  let t = 0; const step = () => {
    x.clearRect(0, 0, W, H); t++;
    for (const p of ps) { p.x += p.vx + Math.sin((t + p.y) / 30); p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.strokeStyle = 'rgba(0,0,0,.08)';
      if (p.k === 'c') { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 6.28); x.fill(); x.stroke(); } else if (p.k === 'r') { x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); } else { x.lineWidth = 3 * devicePixelRatio; x.strokeStyle = p.c; x.beginPath(); x.moveTo(-p.s, 0); x.bezierCurveTo(-p.s / 2, -p.s, p.s / 2, p.s, p.s, 0); x.stroke(); }
      x.restore(); }
    if (t < 220) requestAnimationFrame(step); else c.remove();
  };
  step();
}

// =================== PWA ===================
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
startGx();
render();
