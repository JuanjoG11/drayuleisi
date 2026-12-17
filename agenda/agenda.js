'use strict';

/* ══ SUPABASE ══ */
const SUPA_URL = 'https://lqtyyquegjjlqfgoacse.supabase.co';
const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxxdHl5cXVlZ2pqbHFmZ29hY3NlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0Mjc1NjQsImV4cCI6MjExMzAwMzU2NH0._QwlKhtg3W9ZZeXDEdwWcaQc5_Z_Yy3XIYdXPrBViyw';
const HDR = { 'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };
const HDR_GET = { 'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY };

async function dbInsert(data) {
  const r = await fetch(`${SUPA_URL}/rest/v1/citas`, { method:'POST', headers:HDR, body:JSON.stringify(data) });
  if (!r.ok) throw new Error(await r.text());
  return await r.json();
}
async function dbSelect(q='') {
  const r = await fetch(`${SUPA_URL}/rest/v1/citas?order=fecha.asc,hora.asc${q}`, { headers:HDR_GET });
  if (!r.ok) throw new Error(await r.text());
  return await r.json();
}
async function dbUpdate(id, data) {
  const r = await fetch(`${SUPA_URL}/rest/v1/citas?id=eq.${id}`, { method:'PATCH', headers:HDR, body:JSON.stringify(data) });
  return r.ok;
}
async function dbDelete(id) {
  const r = await fetch(`${SUPA_URL}/rest/v1/citas?id=eq.${id}`, { method:'DELETE', headers:HDR_GET });
  return r.ok;
}

/* ══ SERVICIOS ══ */
const SVC = [
  {cat:'🧼 Higiene & Prevención',items:[
    {id:'prof',  n:'Profilaxis dental',                     p:100000,  i:'fa-teeth-open'},
    {id:'hig',   n:'Higiene profunda con ultrasonido',      p:150000,  i:'fa-teeth'},
  ]},
  {cat:'✨ Estética dental',items:[
    {id:'blan',  n:'Blanqueamiento dental',   p:450000,  i:'fa-wand-magic-sparkles'},
    {id:'micro', n:'Microdiseño de Sonrisa',  p:900000,  i:'fa-star'},
    {id:'cres',  n:'Carillas en Resina',      p:1500000, i:'fa-gem'},
    {id:'cemax', n:'Carillas Emax',           p:750000,  i:'fa-gem',  note:'c/u'},
    {id:'ccer',  n:'Carillas Ceromeros',      p:450000,  i:'fa-gem'},
  ]},
  {cat:'🦷 Restauraciones',items:[
    {id:'r1', n:'Restauración resina – 1 sup.',  p:70000,  i:'fa-tooth'},
    {id:'r2', n:'Restauración resina – 2 sup.',  p:100000, i:'fa-tooth'},
    {id:'r3', n:'Restauración resina – +2 sup.', p:150000, i:'fa-tooth'},
  ]},
  {cat:'👑 Coronas & Núcleos',items:[
    {id:'cmp',  n:'Corona metal porcelana', p:800000,  i:'fa-crown'},
    {id:'czir', n:'Corona zirconio',        p:1300000, i:'fa-crown'},
    {id:'nmet', n:'Núcleo metálico',        p:180000,  i:'fa-circle-dot'},
    {id:'nfv',  n:'Núcleo fibra de vidrio', p:300000,  i:'fa-circle-dot'},
  ]},
  {cat:'😁 Prótesis',items:[
    {id:'pr1',  n:'Prótesis removible (1–5 piezas)', p:400000, i:'fa-shield-heart'},
    {id:'pr2',  n:'Prótesis removible (5+ piezas)',  p:850000, i:'fa-shield-heart'},
    {id:'prt',  n:'Prótesis totales',                p:850000, i:'fa-shield-heart'},
    {id:'prv',  n:'Provisionales',                   p:100000, i:'fa-clock'},
    {id:'ret',  n:'Retenedores',                     p:100000, i:'fa-align-center'},
  ]},
  {cat:'😴 Bruxismo',items:[
    {id:'fer', n:'Férula mío-relajante para bruxismo', p:450000, i:'fa-moon'},
  ]},
];
const allSvc = () => SVC.flatMap(c => c.items);
const findSvc = id => allSvc().find(s => s.id === id);

/* ══ UTILS ══ */
const $   = id => document.getElementById(id);
const fmt = n  => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const MESES_S = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const fmtD = str => { if (!str) return '—'; const d = new Date(str+'T12:00:00'); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const fmtDs = str => { if (!str) return '—'; const d = new Date(str+'T12:00:00'); return `${d.getDate()} ${MESES_S[d.getMonth()]} ${d.getFullYear()}`; };
const todayISO = () => new Date().toISOString().split('T')[0];

/* ══ HORAS ══ */
/* Guarda la hora como HH:MM (24h) y la muestra como "8:00 AM".
   Acepta también el formato antiguo "8:00 AM" de citas ya registradas. */
function horaKey(h) {
  if (!h) return 24*60;
  const m24 = h.match(/^(\d{1,2}):(\d{2})$/);
  if (m24) return (+m24[1])*60 + (+m24[2]);
  const m12 = h.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (m12) {
    let hh = +m12[1] % 12;
    if (/PM/i.test(m12[3])) hh += 12;
    return hh*60 + (+m12[2]);
  }
  return 24*60;
}
function fmtHora(h) {
  if (!h) return '—';
  const m24 = h.match(/^(\d{1,2}):(\d{2})$/);
  if (!m24) return h; /* formato antiguo */
  let hh = +m24[1];
  const ap = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  return `${hh}:${m24[2]} ${ap}`;
}
function sortPorHora(a, b) { return horaKey(a.hora) - horaKey(b.hora); }

const HORAS_RAPIDAS = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30'];
function buildHoraChips() {
  const wrap = $('horaChips'); if (!wrap) return;
  wrap.innerHTML = '';
  HORAS_RAPIDAS.forEach(h => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = fmtHora(h);
    b.onclick = () => setHora(h);
    wrap.appendChild(b);
  });
}
function setHora(h) {
  const i = $('nc_hora'); if (!i) return;
  i.value = h;
  document.querySelectorAll('.hora-chips .chip').forEach(c => c.classList.toggle('on', c.textContent === fmtHora(h)));
  updateReminderPreview();
}

function toast(msg, type='ok') {
  const el = $('toast');
  el.textContent = msg;
  el.style.borderLeftColor = type==='ok'?'#4caf80':type==='err'?'#e57070':'#d4a843';
  el.classList.add('show');
  setTimeout(()=>el.classList.remove('show'), 3000);
}

/* ══ LOGIN ══ */
const PASS = 'yuleisi2026';

function doLogin() {
  if ($('loginPw').value === PASS) {
    sessionStorage.setItem('yz_doc','1');
    $('loginWrap').style.display = 'none';
    $('appWrap').style.display   = 'flex';
    init();
  } else {
    $('loginErr').textContent = 'Contraseña incorrecta';
    $('loginPw').style.borderColor = '#e57070';
    setTimeout(()=>{ $('loginErr').textContent=''; $('loginPw').style.borderColor=''; }, 2000);
  }
}
function doLogout() {
  sessionStorage.removeItem('yz_doc');
  location.reload();
}
function togglePw() {
  const i = $('loginPw'); const e = $('pwEye');
  i.type = i.type==='password' ? 'text' : 'password';
  e.className = i.type==='password' ? 'fas fa-eye' : 'fas fa-eye-slash';
}

/* ══ MOBILE MENU ══ */
function toggleMobileMenu() {
  $('mobileDrawer').classList.toggle('open');
  $('mobileOverlay').classList.toggle('show');
}
function closeMobileMenu() {
  $('mobileDrawer').classList.remove('open');
  $('mobileOverlay').classList.remove('show');
}

/* ══ VISTAS ══ */
let allCitas = [];
let filteredCitas = [];
let filterQ = '', filterEst = '';

function gv(name) {
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.sb-link').forEach(l=>l.classList.remove('active'));
  document.querySelector(`[data-view="${name}"]`)?.classList.add('active');
  $('view-'+name).classList.add('active');
  const titles = {dash:'Dashboard',nueva:'Nueva cita',hoy:'Agenda de hoy',citas:'Calendario',precios:'Servicios & Tarifas'};
  $('topbarTitle').textContent = titles[name]||name;
  if (name==='hoy')   renderHoy();
  if (name==='citas') renderCal();
  if (name==='dash')  renderDash();
  document.getElementById('mainArea')?.scrollTo({top:0,behavior:'smooth'});
}

/* ══ INIT ══ */
window.addEventListener('load', () => {
  setTimeout(() => {
    $('splash').classList.add('off');
    if (sessionStorage.getItem('yz_doc')==='1') {
      $('appWrap').style.display = 'flex';
      init();
    } else {
      $('loginWrap').style.display = 'flex';
    }
  }, 1600);
});

function init() {
  setDate();
  loadAll();
  buildSvcSelect();
  buildHoraChips();
  renderPreciosList();
  setInterval(loadAll, 60000);
}

function setDate() {
  const d = new Date();
  $('topbarDate').textContent = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
  if ($('hoyFecha')) $('hoyFecha').textContent = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  // Fecha mínima en el input date
  const fi = $('nc_fecha');
  if (fi) fi.min = todayISO();
}

async function loadAll() {
  try {
    allCitas = await dbSelect();
    filteredCitas = [...allCitas];
    renderDash();
    renderHoy();
    renderCitasList();
    renderCal();
    renderCalDay();
  } catch(e) { toast('Sin conexión — datos no actualizados', 'warn'); }
}

/* ══ BUILD SELECT SERVICIOS ══ */
function buildSvcSelect() {
  const sel = $('nc_svc'); if(!sel) return;
  SVC.forEach(cat => {
    const og = document.createElement('optgroup');
    og.label = cat.cat;
    cat.items.forEach(s => {
      const o = document.createElement('option');
      o.value = s.id;
      o.textContent = `${s.n} — ${fmt(s.p)}${s.note?' ('+s.note+')':''}`;
      og.appendChild(o);
    });
    sel.appendChild(og);
  });
}

function onSvcChange() {
  const id = $('nc_svc').value;
  const s  = findSvc(id);
  const wrap = $('nc_precio_wrap');
  if (s) {
    wrap.style.display='flex';
    $('nc_precio_display').textContent = fmt(s.p) + (s.note?` (${s.note})`:'');
  } else {
    wrap.style.display='none';
  }
  updateReminderPreview();
}

/* ══ PREVIEW RECORDATORIO ══ */
function updateReminderPreview() {
  const nombre = $('nc_nombre')?.value.trim();
  const tel    = $('nc_tel')?.value.trim();
  const svcId  = $('nc_svc')?.value;
  const fecha  = $('nc_fecha')?.value;
  const hora   = $('nc_hora')?.value;
  const s      = findSvc(svcId);
  const el     = $('reminderPreview');
  if (!el) return;

  if (!nombre || !s || !fecha || !hora) {
    el.innerHTML = `<div class="rp-empty"><i class="fab fa-whatsapp"></i><p>Completa nombre, servicio, fecha y hora para previsualizar</p></div>`;
    $('charCount') && ($('charCount').textContent = '');
    return;
  }

  const msg = buildWAMsg({ nombre, telefono:tel, servicio_nom:s.n, precio:s.p, fecha, hora, nota:$('nc_nota')?.value.trim() });

  // Renderizar como burbuja de WhatsApp real
  const ahora = new Date().toLocaleTimeString('es-CO', {hour:'2-digit', minute:'2-digit'});
  const msgHtml = msg
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*([^*]+)\*/g,'<strong>$1</strong>')
    .replace(/\n/g,'<br/>');

  el.innerHTML = `
    <div class="wa-bubble-wrap">
      <div class="wa-bubble">
        ${msgHtml}
        <span class="wa-time">${ahora} ✓✓</span>
      </div>
    </div>`;

  if ($('charCount')) $('charCount').textContent = `${msg.length} caracteres`;
}

// Listeners para actualizar preview en tiempo real
['nc_nombre','nc_tel','nc_fecha','nc_hora','nc_nota'].forEach(id => {
  document.addEventListener('input', e => { if (e.target.id===id) syncHoraChips(); updateReminderPreview(); });
});
function syncHoraChips() {
  const v = $('nc_hora')?.value;
  document.querySelectorAll('.hora-chips .chip').forEach(c => c.classList.toggle('on', !!v && c.textContent === fmtHora(v)));
}

/* ══ CONSTRUIR MENSAJE WA ══ */
function buildWAMsg(c) {
  return `*Recordatorio de cita – Odonto Oral*

Hola ${c.nombre}, te recordamos tu cita con la *Dra. Yuleisi Zambrano*:

• *Tratamiento:* ${c.servicio_nom}
• *Fecha:* ${fmtD(c.fecha)}
• *Hora:* ${fmtHora(c.hora)}
• *Valor:* ${fmt(c.precio)}
• *Dirección:* Carrera 16 #19-104, Pereira, Risaralda${c.nota ? `\n\n• *Nota:* ${c.nota}` : ''}

Por favor confirma tu asistencia respondiendo este mensaje.
¡Te esperamos con mucho cariño!

_Odonto Oral · Dra. Yuleisi Zambrano_`;
}

/* ══ GUARDAR CITA ══ */
function collectForm() {
  const nombre = $('nc_nombre').value.trim();
  const tel    = $('nc_tel').value.trim();
  const svcId  = $('nc_svc').value;
  const fecha  = $('nc_fecha').value;
  const hora   = $('nc_hora').value;

  // Validar
  let ok = true;
  ['nc_nombre','nc_tel','nc_svc','nc_fecha','nc_hora'].forEach(id => {
    const el = $(id);
    if (!el.value.trim()) { el.classList.add('err'); ok=false; }
    else el.classList.remove('err');
  });
  if (!ok) { toast('Completa todos los campos obligatorios', 'err'); return null; }

  const s = findSvc(svcId);
  return {
    nombre, telefono:tel,
    email: $('nc_email').value.trim() || null,
    servicio_id: svcId, servicio_nom: s.n,
    precio: s.p, fecha, hora,
    nota: $('nc_nota').value.trim() || null,
    estado: 'confirmada', canal: 'agenda'
  };
}

async function guardarCita() {
  const data = collectForm(); if (!data) return;
  try {
    const res = await dbInsert(data);
    showSaveSuccess(res[0], false);
    toast('✅ Cita guardada correctamente');
    await loadAll();
  } catch(e) { toast('Error al guardar: ' + e.message, 'err'); }
}

async function guardarYEnviar() {
  const data = collectForm(); if (!data) return;
  try {
    const res = await dbInsert(data);
    const c = res[0];
    showSaveSuccess(c, true);
    toast('✅ Cita guardada');
    await loadAll();
    // Abrir WhatsApp
    const tel = c.telefono.replace(/\D/g,'');
    const prefix = tel.startsWith('57') ? '' : '57';
    const msg = buildWAMsg(c);
    setTimeout(()=> window.open(`https://wa.me/${prefix}${tel}?text=${encodeURIComponent(msg)}`,'_blank'), 500);
  } catch(e) { toast('Error: ' + e.message, 'err'); }
}

function showSaveSuccess(c, sent) {
  const el = $('saveSuccess');
  el.style.display = 'flex';
  $('ssMsg').textContent = `${c.nombre} · ${c.servicio_nom} · ${fmtDs(c.fecha)} ${fmtHora(c.hora)}${sent ? ' · Recordatorio enviado por WhatsApp ✓' : ''}`;
}

function nuevaCita() {
  ['nc_nombre','nc_tel','nc_email','nc_nota'].forEach(id => { const e=$(id); if(e) e.value=''; });
  const sel=$('nc_svc'); if(sel) sel.value='';
  const fi=$('nc_fecha'); if(fi) fi.value='';
  const hi=$('nc_hora'); if(hi) hi.value='';
  syncHoraChips();
  $('nc_precio_wrap').style.display='none';
  $('saveSuccess').style.display='none';
  $('reminderPreview').innerHTML=`<div class="rp-empty"><i class="fab fa-whatsapp"></i><p>Completa los datos para previsualizar el mensaje</p></div>`;
}

/* ══ DASHBOARD ══ */
function renderDash() {
  const total = allCitas.length;
  const pend  = allCitas.filter(c=>c.estado==='pendiente').length;
  const conf  = allCitas.filter(c=>c.estado==='confirmada').length;
  const valor = allCitas.filter(c=>c.estado!=='cancelada').reduce((a,c)=>a+(c.precio||0),0);
  $('k1').textContent = total;
  $('k2').textContent = pend;
  $('k3').textContent = conf;
  $('k4').textContent = fmt(valor);

  // Hoy
  const hoy = todayISO();
  const citasHoy = allCitas.filter(c=>c.fecha===hoy).sort(sortPorHora);
  const dh = $('dashHoy');
  if (!citasHoy.length) {
    dh.innerHTML = `<div style="color:var(--mt);font-size:.82rem;padding:12px 0"><i class="fas fa-calendar-xmark" style="margin-right:6px;opacity:.4"></i>Sin citas para hoy</div>`;
  } else {
    dh.innerHTML = citasHoy.slice(0,4).map(c=>`
      <div class="dc-item">
        <div class="dc-hora">${fmtHora(c.hora)}</div>
        <div class="dc-info">
          <div class="dc-svc">${c.servicio_nom}</div>
          <div class="dc-pac">${c.nombre} · ${c.telefono||''}</div>
        </div>
        ${badgeHtml(c.estado)}
      </div>`).join('');
  }

  // Top servicios
  const counts = {};
  allCitas.forEach(c=>{ counts[c.servicio_nom]=(counts[c.servicio_nom]||0)+1; });
  const top = Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const maxC = top[0]?.[1]||1;
  $('dashTop').innerHTML = top.length ? top.map(([nm,cnt],i)=>`
    <div class="top-row">
      <span class="top-num">${i+1}</span>
      <div class="top-bar-wrap">
        <div class="top-name">${nm}</div>
        <div class="top-bar" style="width:${(cnt/maxC)*100}%"></div>
      </div>
      <span class="top-count">${cnt}</span>
    </div>`).join('') : '<p style="color:var(--mt);font-size:.82rem">Sin datos aún</p>';
}

/* ══ HOY ══ */
function renderHoy() {
  const hoy = todayISO();
  const list = allCitas.filter(c=>c.fecha===hoy).sort(sortPorHora);
  renderCards('hoyList', list);
}

/* ══ TODAS LAS CITAS ══ */
function renderCitasList() {
  $('citasCount').textContent = `${filteredCitas.length} cita${filteredCitas.length!==1?'s':''}`;
}

/* ══ CALENDARIO ══ */
let calY = new Date().getFullYear();
let calM = new Date().getMonth();
let calSel = null; /* fecha ISO seleccionada */

const iso = (y,m,d) => `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

function calMove(delta) {
  calM += delta;
  if (calM < 0) { calM = 11; calY--; }
  if (calM > 11) { calM = 0; calY++; }
  calSel = null;
  renderCal();
  renderCalDay();
}
function calIrHoy() {
  const d = new Date();
  calY = d.getFullYear(); calM = d.getMonth(); calSel = null;
  renderCal();
  renderCalDay();
  calSelect(todayISO());
}
function renderCal() {
  renderCitasList();
  const grid = $('calGrid'); if (!grid) return;
  $('calTitle').textContent = `${MESES[calM]} ${calY}`;

  const porFecha = {};
  allCitas.forEach(c => { (porFecha[c.fecha] = porFecha[c.fecha] || []).push(c); });
  Object.values(porFecha).forEach(l => l.sort(sortPorHora));

  const hoy = todayISO();
  const primero = new Date(calY, calM, 1).getDay(); /* 0=domingo */
  const diasMes = new Date(calY, calM+1, 0).getDate();
  const prevMes = new Date(calY, calM, 0).getDate();

  let html = '';
  for (let i = 0; i < 42; i++) {
    const dow = i % 7;
    let dNum, fecha, otra = false;
    if (i < primero)            { dNum = prevMes - primero + 1 + i; otra = true; }
    else if (i < primero + diasMes) { dNum = i - primero + 1; }
    else                        { dNum = i - primero - diasMes + 1; otra = true; }

    if (otra) {
      const pm = calM + (i < primero ? -1 : 1);
      const py = calY + (pm < 0 ? -1 : pm > 11 ? 1 : 0);
      fecha = iso(py, ((pm+12)%12), dNum);
    } else {
      fecha = iso(calY, calM, dNum);
    }

    const citas = porFecha[fecha] || [];
    const chips = citas.slice(0,3).map(c =>
      `<span class="cal-chip ${c.estado}" onclick="event.stopPropagation();showDetail(${c.id})">${fmtHora(c.hora)} ${c.nombre}</span>`
    ).join('');
    const mas = citas.length > 3 ? `<span class="cal-mas">+${citas.length-3} más</span>` : '';

    html += `
      <div class="cal-cell${otra?' other':''}${fecha===hoy?' today':''}${fecha===calSel?' sel':''}" onclick="calSelect('${fecha}')">
        <div class="cal-num">${dNum}</div>
        ${chips}${mas}
      </div>`;
  }
  grid.innerHTML = html;
}
function calSelect(fecha) {
  calSel = fecha;
  renderCal();
  renderCalDay();
}
function renderCalDay() {
  const box = $('calDayBox'); if (!box) return;
  if (!calSel) { box.style.display = 'none'; return; }
  box.style.display = 'block';
  $('calDayTitle').textContent = fmtD(calSel);
  const list = allCitas.filter(c => c.fecha === calSel).sort(sortPorHora);
  renderCards('calDayList', list);
}
function filterCitas(q) { filterQ=q.toLowerCase().trim(); applyFilters(); }
function filterEstado(est) { filterEst=est; applyFilters(); }
function applyFilters() {
  filteredCitas = allCitas.filter(c => {
    const mq = !filterQ || c.nombre?.toLowerCase().includes(filterQ) || c.servicio_nom?.toLowerCase().includes(filterQ) || c.telefono?.includes(filterQ);
    const me = !filterEst || c.estado===filterEst;
    return mq && me;
  });
  renderCitasList();
}

/* ══ RENDER CARDS ══ */
function renderCards(elId, list) {
  const el = $(elId);
  if (!el) return;
  if (!list.length) {
    el.innerHTML = `<div class="empty-state"><i class="fas fa-calendar-xmark"></i><h3>Sin citas</h3><p>No hay citas en este período</p></div>`;
    return;
  }
  el.innerHTML = list.map(c => `
    <div class="cita-card" onclick="showDetail(${c.id})">
      <div class="cc-top">
        <div>
          <div class="cc-svc">${c.servicio_nom}</div>
          <div class="cc-pac"><i class="fas fa-user" style="color:var(--g);font-size:.7rem;margin-right:4px"></i>${c.nombre} · ${c.telefono||''}</div>
        </div>
        ${badgeHtml(c.estado)}
      </div>
      <div class="cc-meta">
        <span class="cc-fecha"><i class="fas fa-calendar"></i>${fmtDs(c.fecha)}</span>
        <span class="cc-hora"><i class="fas fa-clock"></i>${fmtHora(c.hora)}</span>
      </div>
      <div class="cc-bottom">
        <span class="cc-price">${fmt(c.precio)}</span>
        <div class="cc-actions-mini" onclick="event.stopPropagation()">
          ${c.telefono?`<a class="act wa" href="${waLink(c)}" target="_blank" onclick="event.stopPropagation()"><i class="fab fa-whatsapp"></i></a>`:''}
          ${c.estado==='pendiente'?`<button class="act conf" onclick="cambiarEstado(${c.id},'confirmada')">✓</button>`:''}
          ${c.estado==='confirmada'?`<button class="act comp" onclick="cambiarEstado(${c.id},'completada')">✓✓</button>`:''}
        </div>
      </div>
    </div>`).join('');
}

/* ══ BADGE ══ */
function badgeHtml(est) {
  const map = { pendiente:'<span class="badge pendiente">⏳ Pendiente</span>', confirmada:'<span class="badge confirmada">✓ Confirmada</span>', completada:'<span class="badge completada">✓✓ Completada</span>', cancelada:'<span class="badge cancelada">✗ Cancelada</span>' };
  return map[est] || `<span class="badge">${est}</span>`;
}

/* ══ WA LINK ══ */
function waLink(c) {
  const tel = (c.telefono||'').replace(/\D/g,'');
  const prefix = tel.startsWith('57')?'':'57';
  return `https://wa.me/${prefix}${tel}?text=${encodeURIComponent(buildWAMsg(c))}`;
}

