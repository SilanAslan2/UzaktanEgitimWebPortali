const $ = id => document.getElementById(id);
const DAYS = ['PAZARTESİ','SALI','ÇARŞAMBA','PERŞEMBE','CUMA','CUMARTESİ','PAZAR'];
const MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = d => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -((d.getDay() + 6) % 7));
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

let ws = mondayOf(new Date());          // görünen haftanın pazartesisi
const todayIso = iso(new Date());
/* Öğrenciye özel kayıt: panel ajandayı ?u=<kullanıcı adı> ile açar; veriler bu tarayıcıda saklanır */
const SK = 'cagri_ajanda_' + (new URLSearchParams(location.search).get('u') || 'misafir');
const saved = (() => { try { return JSON.parse(localStorage.getItem(SK)) || {}; } catch (e) { return {}; } })();
const tasks = saved.tasks || {}, stickers = saved.stickers || {};
function save() {
    try { localStorage.setItem(SK, JSON.stringify({ tasks, stickers, cover: book.style.getPropertyValue('--cover') || null, ink: book.style.getPropertyValue('--ink') || null })); } catch (e) {}
}

/* ===== MASA EŞYALARI ===== */
[['📚',9,18,96,-10],['🎓',80,16,90,12],['☕',84,60,84,0],['🪴',8,62,110,0],['⏰',22,80,76,-8],
 ['✏️',70,82,70,-35],['📎',30,12,46,25],['🍎',90,36,60,0],['📐',14,40,70,18],['💡',72,6,70,0]]
.forEach(([e,l,t,s,r]) => {
    const p = document.createElement('span');
    p.className = 'prop'; p.textContent = e;
    p.style.cssText = `left:${l}%;top:${t}%;font-size:${s}px;transform:rotate(${r}deg)`;
    $('surface').appendChild(p);
});
$('spiral').innerHTML = '<div class="ring"></div>'.repeat(7);
$('cover-year').textContent = new Date().getFullYear();

/* ===== SAYFA ÜRETİMİ ===== */
const label = w => { const th = addDays(w, 3); return `${MONTHS[th.getMonth()]} ${th.getFullYear()} - <b>${Math.floor((th.getDate()-1)/7)+1}. Hafta</b>`; };
function dayBox(w, i) {
    const d = addDays(w, i), k = iso(d), t = tasks[k] || [];
    return `<div class="day${k === todayIso ? ' today' : ''}" data-k="${k}" data-t="${DAYS[i]} ${d.getDate()} ${MONTHS[d.getMonth()]}"><div class="dh">${DAYS[i]} <b>${d.getDate()}</b></div><ul class="tl">${t.map(x => `<li class="${x.done ? 'done' : ''}">• ${esc(x.text)}</li>`).join('')}</ul></div>`;
}
const pageL = w => `<div class="ph"><span>${label(w)}</span><span class="stk">${(stickers[iso(w)] || []).map((s, i) => `<i data-i="${i}" title="Kaldır">${s}</i>`).join('')}</span></div><div class="grid">${[0,1,2].map(i => dayBox(w, i)).join('')}</div>`;
const pageR = w => `<div class="ph"><span><b>Günlük Planlayıcı</b></span></div><div class="grid">${[3,4,5,6].map(i => dayBox(w, i)).join('')}</div>`;

const bl = $('bl'), br = $('br'), leaf = $('leaf'), book = $('book');
const leafF = leaf.querySelector('.f'), leafB = leaf.querySelector('.b');

function renderBase() { bl.innerHTML = pageL(ws); br.innerHTML = pageR(ws); }

/* ===== AY / YIL SEÇİMİ ===== */
MONTHS.forEach((m, i) => $('month-sel').add(new Option(m, i)));
for (let y = 2020; y <= 2035; y++) $('year-sel').add(new Option(y, y));
function sync() { const th = addDays(ws, 3); $('month-sel').value = th.getMonth(); $('year-sel').value = th.getFullYear(); }
function goMonth() {
    const y = +$('year-sel').value, m = +$('month-sel').value;
    let w = mondayOf(new Date(y, m, 1));
    if (addDays(w, 3).getMonth() !== m) w = addDays(w, 7);
    ws = w; renderBase(); sync();
}
$('month-sel').onchange = $('year-sel').onchange = goMonth;
$('today-btn').onclick = () => { ws = mondayOf(new Date()); renderBase(); sync(); };

