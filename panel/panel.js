'use strict';

/* ══ CONFIG SUPABASE ══ */
const SUPA_URL = 'https://lqtyyquegjjlqfgoacse.supabase.co';
const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxxdHl5cXVlZ2pqbHFmZ29hY3NlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0Mjc1NjQsImV4cCI6MjExMzAwMzU2NH0._QwlKhtg3W9ZZeXDEdwWcaQc5_Z_Yy3XIYdXPrBViyw';
const HDR = {
  'apikey':        SUPA_KEY,
  'Authorization': 'Bearer ' + SUPA_KEY,
  'Content-Type':  'application/json',
  'Prefer':        'return=representation'
};

/* ══ CONTRASEÑA DEL PANEL ══ */
const PANEL_PASS = 'odontoral2024';

/* ══ UTILS ══ */
const $   = id => document.getElementById(id);
const fmt = n  => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const MESES_L = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_L  = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

function fmtDate(str) {
  if (!str) return '—';
  const d = new Date(str + 'T12:00:00');
  return `${DIAS_L[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}
function fmtDateShort(str) {
  if (!str) return '—';
  const d = new Date(str + 'T12:00:00');
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}
function todayISO() { return new Date().toISOString().split('T')[0]; }

/* Hora: se guarda como HH:MM (24h); las citas viejas traen "8:00 AM" */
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
  if (!m24) return h;
  let hh = +m24[1];
  const ap = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  return `${hh}:${m24[2]} ${ap}`;
}
const sortPorHora = (a,b) => horaKey(a.hora) - horaKey(b.hora);
function weekISO()  {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay()); // domingo
  const start = d.toISOString().split('T')[0];
  d.setDate(d.getDate() + 6); // sábado
  const end   = d.toISOString().split('T')[0];
  return { start, end };
}

/* ══ TOAST ══ */
function toast(msg, type = 'info') {
  const el = $('toast');
  el.textContent = msg;
  el.style.borderLeftColor = type === 'ok' ? '#4caf80' : type === 'err' ? '#e57070' : '#d4a843';
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3000);
}

/* ══ ESTADO ══ */
let allCitas  = [];
let filtered  = [];
let currentQ  = '';
let currentEst = '';

/* ══ SUPABASE ══ */
async function fetchCitas() {
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/citas?order=fecha.asc,hora.asc`, { headers: HDR });
    if (!r.ok) throw new Error(await r.text());
    return await r.json();
  } catch(e) {
    toast('Error al cargar citas: ' + e.message, 'err');
    return [];
  }
}

async function updateEstado(id, estado) {
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/citas?id=eq.${id}`, {
      method: 'PATCH',
      headers: HDR,
      body: JSON.stringify({ estado })
    });
    if (!r.ok) throw new Error(await r.text());
    toast(`Cita ${estado} ✓`, 'ok');
    await loadAll();
  } catch(e) {
    toast('Error al actualizar: ' + e.message, 'err');
  }
}

async function deleteCita(id) {
  if (!confirm('¿Eliminar esta cita definitivamente?')) return;
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/citas?id=eq.${id}`, {
      method: 'DELETE', headers: HDR
    });
    if (!r.ok) throw new Error(await r.text());
    toast('Cita eliminada', 'ok');
    await loadAll();
  } catch(e) {
    toast('Error al eliminar: ' + e.message, 'err');
  }
}

/* ══ CARGAR TODO ══ */
async function loadAll() {
  allCitas = await fetchCitas();
  filtered = [...allCitas];
  renderDashboard();
  renderTabCitas();
  renderHoy();
  renderSemana();
}

/* ══ LOGIN ══ */
function checkLogin() {
  const val = $('pwInput').value;
  if (val === PANEL_PASS) {
    $('loginScreen').style.display = 'none';
    $('panelApp').style.display    = 'flex';
    sessionStorage.setItem('yz_panel', '1');
    loadAll();
    setTopbarDate();
  } else {
    $('loginErr').textContent = 'Contraseña incorrecta';
    $('pwInput').style.borderColor = '#e57070';
    setTimeout(() => { $('loginErr').textContent = ''; $('pwInput').style.borderColor = ''; }, 2000);
  }
}