/* ══ CAMBIAR ESTADO ══ */
async function cambiarEstado(id, estado) {
  await dbUpdate(id, { estado });
  toast(`Cita marcada como ${estado} ✓`);
  await loadAll();
}

/* ══ MODAL DETALLE ══ */
function showDetail(id) {
  const c = allCitas.find(x=>x.id===id);
  if (!c) return;
  $('modalContent').innerHTML = `
    <div class="modal-title"><i class="fas fa-calendar-check"></i>Cita #${c.id}</div>
    <div class="modal-row"><i class="fas fa-user"></i><span class="modal-k">Paciente</span><span class="modal-v">${c.nombre}</span></div>
    <div class="modal-row"><i class="fab fa-whatsapp"></i><span class="modal-k">WhatsApp</span><span class="modal-v">${c.telefono||'—'}</span></div>
    ${c.email?`<div class="modal-row"><i class="fas fa-envelope"></i><span class="modal-k">Correo</span><span class="modal-v">${c.email}</span></div>`:''}
    <div class="modal-row"><i class="fas fa-tooth"></i><span class="modal-k">Servicio</span><span class="modal-v">${c.servicio_nom}</span></div>
    <div class="modal-row"><i class="fas fa-coins"></i><span class="modal-k">Valor</span><span class="modal-v">${fmt(c.precio)}</span></div>
    <div class="modal-row"><i class="fas fa-calendar"></i><span class="modal-k">Fecha</span><span class="modal-v">${fmtD(c.fecha)}</span></div>
    <div class="modal-row"><i class="fas fa-clock"></i><span class="modal-k">Hora</span><span class="modal-v">${fmtHora(c.hora)}</span></div>
    <div class="modal-row"><i class="fas fa-circle-info"></i><span class="modal-k">Estado</span><span class="modal-v">${badgeHtml(c.estado)}</span></div>
    ${c.nota?`<div class="modal-row"><i class="fas fa-comment-medical"></i><span class="modal-k">Nota</span><span class="modal-v">${c.nota}</span></div>`:''}
    <div class="modal-row"><i class="fas fa-clock-rotate-left"></i><span class="modal-k">Registrada</span><span class="modal-v">${new Date(c.created_at).toLocaleString('es-CO')}</span></div>
    <div class="modal-actions">
      ${c.telefono?`<a class="act wa" href="${waLink(c)}" target="_blank"><i class="fab fa-whatsapp"></i> Enviar recordatorio</a>`:''}
      ${c.estado==='pendiente'?`<button class="act conf" onclick="cambiarEstado(${c.id},'confirmada');closeModal()">Confirmar</button>`:''}
      ${c.estado==='confirmada'?`<button class="act comp" onclick="cambiarEstado(${c.id},'completada');closeModal()">Completar</button>`:''}
      ${c.estado!=='cancelada'&&c.estado!=='completada'?`<button class="act canc" onclick="cambiarEstado(${c.id},'cancelada');closeModal()">Cancelar cita</button>`:''}
    </div>`;
  $('modalOverlay').classList.add('show');
}
function closeModal(e) {
  if (!e || e.target===$('modalOverlay')) $('modalOverlay').classList.remove('show');
}

