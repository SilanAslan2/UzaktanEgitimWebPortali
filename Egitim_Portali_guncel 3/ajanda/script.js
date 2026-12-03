'use strict';
/* =====================================================================
   Dijital Ajanda — modüller:
   1) Yardımcılar  2) Durum (State + localStorage)  3) Sayfa üretimi
   4) Sayfa çevirme motoru  5) Süs sistemi  6) Kişiselleştirme paneli
   7) Gün penceresi (görevler)  8) Olaylar / başlangıç
   ===================================================================== */

/* ---------- 1) YARDIMCILAR ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DAYS = ['PAZARTESİ', 'SALI', 'ÇARŞAMBA', 'PERŞEMBE', 'CUMA', 'CUMARTESİ', 'PAZAR'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = d => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -((d.getDay() + 6) % 7));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Seçenek kataloğu: yeni tema / sticker eklemek için sadece bu listeleri genişlet */
const CFG = {
  covers: ['#4b382a', '#2f4a5a', '#6b2f3a', '#3d5a3a', '#3b3f7a', '#b4546b', '#c58b3a', '#2b2b30'],
  tex: [['leather', 'Deri'], ['linen', 'Keten'], ['dots', 'Puantiye'], ['stripes', 'Çizgili'], ['plain', 'Düz']],
  paper: [['cream', 'Krem'], ['white', 'Beyaz'], ['grid', 'Kareli'], ['dots', 'Noktalı']],
  bg: [['cloud', 'Bulut'], ['mint', 'Nane'], ['dawn', 'Şafak'], ['night', 'Gece']],
  fonts: { 'Caveat': "'Caveat', cursive", 'Kalam': "'Kalam', cursive", 'Patrick Hand': "'Patrick Hand', cursive", 'Lora': "'Lora', serif", 'Inter': "'Inter', sans-serif" },
  inks: ['#4b382a', '#1f3a6b', '#5a2a6b', '#222222', '#0f6b5a', '#a1313f'],
  accents: ['#e07a5f', '#3d85c6', '#8e6bbf', '#2a9d8f', '#e9a23b', '#d6537a'],
  emoji: ['⭐', '📌', '❤️', '🎯', '📖', '✅', '🔥', '🎉', '💡', '📝', '⏰', '🌟', '🌸', '🍀', '☕', '🎧', '📚', '✏️', '🧠', '🚀', '🌈', '🐱', '🦋', '🍓'],
  washi: [
    'repeating-linear-gradient(45deg,#f6b8c8 0 8px,#fff 8px 16px)',
    'repeating-linear-gradient(90deg,#9ed8c6 0 10px,#d9f3ea 10px 20px)',
    'radial-gradient(#fff 2px,transparent 2.5px) 0 0/12px 12px,#f4a261',
    'linear-gradient(90deg,#b8c0ff,#ffc8dd)',
    'repeating-linear-gradient(-45deg,#ffe08a 0 6px,#fff3c4 6px 12px)',
    'repeating-linear-gradient(0deg,#cdb4db 0 4px,#e9dcf2 4px 8px)'
  ],
  notes: ['#fff3a3', '#ffd1dc', '#c9f0d4', '#cfe4ff']
};
const DEF = { cover: '#4b382a', tex: 'leather', paper: 'cream', bg: 'cloud', font: 'Caveat', ink: '#4b382a', accent: '#e07a5f', fs: 1 };

/* ---------- 2) DURUM ---------- */
const KEY = 'dijital-ajanda.v2';
const S = { tasks: {}, items: {}, notes: {}, set: { ...DEF } };   // tasks[tarih]=[{text,done}] · items[haftaPazartesi]=[süs] · set=tema
try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(S.tasks, d.tasks); Object.assign(S.items, d.items); Object.assign(S.notes, d.notes); Object.assign(S.set, d.set); } catch { }
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }, 250); };

let ws = mondayOf(new Date());                       // görünen haftanın pazartesisi
const todayIso = iso(new Date());
let Z = Math.max(1, ...Object.values(S.items).flat().map(o => o.z || 1));   // süs katman sayacı
let lastSide = 'r';                                  // süslerin ekleneceği sayfa

