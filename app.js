/* ══ USERS ══════════════════════════════════════════ */
const USERS = [
  { id: 1, name: 'Carlos García',  email: 'carlos@cronos.com', pass: '1234', color: '#2563EB', role: 'Manager' },
  { id: 2, name: 'Ana Martínez',   email: 'ana@cronos.com',    pass: '1234', color: '#7C3AED', role: 'Diseñadora' },
  { id: 3, name: 'Luis Torres',    email: 'luis@cronos.com',   pass: '1234', color: '#16A34A', role: 'Desarrollador' },
  { id: 4, name: 'María López',    email: 'maria@cronos.com',  pass: '1234', color: '#D97706', role: 'Marketing' },
  { id: 5, name: 'Diego Ramos',    email: 'diego@cronos.com',  pass: '1234', color: '#DC2626', role: 'DevOps' },
];

const WA_CONTACTS = [
  { name: 'Equipo Lima',   phone: '51987654321' },
  { name: 'Carlos García', phone: '51912345678' },
  { name: 'Ana Martínez',  phone: '51923456789' },
];

const RINGTONES = [
  { id: 'campana', emoji: '💎', label: 'Cristal',  fn: playBell },
  { id: 'retro',   emoji: '🎃', label: 'Retro',    fn: playRetro },
  { id: 'eco',     emoji: '💚', label: 'Eco',      fn: playEco },
  { id: 'arpa',    emoji: '🎵', label: 'Zen',      fn: playZen },
  { id: 'logro',   emoji: '🎉', label: 'Triunfo',  fn: playLogro },
  { id: 'alerta',  emoji: '⚠️', label: 'Alerta',   fn: playAlerta },
];

function initials(n) {
  return n.split(' ').slice(0, 2).map(x => x[0]).join('');
}

/* ══ AUDIO ══════════════════════════════════════════ */
let audioCtx = null;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playTone(freq, type, startTime, dur, vol = 0.4) {
  const ctx = getCtx(), osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.type = type; osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(vol, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
  osc.start(startTime); osc.stop(startTime + dur);
}

function playBell()   { const t = getCtx().currentTime; [[880,.3],[1320,.25],[1760,.2]].forEach(([f,d],i) => playTone(f,'sine',t+i*.08,d,.35)); }
function playRetro()  { const t = getCtx().currentTime; [[200,.1],[300,.1],[200,.1],[400,.15]].forEach(([f,d],i) => playTone(f,'square',t+i*.12,d,.25)); }
function playEco()    { const t = getCtx().currentTime; [660,880,1100].forEach((f,i) => playTone(f,'triangle',t+i*.15,.4,.3)); }
function playZen()    { const t = getCtx().currentTime; [528,660,784,1056].forEach((f,i) => playTone(f,'sine',t+i*.2,.6,.28)); }
function playLogro()  { const t = getCtx().currentTime; [[523,.1],[659,.1],[784,.1],[1047,.3]].forEach(([f,d],i) => playTone(f,'sine',t+i*.1,d,.35)); }
function playAlerta() { const t = getCtx().currentTime; [[440,.15],[880,.15]].forEach(([f,d],i) => { playTone(f,'sawtooth',t+i*.18,d,.3); playTone(f,'sawtooth',t+i*.18+.4,d,.3); }); }

/* ══ HELPERS ════════════════════════════════════════ */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function fmtDate(d) { return d.toISOString().split('T')[0]; }
function fmtDisp(d) {
  if (!d) return '';
  const [y, m, day] = d.split('-');
  return `${parseInt(day)} ${'Ene,Feb,Mar,Abr,May,Jun,Jul,Ago,Sep,Oct,Nov,Dic'.split(',')[parseInt(m) - 1]}`;
}

/* ══ AUTH ════════════════════════════════════════════ */
let currentUser = null;

function togglePass() {
  const inp = document.getElementById('login-pass');
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  document.getElementById('eye-icon').innerHTML = show
    ? '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>'
    : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;
  const user  = USERS.find(u => u.email === email && u.pass === pass);
  if (!user) { document.getElementById('login-err').style.display = 'block'; return; }
  document.getElementById('login-err').style.display = 'none';
  loginAs(user);
}

function quickLogin(id) { loginAs(USERS.find(u => u.id === id)); }

function loginAs(user) {
  currentUser = user;
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app-screen').style.display = 'block';
  document.getElementById('sidebar-av').style.background = user.color;
  document.getElementById('sidebar-av').textContent = initials(user.name);
  document.getElementById('sidebar-name').textContent = user.name;
  document.getElementById('sidebar-email').textContent = user.email;
  loadDB(); updateStreak(); updateGreeting(); showPage('inicio');
}

function doLogout() {
  currentUser = null;
  document.getElementById('app-screen').style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value = '';
}

/* ══ STREAK ══════════════════════════════════════════ */
function streakKey()    { return `cronos_streak_${currentUser.id}`; }
function streakDayKey() { return `cronos_streak_day_${currentUser.id}`; }

function updateStreak() {
  const today     = fmtDate(new Date());
  const lastDay   = localStorage.getItem(streakDayKey()) || '';
  let streak      = parseInt(localStorage.getItem(streakKey()) || '0');
  const yesterday = fmtDate(new Date(Date.now() - 86400000));
  if      (lastDay === today)     { /* same day, no change */ }
  else if (lastDay === yesterday) { streak++; }
  else                            { streak = 1; }
  localStorage.setItem(streakKey(), streak);
  localStorage.setItem(streakDayKey(), today);
}

function getStreak() { return parseInt(localStorage.getItem(streakKey()) || '1'); }

/* ══ DB ══════════════════════════════════════════════ */
function dbKey() { return `cronos_v1_user_${currentUser.id}`; }
let tasks = [];

function loadDB() {
  try { tasks = JSON.parse(localStorage.getItem(dbKey())) || []; } catch { tasks = []; }
  if (!tasks.length) tasks = seedTasks();
}

function saveDB() { localStorage.setItem(dbKey(), JSON.stringify(tasks)); }

function seedTasks() {
  const today = fmtDate(new Date());
  const tom   = fmtDate(new Date(Date.now() + 86400000));
  const yes   = fmtDate(new Date(Date.now() - 86400000));
  const uid_  = currentUser.id;
  const seed  = [
    { id: uid(), title: 'Reunión de lanzamiento Q3',      date: today, dateEnd: today, time: '09:00', timeEnd: '10:00', prio: 'urgente', repeat: 'no',      reminder: 15,   alarm: 'campana', members: [uid_], link: 'meet.google.com/abc', desc: 'Revisar KPIs del trimestre', done: false, created: Date.now() },
    { id: uid(), title: 'Revisión semanal de métricas',   date: today, dateEnd: tom,  time: '10:30', timeEnd: '12:00', prio: 'medio',   repeat: 'semanal', reminder: 30,   alarm: 'arpa',    members: [uid_], link: '',                   desc: '',                          done: false, created: Date.now() },
    { id: uid(), title: 'Entrega de informe mensual',     date: tom,   dateEnd: tom,  time: '16:00', timeEnd: '17:00', prio: 'urgente', repeat: 'no',      reminder: 60,   alarm: 'alerta',  members: [uid_], link: '',                   desc: 'Enviar al manager',         done: false, created: Date.now() },
    { id: uid(), title: 'Tarea completada de ejemplo',    date: yes,   dateEnd: yes,  time: '08:00', timeEnd: '09:00', prio: 'bajo',    repeat: 'no',      reminder: 15,   alarm: 'eco',     members: [uid_], link: '',                   desc: '',                          done: true,  created: Date.now() - 86400000 },
  ];
  localStorage.setItem(dbKey(), JSON.stringify(seed));
  return seed;
}

/* ══ PAGES ═══════════════════════════════════════════ */
const PAGES = ['inicio', 'tareas', 'calendario', 'config'];

function showPage(page) {
  PAGES.forEach(p => {
    const el  = document.getElementById('page-' + p);
    const nav = document.getElementById('nav-' + p);
    if (el)  el.style.display = 'none';
    if (nav) nav.classList.remove('active');
  });
  const el  = document.getElementById('page-' + page);
  const nav = document.getElementById('nav-' + page);
  if (el) {
    el.style.display = (page === 'tareas' || page === 'calendario') ? 'flex' : 'block';
    if (page === 'tareas' || page === 'calendario') el.style.flexDirection = 'column';
  }
  if (nav) nav.classList.add('active');
  if (page === 'inicio')     renderHome();
  if (page === 'tareas')     renderTareas();
  if (page === 'calendario') renderCalendario();
  if (page === 'config')     renderConfig();
}

function updateGreeting() {
  const h   = new Date().getHours();
  const sal = h < 12 ? 'Buenos días' : h < 18 ? 'Buenas tardes' : 'Buenas noches';
  document.getElementById('top-greeting').textContent  = `${sal}, ${currentUser.name.split(' ')[0]} 👋`;
  document.getElementById('top-date-str').textContent  = new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

/* ══ HOME ════════════════════════════════════════════ */
function renderHome() {
  const today     = fmtDate(new Date());
  const myTasks   = tasks.filter(t => t.members.includes(currentUser.id));
  const total     = myTasks.length;
  const done      = myTasks.filter(t => t.done).length;
  const pending   = myTasks.filter(t => !t.done).length;
  const urgent    = myTasks.filter(t => !t.done && t.prio === 'urgente').length;
  const overdue   = myTasks.filter(t => !t.done && t.date < today).length;
  const pct       = total ? Math.round(done / total * 100) : 0;
  const todayTasks = tasks.filter(t => t.date === today && !t.done && t.members.includes(currentUser.id)).slice(0, 5);

  document.getElementById('page-inicio').innerHTML = `
  <div class="ai-banner">
    <div class="ai-icon">🤖</div>
    <div class="ai-body">
      <div class="ai-lbl">CronosApp AI</div>
      <div class="ai-msg">${
        pending === 0
          ? '¡Todo al día! No tienes tareas pendientes 🎉'
          : `Tienes <strong>${pending} tarea${pending > 1 ? 's' : ''} pendiente${pending > 1 ? 's' : ''}</strong>${urgent ? ` — <span style="color:var(--red)">${urgent} urgente${urgent > 1 ? 's' : ''}</span>` : ''}.`
      }</div>
      <div class="wa-share-row">
        <span class="ai-streak">🔥 Racha: ${getStreak()} día${getStreak() > 1 ? 's' : ''}</span>
        <button class="wa-btn" onclick="openWAModal()">
          <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/><path d="M11.999 2C6.477 2 2 6.477 2 11.999c0 1.982.58 3.83 1.58 5.385L2 22l4.742-1.546A9.955 9.955 0 0011.999 22C17.52 22 17.52 22 22 12S17.52 2 11.999 2zm0 18.182a8.155 8.155 0 01-4.162-1.138l-.299-.177-3.09 1.007 1.032-3.003-.195-.31A8.148 8.148 0 013.818 12c0-4.51 3.671-8.182 8.181-8.182 4.511 0 8.182 3.672 8.182 8.182 0 4.51-3.671 8.182-8.182 8.182z"/></svg>
          WhatsApp
        </button>
      </div>
    </div>
  </div>
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-val">${total}</div><div class="stat-lbl">Total</div><div class="stat-bar"><div class="stat-bar-fill" style="width:100%"></div></div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--green)">${done}</div><div class="stat-lbl">Completadas</div><div class="stat-bar"><div class="stat-bar-fill" style="width:${pct}%;background:var(--green)"></div></div></div>
    <div class="stat-card"><div class="stat-val ${urgent ? 'stat-red' : ''}">${urgent}</div><div class="stat-lbl">Urgentes</div><div class="stat-bar"><div class="stat-bar-fill" style="width:${total ? urgent / total * 100 : 0}%;background:var(--red)"></div></div></div>
    <div class="stat-card"><div class="stat-val ${overdue ? 'stat-amber' : ''}">${overdue}</div><div class="stat-lbl">Vencidas</div><div class="stat-bar"><div class="stat-bar-fill" style="width:${total ? overdue / total * 100 : 0}%;background:var(--amber)"></div></div></div>
  </div>
  <div class="bottom-grid">
    <div class="panel">
      <div class="panel-hd"><div class="panel-title"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>Hoy — ${fmtDisp(today)}</div></div>
      ${todayTasks.length === 0
        ? `<div class="agenda-empty"><div class="agenda-empty-icon">✅</div><div class="agenda-empty-msg">Sin tareas para hoy</div><div class="agenda-empty-sub">¡Buen momento para planificar!</div></div>`
        : todayTasks.map(t => `
        <div class="agenda-item" onclick="openModal('${t.id}')">
          <div class="agenda-check ${t.done ? 'done' : ''}" onclick="event.stopPropagation();toggleTask('${t.id}')"></div>
          <div class="agenda-info">
            <div class="agenda-title ${t.done ? 'done-txt' : ''}">${t.title}</div>
            <div class="agenda-meta">
              <span>${t.time}–${t.timeEnd}</span>
              <span class="agenda-badge badge-${t.prio === 'urgente' ? 'red' : t.prio === 'medio' ? 'amber' : 'green'}">${t.prio}</span>
              ${t.link ? `<a class="link-tag" href="https://${t.link}" target="_blank" onclick="event.stopPropagation()">🔗 link</a>` : ''}
            </div>
          </div>
        </div>`).join('')}
    </div>
    <div class="panel">
      <div class="panel-hd"><div class="panel-title"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>Equipo</div></div>
      ${USERS.map(u => {
        return `<div class="agenda-item">
          <div class="agenda-av" style="background:${u.color};width:34px;height:34px;border-radius:50%;font-size:12px;font-weight:700;color:#fff;flex-shrink:0;display:flex;align-items:center;justify-content:center;">${initials(u.name)}</div>
          <div class="agenda-info">
            <div class="agenda-title">${u.name} ${u.id === currentUser.id ? '<span style="font-size:10px;background:var(--accent);color:#fff;padding:1px 6px;border-radius:99px;font-family:var(--mono)">tú</span>' : ''}</div>
            <div class="agenda-meta"><span>${u.role}</span></div>
          </div>
          <button class="wa-btn" style="padding:4px 9px;font-size:11px" onclick="openWAModalFor('${u.name}','')">WA</button>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

/* ══ TAREAS ══════════════════════════════════════════ */
let taskFilter = 'todas', taskSearch = '';

function renderTareas() {
  const container = document.getElementById('page-tareas');
  let filtered = tasks.filter(t => t.members.includes(currentUser.id));
  if (taskFilter === 'pendientes')  filtered = filtered.filter(t => !t.done);
  if (taskFilter === 'completadas') filtered = filtered.filter(t => t.done);
  if (taskFilter === 'urgentes')    filtered = filtered.filter(t => t.prio === 'urgente' && !t.done);
  if (taskSearch) filtered = filtered.filter(t => t.title.toLowerCase().includes(taskSearch.toLowerCase()));
  const pending = tasks.filter(t => t.members.includes(currentUser.id) && !t.done).length;
  document.getElementById('badge-tareas').textContent = pending;
  container.innerHTML = `
  <div class="tasks-toolbar">
    <div class="tasks-search">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8b949e" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input placeholder="Buscar tarea..." value="${taskSearch}" oninput="taskSearch=this.value;renderTareas()"/>
    </div>
    ${['todas','pendientes','completadas','urgentes'].map(f =>
      `<button class="filter-btn ${taskFilter === f ? 'active' : ''}" onclick="taskFilter='${f}';renderTareas()">${f.charAt(0).toUpperCase() + f.slice(1)}</button>`
    ).join('')}
  </div>
  <div class="tasks-body">
    ${filtered.length === 0
      ? `<div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-msg">Sin tareas</div><div class="empty-state-sub">Prueba otro filtro o crea una nueva</div></div>`
      : filtered.map(t => `
      <div class="task-item" onclick="openModal('${t.id}')">
        <div class="task-check ${t.done ? 'done' : ''}" onclick="event.stopPropagation();toggleTask('${t.id}')"></div>
        <div class="task-body">
          <div class="task-title ${t.done ? 'done' : ''}">${t.title}</div>
          <div class="task-info">
            <span class="task-date">📅 ${fmtDisp(t.date)} ${t.time}</span>
            <span class="agenda-badge badge-${t.prio === 'urgente' ? 'red' : t.prio === 'medio' ? 'amber' : 'green'}">${t.prio}</span>
            ${t.repeat !== 'no' ? `<span class="agenda-badge" style="background:var(--purple-bg);color:var(--purple)">🔄 ${t.repeat}</span>` : ''}
            ${t.link ? `<a class="link-tag" href="https://${t.link}" target="_blank" onclick="event.stopPropagation()">🔗 link</a>` : ''}
          </div>
        </div>
      </div>`).join('')}
  </div>`;
}

/* ══ CALENDARIO ══════════════════════════════════════ */
let calYear  = new Date().getFullYear();
let calMonth = new Date().getMonth();

const DAYS_ES   = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const MONTHS_ES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

function renderCalendario() {
  document.getElementById('page-calendario').innerHTML = `
  <div class="cal-nav-bar">
    <button class="cal-nav-btn" onclick="calMonth--;if(calMonth<0){calMonth=11;calYear--;}renderCalendario()">‹</button>
    <span class="cal-month-lbl" style="flex:1">${MONTHS_ES[calMonth]} ${calYear}</span>
    <button class="cal-nav-btn" onclick="calMonth++;if(calMonth>11){calMonth=0;calYear++;}renderCalendario()">›</button>
    <button class="cal-nav-btn" onclick="calYear=new Date().getFullYear();calMonth=new Date().getMonth();renderCalendario()">Hoy</button>
  </div>
  <div class="cal-wrap">
    <div class="month-hd">${DAYS_ES.map(d => `<div class="month-hd-cell">${d}</div>`).join('')}</div>
    <div class="month-body">${buildCalCells()}</div>
  </div>`;
}

function buildCalCells() {
  const firstDay    = new Date(calYear, calMonth, 1).getDay();
  const offset      = (firstDay === 0 ? 6 : firstDay - 1);
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const todayStr    = fmtDate(new Date());
  let html = '';
  for (let i = 0; i < offset; i++) {
    const d = new Date(calYear, calMonth, 1 - offset + i);
    html += `<div class="m-cell other-month"><div class="m-day-num">${d.getDate()}</div></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr  = `${calYear}-${String(calMonth + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday  = dateStr === todayStr;
    const dayTasks = tasks.filter(t => t.date === dateStr && t.members.includes(currentUser.id));
    html += `<div class="m-cell ${isToday ? 'today' : ''}" onclick="openModal(null,'${dateStr}')">
      <div class="m-day-num">${d}</div>
      ${dayTasks.slice(0, 3).map(t => {
        const clr = t.prio === 'urgente'
          ? 'rgba(248,81,73,.15);color:#f85149'
          : t.prio === 'medio'
            ? 'rgba(227,179,65,.15);color:#e3b341'
            : 'rgba(63,185,80,.15);color:#3fb950';
        return `<div class="m-ev" style="background:${clr.split(';')[0]};color:${clr.split('color:')[1]}" onclick="event.stopPropagation();openModal('${t.id}')">${t.title}</div>`;
      }).join('')}
      ${dayTasks.length > 3 ? `<div style="font-size:9px;color:var(--muted)">+${dayTasks.length - 3} más</div>` : ''}
    </div>`;
  }
  return html;
}

/* ══ CONFIG ══════════════════════════════════════════ */
function renderConfig() {
  document.getElementById('page-config').innerHTML = `
  <div class="config-section">
    <div class="config-section-title">Mi Cuenta</div>
    <div class="config-row">
      <div><div class="config-lbl">${currentUser.name}</div><div class="config-sub">${currentUser.email} · ${currentUser.role}</div></div>
      <div class="demo-av" style="background:${currentUser.color};width:34px;height:34px;border-radius:50%;font-size:12px">${initials(currentUser.name)}</div>
    </div>
  </div>
  <div class="config-section">
    <div class="config-section-title">Notificaciones</div>
    <div class="config-row"><div><div class="config-lbl">Notificaciones push</div><div class="config-sub">Alertas en el navegador</div></div><div class="sw on" onclick="this.classList.toggle('on')"></div></div>
    <div class="config-row"><div><div class="config-lbl">Recordatorios WhatsApp</div><div class="config-sub">Envío vía WA Perú (+51)</div></div><div class="sw" onclick="this.classList.toggle('on')"></div></div>
    <div class="config-row"><div><div class="config-lbl">Sonido de alarma</div><div class="config-sub">Ringtone al vencer tarea</div></div><div class="sw on" onclick="this.classList.toggle('on')"></div></div>
  </div>
  <div class="config-section">
    <div class="config-section-title">Datos</div>
    <div class="config-row"><div><div class="config-lbl">Exportar mis tareas</div><div class="config-sub">Descarga JSON de tus tareas</div></div><button class="filter-btn" onclick="exportTasks()">Exportar</button></div>
    <div class="config-row"><div><div class="config-lbl">Resetear mis datos</div><div class="config-sub">Restaura tareas de ejemplo</div></div><button class="filter-btn" style="color:var(--red);border-color:var(--red)" onclick="if(confirm('¿Resetear?')){localStorage.removeItem(dbKey());loadDB();showToast('Datos reseteados');renderConfig()}">Reset</button></div>
  </div>`;
}

function exportTasks() {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = 'cronos-export.json';
  a.click();
  showToast('Exportado correctamente');
}

/* ══ MODAL ═══════════════════════════════════════════ */
let editingId = null, selectedMembers = [], selectedPrio = 'medio', selectedRepeat = 'no', selectedRingtone = 'campana';

function openModal(id = null, preDate = null) {
  editingId = id; selectedMembers = [currentUser.id]; selectedPrio = 'medio'; selectedRepeat = 'no'; selectedRingtone = 'campana';
  document.getElementById('modal-title').textContent = id ? 'Editar Tarea' : 'Nueva Tarea';
  document.getElementById('btn-del').style.display   = id ? 'block' : 'none';
  if (id) {
    const t = tasks.find(x => x.id === id); if (!t) return;
    document.getElementById('f-title').value    = t.title;
    document.getElementById('f-date').value     = t.date;
    document.getElementById('f-date-end').value = t.dateEnd || t.date;
    document.getElementById('f-time').value     = t.time;
    document.getElementById('f-time-end').value = t.timeEnd;
    document.getElementById('f-link').value     = t.link || '';
    document.getElementById('f-desc').value     = t.desc || '';
    document.getElementById('f-reminder').value = t.reminder || 15;
    selectedMembers   = [...t.members];
    selectedPrio      = t.prio;
    selectedRepeat    = t.repeat || 'no';
    selectedRingtone  = t.alarm  || 'campana';
  } else {
    document.getElementById('f-title').value    = '';
    document.getElementById('f-date').value     = preDate || fmtDate(new Date());
    document.getElementById('f-date-end').value = preDate || fmtDate(new Date());
    document.getElementById('f-time').value     = '09:00';
    document.getElementById('f-time-end').value = '10:00';
    document.getElementById('f-link').value     = '';
    document.getElementById('f-desc').value     = '';
    document.getElementById('f-reminder').value = 15;
  }
  updatePrioUI(); updateRepeatUI(); renderMembersList(); renderRingtones();
  document.getElementById('overlay').classList.add('show');
  setTimeout(() => document.getElementById('f-title').focus(), 100);
}

function closeModal() { document.getElementById('overlay').classList.remove('show'); editingId = null; }

function setPrio(p) { selectedPrio = p; updatePrioUI(); }

function updatePrioUI() {
  ['urgente','medio','bajo'].forEach(p => {
    document.getElementById('prio-' + p).className = `prio-btn${selectedPrio === p ? ' sel-' + p : ''}`;
  });
}

function setRepeat(btn, val) {
  selectedRepeat = val;
  document.querySelectorAll('.rep-btn').forEach(b => b.classList.remove('sel'));
  btn.classList.add('sel');
}

function updateRepeatUI() {
  document.querySelectorAll('.rep-btn').forEach(b => {
    b.classList.toggle('sel', b.getAttribute('onclick').includes(`'${selectedRepeat}'`));
  });
}

function renderRingtones() {
  const c = document.getElementById('ringtone-grid'); if (!c) return;
  c.innerHTML = RINGTONES.map(r =>
    `<button class="rt-btn ${selectedRingtone === r.id ? 'active' : ''}" onclick="selectRingtone('${r.id}')">
      <span>${r.emoji}</span>${r.label}
      <span class="rt-play-icon" onclick="event.stopPropagation();previewRingtone('${r.id}')">
        <svg viewBox="0 0 8 8"><polygon points="2,1 7,4 2,7"/></svg>
      </span>
    </button>`
  ).join('');
}

function selectRingtone(id) { selectedRingtone = id; renderRingtones(); previewRingtone(id); }
function previewRingtone(id) { const rt = RINGTONES.find(r => r.id === id); if (rt) rt.fn(); }

let memberSearch = '';

function filterMembers() { memberSearch = document.getElementById('member-search').value.toLowerCase(); renderMembersList(); }

function renderMembersList() {
  const c        = document.getElementById('members-list');
  const filtered = USERS.filter(u => u.name.toLowerCase().includes(memberSearch) || u.role.toLowerCase().includes(memberSearch));
  c.innerHTML = filtered.map(u =>
    `<div class="member-opt ${selectedMembers.includes(u.id) ? 'selected' : ''}" onclick="toggleMember(${u.id})">
      <div class="member-av" style="background:${u.color}">${initials(u.name)}</div>
      <div style="flex:1"><div class="member-name">${u.name}</div><div class="member-role">${u.role}</div></div>
      <div class="member-check"></div>
    </div>`
  ).join('');
  renderSelectedChips();
}

function toggleMember(id) {
  const i = selectedMembers.indexOf(id);
  if (i > -1) selectedMembers.splice(i, 1); else selectedMembers.push(id);
  renderMembersList();
}

function renderSelectedChips() {
  document.getElementById('selected-members').innerHTML = selectedMembers.map(id => {
    const u = USERS.find(x => x.id === id);
    return u ? `<div class="sel-member-chip" style="background:${u.color}" onclick="toggleMember(${u.id})"><div class="chip-av">${initials(u.name)}</div>${u.name.split(' ')[0]}</div>` : '';
  }).join('');
}

function saveTask() {
  const title = document.getElementById('f-title').value.trim();
  if (!title) { showToast('⚠️ El título es obligatorio'); return; }
  const t = {
    id:      editingId || uid(),
    title,
    date:    document.getElementById('f-date').value     || fmtDate(new Date()),
    dateEnd: document.getElementById('f-date-end').value || document.getElementById('f-date').value,
    time:    document.getElementById('f-time').value,
    timeEnd: document.getElementById('f-time-end').value,
    prio:    selectedPrio,
    repeat:  selectedRepeat,
    reminder: parseInt(document.getElementById('f-reminder').value),
    alarm:   selectedRingtone,
    members: selectedMembers.length ? selectedMembers : [currentUser.id],
    link:    document.getElementById('f-link').value.trim(),
    desc:    document.getElementById('f-desc').value.trim(),
    done:    editingId ? tasks.find(x => x.id === editingId)?.done || false : false,
    created: editingId ? tasks.find(x => x.id === editingId)?.created || Date.now() : Date.now(),
  };
  if (editingId) tasks = tasks.map(x => x.id === editingId ? t : x);
  else tasks.unshift(t);
  saveDB(); closeModal(); showToast(editingId ? '✅ Tarea actualizada' : '✅ Tarea creada'); refreshCurrentPage();
}

function deleteTask() {
  if (!confirm('¿Eliminar esta tarea?')) return;
  tasks = tasks.filter(x => x.id !== editingId);
  saveDB(); closeModal(); showToast('🗑 Tarea eliminada'); refreshCurrentPage();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  saveDB(); refreshCurrentPage();
}

function refreshCurrentPage() {
  const active = PAGES.find(p => document.getElementById('nav-' + p)?.classList.contains('active')) || 'inicio';
  showPage(active);
}

/* ══ WHATSAPP ════════════════════════════════════════ */
let waPhone = '', waTaskId = null;

function openWAModal(taskId = null) { waTaskId = taskId; waPhone = ''; renderWAModal(); document.getElementById('wa-overlay').classList.add('show'); }
function openWAModalFor(name, phone) { waPhone = phone; waTaskId = null; renderWAModal(name); document.getElementById('wa-overlay').classList.add('show'); }

function renderWAModal(presetName = '') {
  const today       = fmtDate(new Date());
  const pendingToday = tasks.filter(t => t.date === today && !t.done && t.members.includes(currentUser.id));
  const msgDefault  = pendingToday.length
    ? `¡Hola! 👋 Te escribo desde *CronosApp*.\n\n📋 *Resumen del día (${fmtDisp(today)}):*\n${pendingToday.map(t => `• ${t.title} — ${t.time} [${t.prio}]`).join('\n')}\n\n¡A por ello! 💪`
    : '¡Hola! 👋 Usando *CronosApp* para gestionar nuestro equipo. Todo al día hoy ✅';

  document.getElementById('wa-modal-content').innerHTML = `
  <div class="modal-hd">
    <span class="modal-title">📲 WhatsApp Perú</span>
    <button class="modal-close" onclick="document.getElementById('wa-overlay').classList.remove('show')">✕</button>
  </div>
  <div class="wa-modal-body">
    <div class="fg">
      <label class="flabel">Número (Perú)</label>
      <div class="wa-phone-row">
        <span class="wa-flag">🇵🇪</span>
        <span class="wa-prefix">+51</span>
        <input class="wa-phone-input" id="wa-phone-input" placeholder="9XXXXXXXX" maxlength="9"
          value="${waPhone.replace('51','')}"
          oninput="waPhone='51'+this.value.replace(/\\D/g,'');updateWAPreview()"/>
      </div>
    </div>
    <div class="fg">
      <label class="flabel">Mensaje</label>
      <textarea class="ftextarea" id="wa-msg" style="min-height:110px" oninput="updateWAPreview()">${msgDefault}</textarea>
    </div>
    <div class="wa-preview" id="wa-preview">${msgDefault}</div>
    <button class="wa-send-btn" onclick="sendWA()">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/>
        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.982.58 3.83 1.58 5.385L2 22l4.742-1.546A9.955 9.955 0 0012 22c5.523 0 10-4.478 10-10S17.523 2 12 2zm0 18.182a8.155 8.155 0 01-4.162-1.138l-.299-.177-3.09 1.007 1.032-3.003-.195-.31A8.148 8.148 0 013.818 12c0-4.51 3.671-8.182 8.182-8.182s8.182 3.672 8.182 8.182c0 4.51-3.671 8.182-8.182 8.182z"/>
      </svg>
      Abrir WhatsApp
    </button>
    <div class="wa-contacts">
      <div class="wa-contacts-lbl">Contactos equipo</div>
      ${WA_CONTACTS.map(c =>
        `<div class="wa-contact-row" onclick="document.getElementById('wa-phone-input').value='${c.phone.replace('51','')}';waPhone='${c.phone}';updateWAPreview()">
          <span>🇵🇪</span>
          <div style="flex:1">
            <div style="font-size:12px;font-weight:600;color:var(--text)">${c.name}</div>
            <div style="font-size:11px;color:var(--muted);font-family:var(--mono)">+${c.phone}</div>
          </div>
          <span style="font-size:11px;color:var(--wa)">Usar →</span>
        </div>`
      ).join('')}
    </div>
  </div>`;
}

function updateWAPreview() {
  const msg = document.getElementById('wa-msg')?.value || '';
  const pre = document.getElementById('wa-preview');
  if (pre) pre.textContent = msg;
}

function sendWA() {
  const phone = waPhone || ('51' + (document.getElementById('wa-phone-input')?.value || ''));
  const msg   = document.getElementById('wa-msg')?.value || '';
  if (phone.length < 11) { showToast('⚠️ Número inválido'); return; }
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  document.getElementById('wa-overlay').classList.remove('show');
  showToast('📲 Abriendo WhatsApp...');
}

function sendWAFromModal() {
  const phone = (document.getElementById('f-wa-phone').value || '').replace(/\D/g, '');
  const title = document.getElementById('f-title').value.trim() || 'Tarea';
  const date  = document.getElementById('f-date').value;
  const time  = document.getElementById('f-time').value;
  if (phone.length < 9) { showToast('⚠️ Ingresa un número válido'); return; }
  const num = phone.startsWith('51') ? phone : '51' + phone.replace(/^0/, '');
  const msg = `📋 *CronosApp — Recordatorio*\n\n*${title}*\n📅 ${fmtDisp(date)} a las ${time}\n👤 ${currentUser.name}\n\n¡No olvides revisar CronosApp! ✅`;
  window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank');
  showToast('📲 Abriendo WhatsApp...');
}

/* ══ TOAST ═══════════════════════════════════════════ */
function showToast(msg, dur = 2800) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), dur);
}

/* ══ INIT ════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('demo-users-list').innerHTML = USERS.map(u =>
    `<div class="demo-user-row" onclick="quickLogin(${u.id})">
      <div class="demo-av" style="background:${u.color}">${initials(u.name)}</div>
      <div>
        <div class="demo-uname">${u.name}</div>
        <div class="demo-uemail">${u.email} · pass: 1234</div>
      </div>
    </div>`
  ).join('');
  document.getElementById('login-pass').addEventListener('keydown',  e => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('login-email').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('login-pass').focus(); });
});