function logout() {
  sessionStorage.removeItem('yz_panel');
  $('loginScreen').style.display = 'flex';
  $('panelApp').style.display    = 'none';
  $('pwInput').value = '';
}

function togglePw() {
  const inp = $('pwInput'), eye = $('pwEye');
  if (inp.type === 'password') { inp.type = 'text';     eye.className = 'fas fa-eye-slash'; }
  else                         { inp.type = 'password'; eye.className = 'fas fa-eye'; }
}

function setTopbarDate() {
  const now = new Date();
  $('topbarDate').textContent = `${DIAS_L[now.getDay()]} ${now.getDate()} de ${MESES_L[now.getMonth()]} de ${now.getFullYear()}`;
}

/* ══ TABS ══ */
function showTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('active'));
  $('tab-' + name).classList.add('active');
  document.querySelector(`[onclick="showTab('${name}')"]`).classList.add('active');
  const titles = { dashboard:'Dashboard', citas:'Todas las citas', hoy:'Agenda de hoy', semana:'Esta semana' };
  $('topbarTitle').textContent = titles[name] || name;
}

/* ══ BADGE HTML ══ */
function badgeHtml(estado) {
  const map = {
    pendiente:  '<span class="badge pendiente"><i class="fas fa-hourglass-half"></i> Pendiente</span>',
    confirmada: '<span class="badge confirmada"><i class="fas fa-check"></i> Confirmada</span>',
    completada: '<span class="badge completada"><i class="fas fa-check-double"></i> Completada</span>',
    cancelada:  '<span class="badge cancelada"><i class="fas fa-times"></i> Cancelada</span>',
  };
  return map[estado] || `<span class="badge">${estado}</span>`;
}

/* ══ BOTONES DE ACCIÓN ══ */
function actionBtns(c) {
  const wa = `https://wa.me/${c.telefono?.replace(/\D/g,'')}?text=${encodeURIComponent(`Hola ${c.nombre}, te confirmamos tu cita el ${fmtDate(c.fecha)} a las ${fmtHora(c.hora)} para ${c.servicio_nom}. ¡Te esperamos! 🦷`)}`;
  let btns = `<button class="act-btn detail" onclick="showDetail(${c.id})"><i class="fas fa-eye"></i></button>`;
  if (c.telefono) btns += `<a class="act-btn wa" href="${wa}" target="_blank"><i class="fab fa-whatsapp"></i></a>`;
  if (c.estado === 'pendiente')  btns += `<button class="act-btn confirm" onclick="updateEstado(${c.id},'confirmada')">Confirmar</button>`;
  if (c.estado === 'confirmada') btns += `<button class="act-btn complete" onclick="updateEstado(${c.id},'completada')">Completar</button>`;
  if (c.estado !== 'cancelada' && c.estado !== 'completada')
    btns += `<button class="act-btn cancel" onclick="updateEstado(${c.id},'cancelada')">Cancelar</button>`;
  return btns;
}

/* ══ DASHBOARD ══ */
function renderDashboard() {
  const total     = allCitas.length;
  const pend      = allCitas.filter(c => c.estado === 'pendiente').length;
  const conf      = allCitas.filter(c => c.estado === 'confirmada').length;
  const valor     = allCitas.filter(c => c.estado !== 'cancelada').reduce((a,c) => a + (c.precio||0), 0);

  $('k1').textContent = total;
  $('k2').textContent = pend;
  $('k3').textContent = conf;
  $('k4').textContent = fmt(valor);

  // Citas de hoy en dashboard
  const hoy = todayISO();
  const citasHoy = allCitas.filter(c => c.fecha === hoy).sort(sortPorHora);
  const dh = $('dashHoy');
  if (!citasHoy.length) {
    dh.innerHTML = `<div class="empty-panel"><i class="fas fa-calendar-xmark"></i><p>Sin citas para hoy</p></div>`;
  } else {
    dh.innerHTML = citasHoy.map(c => `
      <div class="mini-item">
        <div class="mi-hora">${fmtHora(c.hora)}</div>
        <div class="mi-info">
          <div class="mi-svc">${c.servicio_nom}</div>
          <div class="mi-pac">${c.nombre} · ${c.telefono || ''}</div>
        </div>
        ${badgeHtml(c.estado)}
      </div>`).join('');
  }

  // Top servicios
  const counts = {};
  allCitas.forEach(c => { counts[c.servicio_nom] = (counts[c.servicio_nom]||0) + 1; });
  const top = Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0,5);
  const maxC = top[0]?.[1] || 1;
  $('dashTop').innerHTML = top.length ? top.map(([nm, cnt], i) => `
    <div class="top-item">
      <span class="top-num">${i+1}</span>
      <div class="top-bar-wrap">
        <div class="top-name">${nm}</div>
        <div class="top-bar" style="width:${(cnt/maxC)*100}%"></div>
      </div>
      <span class="top-count">${cnt}</span>
    </div>`).join('') : '<p style="color:var(--mt);font-size:.82rem">Sin datos aún</p>';
}