/* ===== KİŞİSELLEŞTİRME ===== */
[['cover-sw', ['#1f5f73','#2f8f9d','#5b4bb0','#e0724e'], '--cover'], ['ink-sw', ['#10303a','#1f5f73','#5b4bb0','#222222'], '--ink']]
.forEach(([id, colors, v]) => colors.forEach(c => {
    const b = document.createElement('button');
    b.className = 'sw'; b.style.background = c; b.setAttribute('aria-label', 'Renk ' + c);
    b.onclick = () => { book.style.setProperty(v, c); save(); };
    $(id).appendChild(b);
}));
const tray = $('sticker-tray');
['⭐','📌','❤️','🎯','📖','✅','🔥','🎉','💡','📝','⏰','🌟'].forEach(s => {
    const sp = document.createElement('span'); sp.textContent = s;
    sp.onclick = () => { (stickers[iso(ws)] = stickers[iso(ws)] || []).push(s); save(); renderBase(); tray.hidden = true; };
    tray.appendChild(sp);
});
$('sticker-btn').onclick = () => { tray.hidden = !tray.hidden; };

/* ===== SAYFA ÇEVİRME (buton, ok tuşu, sürükleme) ===== */
let dir = 0, busy = false, nextWs = null, justDragged = false;

function prepare(d) {
    dir = d; nextWs = addDays(ws, 7 * d);
    leaf.className = 'leaf ' + (d > 0 ? 'next' : 'prev');
    leaf.style.transition = 'none'; leaf.style.transform = 'none';
    if (d > 0) { leafF.innerHTML = pageR(ws); leafB.innerHTML = pageL(nextWs); br.innerHTML = pageR(nextWs); }
    else       { leafF.innerHTML = pageL(ws); leafB.innerHTML = pageR(nextWs); bl.innerHTML = pageL(nextWs); }
    leaf.style.display = 'block';
}
const setAngle = p => { leaf.style.transform = `rotateY(${(dir > 0 ? -180 : 180) * p}deg)`; };
function finish(complete) {
    leaf.style.transition = 'transform .6s cubic-bezier(.4,.1,.2,1)';
    setAngle(complete ? 1 : 0);
    setTimeout(() => {
        leaf.style.display = 'none'; leaf.style.transition = 'none';
        if (complete) ws = nextWs;
        renderBase(); sync(); dir = 0; busy = false;
    }, 620);
}
function turn(d) {
    if (busy || !isReady) return;
    busy = true; prepare(d); leaf.getBoundingClientRect(); finish(true);
}
$('next-page').onclick = () => turn(1);
$('prev-page').onclick = () => turn(-1);

let drag = null;
$('stage').addEventListener('pointerdown', e => {
    if (!isReady || busy || e.button > 0) return;
    drag = { x: e.clientX, on: false, p: 0 };
});
window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
        if (Math.abs(dx) < 10) return;
        drag.on = true; busy = true; prepare(dx < 0 ? 1 : -1);
    }
    const half = book.getBoundingClientRect().width / 2;
    drag.p = Math.max(0, Math.min(1, (dir > 0 ? -dx : dx) / half));
    setAngle(drag.p);
});
window.addEventListener('pointerup', () => {
    if (!drag) return;
    if (drag.on) { justDragged = true; setTimeout(() => justDragged = false, 50); finish(drag.p > 0.35); }
    drag = null;
});