/* ══ PRECIOS ══ */
function renderPreciosList(q='') {
  const el = $('preciosList'); if(!el) return;
  el.innerHTML = '';
  const qr = q.toLowerCase().trim();
  SVC.forEach(cat => {
    const items = cat.items.filter(s=>!qr||s.n.toLowerCase().includes(qr));
    if (!items.length) return;
    el.innerHTML += `<div class="pcat">${cat.cat}</div>`;
    items.forEach(s => {
      const d = document.createElement('div');
      d.className = 'pi';
      d.innerHTML = `
        <div class="pi-l">
          <div class="pi-ic"><i class="fas ${s.i}"></i></div>
          <div><div class="pi-nm">${s.n}</div>${s.note?`<div class="pi-nt">${s.note}</div>`:''}</div>
        </div>
        <div class="pi-p">${fmt(s.p)}</div>`;
      d.onclick = () => {
        // Pre-seleccionar servicio en el formulario
        gv('nueva');
        setTimeout(()=>{ const sel=$('nc_svc'); if(sel){sel.value=s.id; onSvcChange();} }, 100);
      };
      el.appendChild(d);
    });
  });
}

/* ══ PWA ══ */
let dp = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); dp=e; });
function installApp() { if(dp){dp.prompt();dp.userChoice.then(()=>{dp=null;});} }
if ('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