/* ══ TABLA TODAS LAS CITAS ══ */
function renderTabCitas() {
  const list = filtered.length || currentQ || currentEst ? filtered : allCitas;
  const tbody = $('citasBody');
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--mt)">
      <i class="fas fa-calendar-xmark" style="display:block;font-size:2rem;opacity:.2;margin-bottom:8px"></i>
      Sin citas registradas aún</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(c => `
    <tr>
      <td class="td-id">#${c.id}</td>
      <td class="td-pac"><strong>${c.nombre}</strong><span>${c.telefono||''}</span></td>
      <td class="td-svc">${c.servicio_nom}</td>
      <td class="td-fecha">${fmtDateShort(c.fecha)}</td>
      <td class="td-hora">${fmtHora(c.hora)}</td>
      <td class="td-val">${fmt(c.precio)}</td>
      <td>${badgeHtml(c.estado)}</td>
      <td><div class="td-actions">${actionBtns(c)}</div></td>
    </tr>`).join('');
}

function filterCitas(q) {
  currentQ = q.toLowerCase().trim();
  applyFilters();
}
function filterEstado(est) {
  currentEst = est;
  applyFilters();
}
function applyFilters() {
  filtered = allCitas.filter(c => {
    const matchQ   = !currentQ || c.nombre?.toLowerCase().includes(currentQ) || c.servicio_nom?.toLowerCase().includes(currentQ) || c.telefono?.includes(currentQ);
    const matchEst = !currentEst || c.estado === currentEst;
    return matchQ && matchEst;
  });
  renderTabCitas();
}

/* ══ HOY ══ */
function renderHoy() {
  const hoy = todayISO();
  const now = new Date();
  $('hoyLabel').textContent = `${DIAS_L[now.getDay()]} ${now.getDate()} de ${MESES_L[now.getMonth()]}`;
  const list = allCitas.filter(c => c.fecha === hoy).sort(sortPorHora);
  renderCitasCards('hoyList', list);
}

/* ══ SEMANA ══ */
function renderSemana() {
  const { start, end } = weekISO();
  const list = allCitas.filter(c => c.fecha >= start && c.fecha <= end).sort((a,b) => {
    if (a.fecha !== b.fecha) return a.fecha > b.fecha ? 1 : -1;
    return horaKey(a.hora) - horaKey(b.hora);
  });
  renderCitasCards('semanaList', list);
}

/* ══ CARDS GENÉRICO ══ */
function renderCitasCards(elId, list) {
  const el = $(elId);
  if (!list.length) {
    el.innerHTML = `<div class="empty-panel"><i class="fas fa-calendar-xmark"></i><p>No hay citas en este período</p></div>`;
    return;
  }
  el.innerHTML = list.map(c => `
    <div class="cita-card">
      <div class="cc-time">
        <strong>${fmtHora(c.hora)}</strong>
        <span>${fmtDateShort(c.fecha)}</span>
      </div>
      <div class="cc-div"></div>
      <div class="cc-info">
        <div class="cc-svc">${c.servicio_nom}</div>
        <div class="cc-pac">${c.nombre} · ${c.telefono||''} · ${fmt(c.precio)}</div>
        <div style="margin-top:5px">${badgeHtml(c.estado)}</div>
      </div>
      <div class="cc-actions">${actionBtns(c)}</div>
    </div>`).join('');
}