function applySettings() {
  const r = document.documentElement, s = S.set;
  r.style.setProperty('--cover', s.cover); r.style.setProperty('--ink', s.ink); r.style.setProperty('--accent', s.accent);
  r.style.setProperty('--font', CFG.fonts[s.font] || CFG.fonts.Caveat); r.style.setProperty('--fs', s.fs);
  r.dataset.tex = s.tex; r.dataset.paper = s.paper; r.dataset.bg = s.bg;
  $$('#panel [data-k]').forEach(b => {
    if (b.type === 'color') b.value = s[b.dataset.k];
    else if (b.type === 'range') b.value = s[b.dataset.k];
    else b.classList.toggle('on', String(s[b.dataset.k]) === b.dataset.v);
  });
}

/* ---------- 3) SAYFA ÜRETİMİ ---------- */
const weekLabel = w => { const th = addDays(w, 3); return `${MONTHS[th.getMonth()]} ${th.getFullYear()} · <b>${Math.ceil(th.getDate() / 7)}. Hafta</b>`; };
function dayBox(w, i) {
  const d = addDays(w, i), k = iso(d), t = S.tasks[k] || [];
  return `<div class="day${k === todayIso ? ' today' : ''}${i > 4 ? ' wk' : ''}" data-k="${k}" data-t="${DAYS[i]} ${d.getDate()} ${MONTHS[d.getMonth()]}"><div class="dh"><b>${d.getDate()}</b><span>${DAYS[i]}</span>${t.length ? `<em>${t.filter(x => x.done).length}/${t.length}</em>` : ''}</div><ul class="tl">${t.slice(0, 4).map(x => `<li class="${x.done ? 'done' : ''}">${esc(x.text)}</li>`).join('')}${t.length > 4 ? `<li class="more">+${t.length - 4} daha</li>` : ''}</ul></div>`;
}
function itemHtml(o) {
  const body = o.t === 'e' ? `<span class="em">${o.c}</span>`
    : o.t === 'w' ? `<span class="wa" style="background:${CFG.washi[o.c]}"></span>`
    : `<div class="nh"></div><div class="nt" contenteditable="true" spellcheck="false">${esc(o.txt || '')}</div>`;
  const bg = o.t === 'n' ? `background:${CFG.notes[o.c]};` : '';
  return `<div class="it ${o.t}" data-id="${o.id}" style="${bg}left:${o.x}%;top:${o.y}%;z-index:${o.z};--r:${o.r}deg;--s:${o.s}">${body}</div>`;
}
const decoHtml = (w, side) => (S.items[iso(w)] || []).filter(o => o.side === side).map(itemHtml).join('');
const weekTasks = w => [0, 1, 2, 3, 4, 5, 6].flatMap(i => S.tasks[iso(addDays(w, i))] || []);
const rangeLabel = w => { const a = w, b = addDays(w, 6); return `${a.getDate()} ${MONTHS[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MONTHS[b.getMonth()].slice(0, 3)}`; };
const pageHtml = (w, side) => {
  const th = addDays(w, 3), wt = weekTasks(w);
  const head = side === 'l'
    ? `<span>${MONTHS[th.getMonth()]} ${th.getFullYear()}</span><small>${Math.ceil(th.getDate() / 7)}. Hafta</small>`
    : `<span>${rangeLabel(w)}</span><small>${wt.filter(x => x.done).length}/${wt.length} görev</small>`;
  const cells = side === 'l' ? [0, 1, 2, 3].map(i => dayBox(w, i)).join('')
    : [4, 5, 6].map(i => dayBox(w, i)).join('') + `<div class="wnote"><div class="dh"><span>📝 HAFTALIK NOTLAR</span></div><div class="wn" contenteditable="true" spellcheck="false" data-w="${iso(w)}">${esc(S.notes[iso(w)] || '')}</div></div>`;
  return `<div class="ph">${head}</div><div class="grid">${cells}</div><div class="deco" data-w="${iso(w)}">${decoHtml(w, side)}</div>`;
};

const book = $('#book'), spread = $('#spread'), leaf = $('#leaf'), pl = $('#pl'), pr = $('#pr');
const renderBase = () => { pl.innerHTML = pageHtml(ws, 'l'); pr.innerHTML = pageHtml(ws, 'r'); deselect(); };
const renderDeco = side => { const p = side === 'l' ? pl : pr; $('.deco', p).innerHTML = decoHtml(ws, side); };

/* Ay / yıl seçimi */
MONTHS.forEach((m, i) => $('#month-sel').add(new Option(m, i)));
for (let y = 2020; y <= 2035; y++) $('#year-sel').add(new Option(y, y));
const sync = () => { const th = addDays(ws, 3); $('#month-sel').value = th.getMonth(); $('#year-sel').value = th.getFullYear(); };
function goMonth() {
  const y = +$('#year-sel').value, m = +$('#month-sel').value;
  let w = mondayOf(new Date(y, m, 1));
  if (addDays(w, 3).getMonth() !== m) w = addDays(w, 7);
  ws = w; renderBase(); sync();
}
$('#month-sel').onchange = $('#year-sel').onchange = goMonth;
$('#today-btn').onclick = () => { ws = mondayOf(new Date()); renderBase(); sync(); };

/* ---------- 4) SAYFA ÇEVİRME MOTORU ----------
   Tek kaynak: spread üzerindeki --p (0→1). CSS bu değerden dönüş, bükülme, gölge ve ışığı türetir.
   • Buton / klavye : CSS geçişi (cubic-bezier) --p'yi 0→1 götürür.
   • Fare sürükleme : yay (spring) fiziği --p'yi imlecin ardından yumuşakça takip ettirir;
                      bırakınca hız korunarak tamamlanır veya geri döner (sert geçiş yok). */
const N = 8;                                          // şerit sayısı (style.css'teki 8 ile aynı olmalı)
let dir = 0, busy = false, nextWs = null, justDragged = false, opened = false;
const setP = p => spread.style.setProperty('--p', p.toFixed(4));
const slice = (page, idx, cls) => `<div class="pgc" style="margin-left:${-idx * 100}%"><div class="pg ${cls}">${page}</div><i class="sh"></i></div>`;
function leafHtml(fp, bp, d) {                        // içten dışa: son şerit en içte
  let inner = '';
  for (let i = N - 1; i >= 0; i--) {
    const fi = d > 0 ? i : N - 1 - i, bi = d > 0 ? N - 1 - i : i;
    inner = `<div class="strip${i ? ' c' : ''}"><div class="face front">${slice(fp, fi, d > 0 ? 'r' : 'l')}</div><div class="face back">${slice(bp, bi, d > 0 ? 'l' : 'r')}</div>${inner}</div>`;
  }
  return inner;
}
function prepare(d) {
  dir = d; nextWs = addDays(ws, 7 * d); cur = vel = 0;
  spread.dataset.dir = d > 0 ? 'next' : 'prev';
  leaf.className = 'leaf ' + (d > 0 ? 'next' : 'prev');
  if (d > 0) { leaf.innerHTML = leafHtml(pageHtml(ws, 'r'), pageHtml(nextWs, 'l'), 1);  pr.innerHTML = pageHtml(nextWs, 'r'); }
  else       { leaf.innerHTML = leafHtml(pageHtml(ws, 'l'), pageHtml(nextWs, 'r'), -1); pl.innerHTML = pageHtml(nextWs, 'l'); }
  deselect(); spread.classList.add('flipping');
}
function finish(done) {
  if (done) ws = nextWs;
  spread.classList.add('drag'); setP(0);              // geçişsiz sıfırla
  spread.classList.remove('flipping'); leaf.innerHTML = ''; renderBase(); sync();
  void spread.offsetWidth; spread.classList.remove('drag'); dir = 0; busy = false;
}
/* Buton / klavye: CSS cubic-bezier geçişi */
function settle(done) {
  spread.style.setProperty('--dur', REDUCED ? '0s' : '.95s');
  spread.classList.remove('drag');
  let ended = false;
  const fin = () => { if (ended) return; ended = true; spread.removeEventListener('transitionend', onEnd); finish(done); };
  const onEnd = e => { if (e.target === spread) fin(); };
  spread.addEventListener('transitionend', onEnd);
  setTimeout(fin, REDUCED ? 30 : 1100);
  setP(done ? 1 : 0);
}
function turn(d) {
  if (busy || !opened) return;
  busy = true; prepare(d); void spread.offsetWidth; settle(true);
}
$('#next').onclick = () => turn(1);
$('#prev').onclick = () => turn(-1);

/* Fare sürükleme: yay fiziği */
let cur = 0, vel = 0, tgt = 0, raf = 0, last = 0, K = 320, C = 36, holding = false, onRest = null;
function loop(t) {
  const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
  vel += (K * (tgt - cur) - C * vel) * dt; cur += vel * dt;
  if (cur < 0 || cur > 1) { cur = clamp(cur, 0, 1); vel = 0; }
  setP(cur);
  if (!holding && Math.abs(tgt - cur) < .002 && Math.abs(vel) < .05) { raf = 0; setP(cur = tgt); return onRest && onRest(); }
  raf = requestAnimationFrame(loop);
}
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };

let drag = null;
spread.addEventListener('pointerdown', e => {         // süs sürükleme önce işlenir (aşağıda)
  if (!opened || busy || e.button > 0 || e.target.closest('.it, .leaf, .wn')) return;
  drag = { x: e.clientX, on: false };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (!drag.on) {
    if (Math.abs(dx) < 8) return;
    drag.on = true; busy = true; holding = true; K = 320; C = 36;
    prepare(dx < 0 ? 1 : -1); spread.classList.add('drag'); run();
  }
  tgt = clamp((dir > 0 ? -dx : dx) / (spread.getBoundingClientRect().width / 2), 0, 1);
});
addEventListener('pointerup', () => {
  if (!drag) return;
  if (drag.on) {
    justDragged = true; setTimeout(() => justDragged = false, 60);
    const done = vel > 1.2 ? true : vel < -1.2 ? false : tgt > .35;   // hızlı savurma da sayılır
    holding = false; tgt = done ? 1 : 0; K = 140; C = 21; onRest = () => finish(done); run();
  }
  drag = null;
});

/* ---------- 5) SÜS SİSTEMİ (emoji · washi bant · yapışkan not) ---------- */
let sel = null, idrag = null;
const ictl = $('#ictl');
const itemOf = el => (S.items[el.parentNode.dataset.w] || []).find(o => o.id === el.dataset.id);
const paint = (el, o) => { el.style.setProperty('--r', o.r + 'deg'); el.style.setProperty('--s', o.s); };
function select(el) {
  deselect(); const o = el && itemOf(el); if (!o) return;
  sel = { o, el }; el.classList.add('sel'); ictl.hidden = false;
}
function deselect() { if (sel) sel.el.classList.remove('sel'); sel = null; ictl.hidden = true; }

function addItem(t, c) {
  const k = iso(ws), side = lastSide;
  const o = { id: uid(), t, c, side, x: 25 + Math.random() * 50, y: 25 + Math.random() * 50, r: Math.round(Math.random() * 30 - 15), s: 1, z: ++Z, txt: '' };
  (S.items[k] = S.items[k] || []).push(o); renderDeco(side); save();
  select($(`.it[data-id="${o.id}"]`, side === 'l' ? pl : pr));
}
spread.addEventListener('pointerdown', e => {
  const it = e.target.closest('.it');
  if (!it || busy || it.closest('.leaf')) return;
  const o = itemOf(it); if (!o) return;
  lastSide = o.side; select(it); o.z = ++Z; it.style.zIndex = o.z;
  if (e.target.closest('.nt')) return;                   // not metnini düzenlerken sürükleme yok
  idrag = { it, o, r: it.parentNode.getBoundingClientRect(), x: e.clientX, y: e.clientY, ox: o.x, oy: o.y, moved: false };
  e.preventDefault(); e.stopImmediatePropagation();
});
addEventListener('pointermove', e => {
  if (!idrag) return;
  const { o, it, r } = idrag, dx = e.clientX - idrag.x, dy = e.clientY - idrag.y;
  if (Math.abs(dx) + Math.abs(dy) > 3) idrag.moved = true;
  o.x = clamp(idrag.ox + dx / r.width * 100, 2, 98); o.y = clamp(idrag.oy + dy / r.height * 100, 2, 98);
  it.style.left = o.x + '%'; it.style.top = o.y + '%';
});
addEventListener('pointerup', () => {
  if (!idrag) return;
  if (idrag.moved) { justDragged = true; setTimeout(() => justDragged = false, 60); }
  idrag = null; save();
});
spread.addEventListener('input', e => { const wn = e.target.closest('.wn'); if (wn) { S.notes[wn.dataset.w] = wn.textContent; save(); return; } const it = e.target.closest('.it.n'); const o = it && itemOf(it); if (o) { o.txt = e.target.textContent; save(); } });
spread.addEventListener('pointerdown', e => { if (!e.target.closest('.it')) { lastSide = e.target.closest('#pl') ? 'l' : 'r'; } }, true);
document.addEventListener('pointerdown', e => { if (!e.target.closest('.it, #ictl, #panel')) deselect(); });
ictl.addEventListener('click', e => {
  const a = e.target.closest('button')?.dataset.a; if (!a || !sel) return;
  const { o, el } = sel;
  if (a === 'rl') o.r -= 15; else if (a === 'rr') o.r += 15;
  else if (a === 'zi') o.s = Math.min(3, +(o.s * 1.15).toFixed(2)); else if (a === 'zo') o.s = Math.max(.4, +(o.s / 1.15).toFixed(2));
  else if (a === 'del') { S.items[iso(ws)] = S.items[iso(ws)].filter(x => x !== o); el.remove(); deselect(); save(); return; }
  paint(el, o); save();
});

/* ---------- 6) KİŞİSELLEŞTİRME PANELİ ---------- */
const panel = $('#panel');
const chips = (k, list) => list.map(([v, l]) => `<button class="chip" data-k="${k}" data-v="${v}">${l}</button>`).join('');
const sws = (k, list) => list.map(v => `<button class="sw" data-k="${k}" data-v="${v}" style="background:${v}" aria-label="${v}"></button>`).join('');
panel.innerHTML = `
<div class="ph2"><b>🎨 Kişiselleştir</b><button id="pclose" aria-label="Kapat">✕</button></div>
<div class="tabs"><button data-tab="t1" class="on">Tema</button><button data-tab="t2">Süsler</button><button data-tab="t3">Yazı</button></div>
<section data-sec="t1" class="on">
  <h4>Kapak rengi</h4><div class="row">${sws('cover', CFG.covers)}<input type="color" data-k="cover" aria-label="Özel renk"></div>
  <h4>Kapak dokusu</h4><div class="row">${chips('tex', CFG.tex)}</div>
  <h4>Sayfa kâğıdı</h4><div class="row">${chips('paper', CFG.paper)}</div>
  <h4>Çalışma alanı</h4><div class="row">${chips('bg', CFG.bg)}</div>
</section>
<section data-sec="t2">
  <h4>Sticker &amp; emoji</h4><div class="row">${CFG.emoji.map(e => `<button class="em-btn" data-add="e" data-c="${e}">${e}</button>`).join('')}</div>
  <h4>Washi bant</h4><div class="row">${CFG.washi.map((w, i) => `<button class="wa-btn" data-add="w" data-c="${i}" style="background:${w}" aria-label="Bant ${i + 1}"></button>`).join('')}</div>
  <h4>Yapışkan not</h4><div class="row">${CFG.notes.map((c, i) => `<button class="note-btn" data-add="n" data-c="${i}" style="background:${c}">＋</button>`).join('')}</div>
  <p style="margin-top:12px;font-size:12px;opacity:.65">Eklenen süsü sürükleyerek taşı; seçince alttaki çubukla döndür, boyutlandır veya sil. Süsler bulunduğun haftanın sayfasına yapışır.</p>
  <button class="btn danger" id="clear-deco">Bu haftanın süslerini temizle</button>
</section>
<section data-sec="t3">
  <h4>Yazı tipi</h4><div class="row">${Object.keys(CFG.fonts).map(f => `<button class="chip" data-k="font" data-v="${f}" style="font-family:${CFG.fonts[f]}">${f}</button>`).join('')}</div>
  <h4>Yazı rengi</h4><div class="row">${sws('ink', CFG.inks)}<input type="color" data-k="ink" aria-label="Özel yazı rengi"></div>
  <h4>Vurgu rengi</h4><div class="row">${sws('accent', CFG.accents)}<input type="color" data-k="accent" aria-label="Özel vurgu rengi"></div>
  <h4>Yazı boyutu</h4><input type="range" data-k="fs" min=".85" max="1.3" step=".05">
  <button class="btn danger" id="reset-set">Varsayılan temaya dön</button>
</section>`;
const openPanel = on => panel.classList.toggle('open', on ?? !panel.classList.contains('open'));
$('#panel-btn').onclick = () => openPanel();
panel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'pclose') return openPanel(false);
  if (b.dataset.tab) { $$('.tabs button', panel).forEach(x => x.classList.toggle('on', x === b)); $$('section', panel).forEach(s => s.classList.toggle('on', s.dataset.sec === b.dataset.tab)); return; }
  if (b.dataset.add) return addItem(b.dataset.add, b.dataset.add === 'e' ? b.dataset.c : +b.dataset.c);
  if (b.id === 'clear-deco') { S.items[iso(ws)] = []; renderBase(); save(); return; }
  if (b.id === 'reset-set') { Object.assign(S.set, DEF); applySettings(); save(); return; }
  if (b.dataset.k) { S.set[b.dataset.k] = b.dataset.v; applySettings(); save(); }
});
panel.addEventListener('input', e => {
  const k = e.target.dataset.k; if (!k) return;
  S.set[k] = k === 'fs' ? +e.target.value : e.target.value; applySettings(); save();
});

