'use strict';

/* ============================================================
   DATOS
   ============================================================ */
const SERVICIOS = [
  { cat:'🧼 Higiene & Prevención', items:[
    {id:'profilaxis',   n:'Profilaxis dental',                      p:100000,  ico:'fa-teeth-open'},
    {id:'higiene',      n:'Higiene dental profunda con ultrasonido', p:150000,  ico:'fa-teeth'},
  ]},
  { cat:'✨ Estética dental', items:[
    {id:'blanqueo',     n:'Blanqueamiento dental',    p:450000,  ico:'fa-wand-magic-sparkles'},
    {id:'micro',        n:'Microdiseño de Sonrisa',   p:900000,  ico:'fa-star'},
    {id:'car-resina',   n:'Carillas en Resina',       p:1500000, ico:'fa-gem'},
    {id:'car-emax',     n:'Carillas Emax',            p:750000,  ico:'fa-gem', note:'Precio por unidad'},
    {id:'car-ceromer',  n:'Carillas Ceromeros',       p:450000,  ico:'fa-gem'},
  ]},
  { cat:'🦷 Restauraciones', items:[
    {id:'resina1', n:'Restauración en resina – 1 superficie',   p:70000,  ico:'fa-tooth'},
    {id:'resina2', n:'Restauración en resina – 2 superficies',  p:100000, ico:'fa-tooth'},
    {id:'resina3', n:'Restauración en resina – +2 superficies', p:150000, ico:'fa-tooth'},
  ]},
  { cat:'👑 Coronas & Núcleos', items:[
    {id:'corona-mp',   n:'Corona metal porcelana',  p:800000,  ico:'fa-crown'},
    {id:'corona-zirc', n:'Corona zirconio',         p:1300000, ico:'fa-crown'},
    {id:'nucleo-met',  n:'Núcleo metálico',         p:180000,  ico:'fa-circle-dot'},
    {id:'nucleo-fvid', n:'Núcleo fibra de vidrio',  p:300000,  ico:'fa-circle-dot'},
  ]},
  { cat:'😁 Prótesis', items:[
    {id:'prot1',       n:'Prótesis removible (1–5 piezas)',   p:400000,  ico:'fa-shield-heart'},
    {id:'prot2',       n:'Prótesis removible (5+ piezas)',    p:850000,  ico:'fa-shield-heart'},
    {id:'prot-total',  n:'Prótesis totales',                  p:850000,  ico:'fa-shield-heart'},
    {id:'provisional', n:'Provisionales',                     p:100000,  ico:'fa-clock'},
    {id:'retenedor',   n:'Retenedores',                       p:100000,  ico:'fa-align-center'},
  ]},
  { cat:'😴 Bruxismo', items:[
    {id:'ferula', n:'Férula mío-relajante para bruxismo', p:450000, ico:'fa-moon'},
  ]},
];

const HORAS_SEMANA = ['8:00 AM','9:00 AM','10:00 AM','11:00 AM','2:00 PM','3:00 PM','4:00 PM','5:00 PM'];
const HORAS_SABADO = ['8:00 AM','9:00 AM','10:00 AM','11:00 AM'];
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_ES = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

/* ============================================================
   UTILIDADES
   ============================================================ */