/* ══ MODAL DETALLE ══ */
function showDetail(id) {
  const c = allCitas.find(x => x.id === id);
  if (!c) return;
  $('modalContent').innerHTML = `
    <h3 style="font-family:var(--serif);font-size:1.4rem;margin-bottom:16px;color:var(--dk)">
      <i class="fas fa-calendar-check" style="color:var(--g);margin-right:8px"></i>Detalle de cita #${c.id}
    </h3>
    <div class="modal-row"><i class="fas fa-user"></i><span class="modal-row-k">Paciente</span><span class="modal-row-v">${c.nombre}</span></div>
    <div class="modal-row"><i class="fab fa-whatsapp"></i><span class="modal-row-k">WhatsApp</span><span class="modal-row-v">${c.telefono||'—'}</span></div>
    ${c.email ? `<div class="modal-row"><i class="fas fa-envelope"></i><span class="modal-row-k">Correo</span><span class="modal-row-v">${c.email}</span></div>` : ''}
    <div class="modal-row"><i class="fas fa-tooth"></i><span class="modal-row-k">Servicio</span><span class="modal-row-v">${c.servicio_nom}</span></div>
    <div class="modal-row"><i class="fas fa-coins"></i><span class="modal-row-k">Valor</span><span class="modal-row-v">${fmt(c.precio)}</span></div>
    <div class="modal-row"><i class="fas fa-calendar"></i><span class="modal-row-k">Fecha</span><span class="modal-row-v">${fmtDate(c.fecha)}</span></div>
    <div class="modal-row"><i class="fas fa-clock"></i><span class="modal-row-k">Hora</span><span class="modal-row-v">${fmtHora(c.hora)}</span></div>
    <div class="modal-row"><i class="fas fa-circle-info"></i><span class="modal-row-k">Estado</span><span class="modal-row-v">${badgeHtml(c.estado)}</span></div>
    ${c.nota ? `<div class="modal-row"><i class="fas fa-comment-medical"></i><span class="modal-row-k">Nota</span><span class="modal-row-v">${c.nota}</span></div>` : ''}
    <div class="modal-row"><i class="fas fa-clock-rotate-left"></i><span class="modal-row-k">Creada</span><span class="modal-row-v">${new Date(c.created_at).toLocaleString('es-CO')}</span></div>
    <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
      ${c.estado==='pendiente'  ? `<button class="act-btn confirm" onclick="updateEstado(${c.id},'confirmada');closeModal()">Confirmar</button>` : ''}
      ${c.estado==='confirmada' ? `<button class="act-btn complete" onclick="updateEstado(${c.id},'completada');closeModal()">Marcar completada</button>` : ''}
      ${c.estado!=='cancelada'&&c.estado!=='completada' ? `<button class="act-btn cancel" onclick="updateEstado(${c.id},'cancelada');closeModal()">Cancelar cita</button>` : ''}
      ${c.telefono ? `<a class="act-btn wa" href="https://wa.me/${c.telefono.replace(/\D/g,'')}?text=${encodeURIComponent('Hola '+c.nombre+', confirmamos tu cita el '+fmtDate(c.fecha)+' a las '+fmtHora(c.hora)+' para '+c.servicio_nom+'. ¡Te esperamos! 🦷✨')}" target="_blank"><i class="fab fa-whatsapp"></i> WhatsApp</a>` : ''}
    </div>`;
  $('modalOverlay').classList.add('show');
}

function closeModal() { $('modalOverlay').classList.remove('show'); }

/* ══ INIT ══ */
document.addEventListener('DOMContentLoaded', () => {
  setTopbarDate();
  // Auto-login si ya estaba autenticado en esta sesión
  if (sessionStorage.getItem('yz_panel') === '1') {
    $('loginScreen').style.display = 'none';
    $('panelApp').style.display    = 'flex';
    loadAll();
  }
  // Recargar cada 60 segundos automáticamente
  setInterval(() => {
    if (sessionStorage.getItem('yz_panel') === '1') loadAll();
  }, 60000);
});