/* ---------- 7) GÜN PENCERESİ (görev ekle / düzenle / sil) ---------- */
const modal = $('#todo-modal'), todoList = $('#todo-list'), todoInput = $('#todo-input');
let activeKey = '';
function renderTodos() {
  todoList.innerHTML = (S.tasks[activeKey] || []).map((t, i) =>
    `<li class="${t.done ? 'done' : ''}"><input type="checkbox" data-i="${i}" ${t.done ? 'checked' : ''}><span>${esc(t.text)}</span><button data-a="edit" data-i="${i}" title="Düzenle">✎</button><button data-a="del" data-i="${i}" title="Sil">🗑</button></li>`).join('');
}
function addTodo() {
  const text = todoInput.value.trim(); if (!text) return;
  (S.tasks[activeKey] = S.tasks[activeKey] || []).push({ text, done: false });
  todoInput.value = ''; renderTodos(); renderBase(); save();
}
$('#add-todo-btn').onclick = addTodo;
todoInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });
todoList.addEventListener('click', e => {
  const i = +e.target.dataset.i, list = S.tasks[activeKey];
  if (e.target.dataset.a === 'del') list.splice(i, 1);
  else if (e.target.dataset.a === 'edit') { const v = prompt('Görevi düzenle', list[i].text); if (v && v.trim()) list[i].text = v.trim(); }
  else if (e.target.type === 'checkbox') list[i].done = e.target.checked;
  else return;
  renderTodos(); renderBase(); save();
});
const closeModal = () => { modal.style.display = 'none'; };
$('.close-btn').onclick = closeModal;
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
spread.addEventListener('click', e => {
  if (!opened || justDragged || busy || e.target.closest('.it, .leaf, .wn')) return;
  const box = e.target.closest('.day'); if (!box) return;
  activeKey = box.dataset.k; $('#modal-day-title').textContent = box.dataset.t + ' Planı';
  renderTodos(); modal.style.display = 'flex'; todoInput.focus();
});

/* ---------- 8) OLAYLAR / BAŞLANGIÇ ---------- */
$('#cover-year').textContent = new Date().getFullYear();
const openBook = () => { if (book.classList.contains('open')) return; book.classList.add('open'); setTimeout(() => opened = true, REDUCED ? 0 : 1100); };
$('#cover').onclick = openBook;
$('#cover').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(); } });
function closeBook() { if (busy || !opened) return; opened = false; deselect(); openPanel(false); book.classList.remove('open'); }
$('#close-btn').onclick = closeBook;
document.addEventListener('keydown', e => {
  const typing = e.target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName);
  if (e.key === 'Escape') { if (modal.style.display === 'flex') closeModal(); else if (panel.classList.contains('open')) openPanel(false); else if (sel) deselect(); else closeBook(); }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !typing && modal.style.display !== 'flex') turn(e.key === 'ArrowRight' ? 1 : -1);
  else if ((e.key === 'Delete' || e.key === 'Backspace') && sel && !typing) ictl.querySelector('[data-a=del]').click();
});

applySettings(); renderBase(); sync();