const $ = id => document.getElementById(id);
const fmt = n => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
const fmtDate = d => `${DIAS_ES[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
const fmtDateShort = d => `${d.getDate()} ${MESES[d.getMonth()].slice(0,3)} ${d.getFullYear()}`;

function allServices() {
  return SERVICIOS.flatMap(c => c.items);
}
function findService(id) { return allServices().find(s => s.id === id); }

/* ============================================================
   HISTORIAL (localStorage)
   ============================================================ */
const STORAGE_KEY = 'yz_citas_v1';

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function saveHistory(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}
function addToHistory(cita) {
  const list = loadHistory();
  list.unshift({ ...cita, id: Date.now(), ts: new Date().toISOString() });
  saveHistory(list);
}
function clearHistory() {
  if (!confirm('¿Borrar todo el historial de citas?')) return;
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
  renderHome();
}

/* ============================================================
   ESTADO DEL WIZARD
   ============================================================ */
let ws = {
  step: 1,
  servicio: null,
  fecha: null,
  hora: null,
  nombre: '', telefono: '', email: '', nota: '',
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
};

const TOTAL_STEPS = 4;

/* ============================================================
   SPLASH
   ============================================================ */
window.addEventListener('load', () => {
  setTimeout(() => {
    $('splash').classList.add('hidden');
    renderHome();
    renderServices();
    renderPriceList();
    renderSvcList();
  }, 1600);
});

/* ============================================================
   VIEWS (bottom nav)
   ============================================================ */
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  $(`view-${name}`).classList.add('active');
  document.querySelector(`[data-view="${name}"]`).classList.add('active');
  if (name === 'history') renderHistory();
  if (name === 'home') renderHome();
}

/* ============================================================
   HOME / DASHBOARD
   ============================================================ */
function renderHome() {
  const list = loadHistory();

  // Saludo dinámico
  const h = new Date().getHours();
  const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  $('greetingLine').textContent = saludo + ' ✨';

  // Stats
  const total = list.length;
  const svcs  = [...new Set(list.map(c => c.servicioId))].length;
  const spent = list.reduce((a, c) => a + (c.precio || 0), 0);
  $('statTotal').textContent   = total;
  $('statServices').textContent = svcs;
  $('statSpent').textContent   = total ? fmt(spent) : '$0';

  // Próxima cita (primera futura)
  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = list.filter(c => {
    if (!c.fechaISO) return false;
    const d = new Date(c.fechaISO); d.setHours(0,0,0,0);
    return d >= today;
  }).sort((a,b) => new Date(a.fechaISO) - new Date(b.fechaISO));

  if (upcoming.length) {
    const next = upcoming[0];
    $('nextApptEmpty').style.display = 'none';
    $('nextApptInfo').style.display  = 'flex';
    $('nextApptInfo').innerHTML = `
      <div class="na-icon"><i class="fas ${next.ico || 'fa-tooth'}"></i></div>
      <div>
        <div class="na-service">${next.servicioNombre}</div>
        <div class="na-date"><i class="fas fa-calendar" style="margin-right:5px;color:var(--gold)"></i>${fmtDate(new Date(next.fechaISO))} · ${next.hora}</div>
      </div>
      <div class="na-price">${fmt(next.precio)}</div>
    `;
  } else {
    $('nextApptEmpty').style.display = 'flex';
    $('nextApptInfo').style.display  = 'none';
  }

  // Recientes
  const recentEl = $('recentList');
  if (!list.length) {
    recentEl.innerHTML = `<div class="empty-state-mini"><i class="fas fa-calendar-days"></i><p>Aún no tienes citas registradas</p></div>`;
    return;
  }
  recentEl.innerHTML = list.slice(0, 3).map(c => `
    <div class="hist-item">
      <div class="hist-ico"><i class="fas ${c.ico || 'fa-tooth'}"></i></div>
      <div class="hist-info">
        <div class="hist-svc">${c.servicioNombre}</div>
        <div class="hist-date">${c.fechaISO ? fmtDateShort(new Date(c.fechaISO)) : 'Fecha pendiente'} · ${c.hora || ''}</div>
      </div>
      <div class="hist-price">${fmt(c.precio)}</div>
    </div>
  `).join('');
}

/* ============================================================
   HISTORIAL VIEW
   ============================================================ */
function renderHistory() {
  const list = loadHistory();

  // Stats
  const total = list.length;
  const spent = list.reduce((a,c) => a + (c.precio||0), 0);
  const svcs  = [...new Set(list.map(c => c.servicioId))].length;
  $('historyStats').innerHTML = `
    <div class="hs-card"><div class="hs-card-val">${total}</div><div class="hs-card-label">Total citas</div></div>
    <div class="hs-card"><div class="hs-card-val">${svcs}</div><div class="hs-card-label">Servicios</div></div>
    <div class="hs-card"><div class="hs-card-val" style="font-size:.9rem">${fmt(spent)}</div><div class="hs-card-label">Invertido</div></div>
  `;

  const el = $('historyList');
  if (!list.length) {
    el.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-calendar-xmark"></i>
        <h3>Sin historial aún</h3>
        <p>Cuando agendes una cita aparecerá aquí con todos sus detalles.</p>
      </div>`;
    return;
  }
  el.innerHTML = list.map(c => `
    <div class="hist-item">
      <div class="hist-ico"><i class="fas ${c.ico || 'fa-tooth'}"></i></div>
      <div class="hist-info">
        <div class="hist-svc">${c.servicioNombre}</div>
        <div class="hist-date">
          ${c.fechaISO ? fmtDateShort(new Date(c.fechaISO)) : 'Fecha pendiente'}
          ${c.hora ? ' · ' + c.hora : ''}
          ${c.nombre ? ' · ' + c.nombre : ''}
        </div>
      </div>
      <div class="hist-price">${fmt(c.precio)}</div>
    </div>
  `).join('');
}

/* ============================================================
   SERVICIOS LISTA (vista servicios/precios)
   ============================================================ */
function renderPriceList(q = '') {
  const el = $('priceList');
  el.innerHTML = '';
  const query = q.toLowerCase().trim();
  SERVICIOS.forEach(cat => {
    const items = cat.items.filter(s => !query || s.n.toLowerCase().includes(query));
    if (!items.length) return;
    el.innerHTML += `<div class="price-cat">${cat.cat}</div>`;
    items.forEach(s => {
      const div = document.createElement('div');
      div.className = 'price-item';
      div.innerHTML = `
        <div class="pi-left">
          <div class="pi-ico"><i class="fas ${s.ico}"></i></div>
          <div>
            <div class="pi-name">${s.n}</div>
            ${s.note ? `<div class="pi-note">${s.note}</div>` : ''}
          </div>
        </div>
        <div class="pi-price">${fmt(s.p)}</div>
      `;
      div.onclick = () => { ws.servicio = s; showView('book'); wGoTo(1); renderSvcList(); };
      el.appendChild(div);
    });
  });
}
function filterPrices(q) { renderPriceList(q); }
function renderServices() { renderPriceList(); }

/* ============================================================
   WIZARD
   ============================================================ */

// ── Progress bar & label
function updateProgress() {
  const pct = ((ws.step - 1) / TOTAL_STEPS) * 100;
  $('wizardProgressBar').style.width = pct + '%';
  $('wizardStepLabel').textContent = `Paso ${ws.step} de ${TOTAL_STEPS}`;
  $('wizardBackBtn').style.visibility = ws.step > 1 ? 'visible' : 'hidden';
}

function wGoTo(n) {
  document.querySelectorAll('.wstep').forEach(s => s.classList.remove('active'));
  $(`wstep${n || 'Ok'}`).classList.add('active');
  ws.step = n || ws.step;
  updateProgress();
  document.querySelector('#view-book').scrollTo({top:0,behavior:'smooth'});
}

function wNext() {
  if (ws.step === 1) { if (!ws.servicio) return; wGoTo(2); }
  else if (ws.step === 2) { if (!ws.fecha || !ws.hora) return; wGoTo(3); }
  else if (ws.step === 3) { if (!readStep3()) return; buildConfirm(); wGoTo(4); }
}

function wizardBack() {
  if (ws.step > 1) wGoTo(ws.step - 1);
  else showView('home');
}

function resetWizard() {
  ws = {
    step:1, servicio:null, fecha:null, hora:null,
    nombre:'', telefono:'', email:'', nota:'',
    calYear: new Date().getFullYear(), calMonth: new Date().getMonth(),
  };
  ['f_name','f_phone','f_email'].forEach(id => $(id).value='');
  $('f_note').value='';
  $('btnW1').disabled = true;
  $('btnW2').disabled = true;
  $('timePicker').style.display='none';
  wGoTo(1);
  renderSvcList();
  renderCalendar();
}

// ── STEP 1: Servicios
function renderSvcList(q = '') {
  const el = $('svcList');
  el.innerHTML = '';
  const query = q.toLowerCase().trim();
  SERVICIOS.forEach(cat => {
    const items = cat.items.filter(s => !query || s.n.toLowerCase().includes(query));
    if (!items.length) return;
    el.innerHTML += `<div class="svc-cat">${cat.cat}</div>`;
    items.forEach(s => {
      const div = document.createElement('div');
      div.className = 'svc-item' + (ws.servicio?.id === s.id ? ' sel' : '');
      div.innerHTML = `
        <div class="svc-ico"><i class="fas ${s.ico}"></i></div>
        <div style="flex:1;min-width:0">
          <div class="svc-name">${s.n}</div>
          <div class="svc-price">${fmt(s.p)}${s.note ? ` <span class="svc-note">· ${s.note}</span>` : ''}</div>
        </div>
        <div class="svc-check"><i class="fas fa-check"></i></div>
      `;
      div.onclick = () => {
        ws.servicio = s;
        renderSvcList($('svcSearch').value);
        $('btnW1').disabled = false;
        div.scrollIntoView({behavior:'smooth', block:'nearest'});
      };
      el.appendChild(div);
    });
  });
}
function filterServices() { renderSvcList($('svcSearch').value); }

// ── STEP 2: Calendario
function renderCalendar() {
  const { calYear:y, calMonth:m } = ws;
  $('calLabel').textContent = `${MESES[m]} ${y}`;
  const firstDow = new Date(y,m,1).getDay();
  const days = new Date(y,m+1,0).getDate();
  const today = new Date(); today.setHours(0,0,0,0);
  const grid = $('calGrid');
  grid.innerHTML = '';
  for (let i=0;i<firstDow;i++) {
    const e=document.createElement('div'); e.className='cal-day empty'; grid.appendChild(e);
  }
  for (let d=1;d<=days;d++) {
    const date=new Date(y,m,d); date.setHours(0,0,0,0);
    const dow=date.getDay();
    const el=document.createElement('div');
    el.textContent=d; el.className='cal-day';
    const off = date < today || dow === 0;
    if (off) { el.classList.add('off'); }
    else { el.classList.add('avail'); }
    if (date.getTime()===today.getTime()) el.classList.add('today');
    if (ws.fecha && ws.fecha.getTime()===date.getTime()) el.classList.add('sel');
    if (!off) el.onclick = () => selectDate(date);
    grid.appendChild(el);
  }
}
function calNav(dir) {
  const now=new Date();
  ws.calMonth += dir;
  if (ws.calMonth<0){ws.calMonth=11;ws.calYear--;}
  if (ws.calMonth>11){ws.calMonth=0;ws.calYear++;}
  if (ws.calYear<now.getFullYear()||(ws.calYear===now.getFullYear()&&ws.calMonth<now.getMonth())){
    ws.calYear=now.getFullYear();ws.calMonth=now.getMonth();
  }
  renderCalendar();
}
function selectDate(date) {
  ws.fecha=date; ws.hora=null;
  $('btnW2').disabled=true;
  renderCalendar();
  const dow=date.getDay();
  const slots=dow===6?HORAS_SABADO:HORAS_SEMANA;
  $('dateLabel').textContent=fmtDate(date);
  const tg=$('timeGrid'); tg.innerHTML='';
  slots.forEach(h=>{
    const b=document.createElement('button');
    b.className='t-slot'; b.textContent=h;
    b.onclick=()=>selectTime(h);
    tg.appendChild(b);
  });
  $('timePicker').style.display='block';
  $('timePicker').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function selectTime(h) {
  ws.hora=h;
  document.querySelectorAll('.t-slot').forEach(b=>{
    b.classList.toggle('sel',b.textContent===h);
  });
  $('btnW2').disabled=false;
}

// ── STEP 3: Datos
function readStep3() {
  const name  = $('f_name').value.trim();
  const phone = $('f_phone').value.trim();
  if (!name||!phone) {
    if (!name) { $('f_name').style.borderColor='var(--rose)'; $('f_name').focus(); }
    else { $('f_phone').style.borderColor='var(--rose)'; $('f_phone').focus(); }
    setTimeout(()=>{
      $('f_name').style.borderColor='';
      $('f_phone').style.borderColor='';
    },1800);
    return false;
  }
  ws.nombre   = name;
  ws.telefono = phone;
  ws.email    = $('f_email').value.trim();
  ws.nota     = $('f_note').value.trim();
  return true;
}

// ── STEP 4: Confirm card
function buildConfirm() {
  const s=ws.servicio;
  $('confirmCard').innerHTML=`
    <div class="cc-top">
      <div class="cc-top-ico"><i class="fas ${s.ico}"></i></div>
      <div>
        <div class="cc-svc">${s.n}</div>
        <div class="cc-price">${fmt(s.p)}${s.note?` · ${s.note}`:''}</div>
      </div>
    </div>
    <div class="cc-rows">
      <div class="cc-row"><i class="fas fa-calendar-check"></i><span class="cc-row-k">Fecha</span><span class="cc-row-v">${fmtDate(ws.fecha)}</span></div>
      <div class="cc-row"><i class="fas fa-clock"></i><span class="cc-row-k">Hora</span><span class="cc-row-v">${ws.hora}</span></div>
      <div class="cc-row"><i class="fas fa-user"></i><span class="cc-row-k">Nombre</span><span class="cc-row-v">${ws.nombre}</span></div>
      <div class="cc-row"><i class="fab fa-whatsapp"></i><span class="cc-row-k">WhatsApp</span><span class="cc-row-v">${ws.telefono}</span></div>
      ${ws.email?`<div class="cc-row"><i class="fas fa-envelope"></i><span class="cc-row-k">Correo</span><span class="cc-row-v">${ws.email}</span></div>`:''}
      ${ws.nota?`<div class="cc-row"><i class="fas fa-comment-medical"></i><span class="cc-row-k">Nota</span><span class="cc-row-v">${ws.nota}</span></div>`:''}
    </div>
  `;
}

// ── CONFIRMAR → WhatsApp + historial
function submitCita() {
  const s = ws.servicio;
  const emojiMap = {
    profilaxis:'🧼',higiene:'🦷',blanqueo:'✨',micro:'💎',
    'car-resina':'💅','car-emax':'👑','car-ceromer':'✨',
    resina1:'🦷',resina2:'🦷',resina3:'🦷',
    'corona-mp':'👑','corona-zirc':'💍','nucleo-met':'🔩','nucleo-fvid':'⚗️',
    prot1:'😁',prot2:'😁','prot-total':'😁',provisional:'⏳',retenedor:'🛡️',ferula:'😴'
  };
  const emo = emojiMap[s.id] || '🦷';
  const msg =
`╔══════════════════════════╗
  🦷 *ODONTO ORAL – NUEVA CITA*
╚══════════════════════════╝

Hola Dra. Yuleisi, agendo desde la app 🌸

${emo} *Servicio:* ${s.n}
💰 *Valor:* ${fmt(s.p)}${s.note?' _('+s.note+')_':''}

📅 *Fecha:* ${fmtDate(ws.fecha)} de ${ws.fecha.getFullYear()}
🕐 *Hora:* ${ws.hora}

👤 *Nombre:* ${ws.nombre}
📱 *WhatsApp:* ${ws.telefono}${ws.email?'\n📧 *Correo:* '+ws.email:''}${ws.nota?'\n\n💬 *Nota:* '+ws.nota:''}

✅ Quedo pendiente de confirmación. ¡Gracias! 🙏`;

  // Guardar en historial
  addToHistory({
    servicioId:    s.id,
    servicioNombre:s.n,
    precio:        s.p,
    ico:           s.ico,
    fechaISO:      ws.fecha.toISOString(),
    hora:          ws.hora,
    nombre:        ws.nombre,
    telefono:      ws.telefono,
    email:         ws.email,
    nota:          ws.nota,
  });

  // Mostrar success
  $('successPill').innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
      <i class="fas ${s.ico}" style="color:var(--gold)"></i>
      <strong style="font-size:.9rem">${s.n}</strong>
    </div>
    <div style="font-size:.8rem;color:var(--muted)">
      📅 ${fmtDate(ws.fecha)} · ${ws.hora}
    </div>
  `;
  wGoTo(null); // stepOk
  document.querySelectorAll('.wstep').forEach(s=>s.classList.remove('active'));
  $('wstepOk').classList.add('active');

  // Abrir WhatsApp
  setTimeout(() => {
    window.open(`https://wa.me/573008650467?text=${encodeURIComponent(msg)}`, '_blank');
  }, 700);
}

/* ============================================================
   PWA INSTALL
   ============================================================ */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
});
function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(() => { deferredPrompt = null; });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}

/* ============================================================
   INIT
   ============================================================ */
renderCalendar();
updateProgress();