/* ===== GÜN PENCERESİ (görev ekle / düzenle / sil) ===== */
const modal = $('todo-modal'), todoList = $('todo-list'), todoInput = $('todo-input');
let activeKey = '';
function renderTodos() {
    todoList.innerHTML = '';
    (tasks[activeKey] || []).forEach((t, i) => {
        const li = document.createElement('li');
        li.className = t.done ? 'done' : '';
        li.innerHTML = `<input type="checkbox" data-i="${i}" ${t.done ? 'checked' : ''}><span>${esc(t.text)}</span><button data-a="edit" data-i="${i}" title="Düzenle">✎</button><button data-a="del" data-i="${i}" title="Sil">🗑</button>`;
        todoList.appendChild(li);
    });
}
function addTodo() {
    const text = todoInput.value.trim();
    if (!text) return;
    (tasks[activeKey] = tasks[activeKey] || []).push({ text, done: false });
    todoInput.value = ''; save(); renderTodos(); renderBase();
}
$('add-todo-btn').onclick = addTodo;
todoInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });
todoList.addEventListener('click', e => {
    const i = +e.target.dataset.i, list = tasks[activeKey];
    if (e.target.dataset.a === 'del') list.splice(i, 1);
    else if (e.target.dataset.a === 'edit') { const v = prompt('Görevi düzenle', list[i].text); if (v && v.trim()) list[i].text = v.trim(); }
    else if (e.target.type === 'checkbox') list[i].done = e.target.checked;
    else return;
    save(); renderTodos(); renderBase();
});
const closeModal = () => { modal.style.display = 'none'; };
document.querySelector('.close-btn').onclick = closeModal;
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

book.addEventListener('click', e => {
    if (!isReady || justDragged || busy) return;
    const st = e.target.closest('.stk i');
    if (st) { stickers[iso(ws)].splice(+st.dataset.i, 1); save(); renderBase(); return; }
    const box = e.target.closest('.day');
    if (!box) return;
    activeKey = box.dataset.k;
    $('modal-day-title').textContent = box.dataset.t + ' Planı';
    renderTodos(); modal.style.display = 'flex'; todoInput.focus();
});

/* ===== MASA SAHNESİ: yakınlaşma / uzaklaşma ===== */
const desk = $('desk'), wrap = $('wrap'), stage = $('stage');
let isZoomed = false, isReady = false, readyTimer = null;

function fitToScreen() {
    const f = Math.min(1, (innerWidth - 32) / wrap.offsetWidth, (innerHeight - 110) / wrap.offsetHeight);
    wrap.style.setProperty('--fit', Math.max(f, .3).toFixed(3));
}
function finishZoom() {
    wrap.classList.remove('anim');
    isReady = isZoomed;                    // iç etkileşim yakınlaşma bitince açılır
}
function setZoom(on) {
    if (isZoomed === on) return;
    isZoomed = on; isReady = false; tray.hidden = true;
    clearTimeout(readyTimer);
    wrap.classList.add('anim');
    desk.classList.toggle('zoomed', on);
    book.classList.toggle('open', on);
    if (on) { stage.removeAttribute('role'); stage.tabIndex = -1; }
    else { stage.setAttribute('role', 'button'); stage.tabIndex = 0; stage.focus({ preventScroll: true }); }
    readyTimer = setTimeout(finishZoom, 1300);
}
wrap.addEventListener('transitionend', e => {
    if (e.target === wrap && e.propertyName === 'transform') { clearTimeout(readyTimer); finishZoom(); }
});
stage.addEventListener('click', () => { if (!isZoomed) setZoom(true); });
stage.addEventListener('keydown', e => {
    if (!isZoomed && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setZoom(true); }
});
$('back-to-desk').onclick = () => setZoom(false);

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (modal.style.display === 'flex') closeModal(); else if (isZoomed) setZoom(false);
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && modal.style.display !== 'flex'
               && !['INPUT', 'SELECT'].includes(e.target.tagName)) {
        turn(e.key === 'ArrowRight' ? 1 : -1);
    }
});

let rz = null;
window.addEventListener('resize', () => {
    desk.classList.add('resizing'); fitToScreen();
    clearTimeout(rz); rz = setTimeout(() => desk.classList.remove('resizing'), 150);
});

if (saved.cover) book.style.setProperty('--cover', saved.cover);
if (saved.ink) book.style.setProperty('--ink', saved.ink);
renderBase(); sync(); fitToScreen();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitToScreen);