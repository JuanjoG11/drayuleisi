'use strict';

/* ══ SUPABASE ══ */
const SUPA_URL = 'https://lqtyyquegjjlqfgoacse.supabase.co';
const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxxdHl5cXVlZ2pqbHFmZ29hY3NlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0Mjc1NjQsImV4cCI6MjExMzAwMzU2NH0._QwlKhtg3W9ZZeXDEdwWcaQc5_Z_Yy3XIYdXPrBViyw';
const SUPA_HDR = { 'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

async function supaInsert(data) {
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/citas`, {
      method: 'POST', headers: SUPA_HDR, body: JSON.stringify(data)
    });
    if (!r.ok) throw new Error(await r.text());
    return await r.json();
  } catch(e) { console.error('Supabase insert error:', e); return null; }
}

async function supaSelect(filters = '') {
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/citas?order=created_at.desc${filters}`, {
      headers: { 'apikey': SUPA_KEY, 'Authorization': 'Bearer ' + SUPA_KEY }
    });
    if (!r.ok) throw new Error(await r.text());
    return await r.json();
  } catch(e) { console.error('Supabase select error:', e); return []; }
}

async function supaUpdate(id, data) {
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/citas?id=eq.${id}`, {
      method: 'PATCH', headers: SUPA_HDR, body: JSON.stringify(data)
    });
    return r.ok;
  } catch(e) { return false; }
}

/* ══ DATOS ══ */
const SVC = [
  {cat:'🧼 Higiene & Prevención',items:[
    {id:'prof',  n:'Profilaxis dental',                     p:100000, i:'fa-teeth-open'},
    {id:'hig',   n:'Higiene profunda con ultrasonido',      p:150000, i:'fa-teeth'},
  ]},
  {cat:'✨ Estética dental',items:[
    {id:'blan',  n:'Blanqueamiento dental',   p:450000,  i:'fa-wand-magic-sparkles'},
    {id:'micro', n:'Microdiseño de Sonrisa',  p:900000,  i:'fa-star'},
    {id:'cres',  n:'Carillas en Resina',      p:1500000, i:'fa-gem'},
    {id:'cemax', n:'Carillas Emax',           p:750000,  i:'fa-gem',  note:'Precio por unidad'},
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

const HRS = ['8:00 AM','9:00 AM','10:00 AM','11:00 AM','2:00 PM','3:00 PM','4:00 PM','5:00 PM'];
const HRS_SAB = ['8:00 AM','9:00 AM','10:00 AM','11:00 AM'];
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

/* ══ UTILS ══ */
const $  = id => document.getElementById(id);
const fmt = n => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
const fmtD = d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
const fmtDs = d => `${d.getDate()} ${MESES[d.getMonth()].slice(0,3)} ${d.getFullYear()}`;
const allSvc = () => SVC.flatMap(c => c.items);

/* ══ HISTORIAL ══ */
const KEY = 'yz_v2';
const loadH = () => { try { return JSON.parse(localStorage.getItem(KEY)||'[]'); } catch { return []; } };
const saveH = l => localStorage.setItem(KEY, JSON.stringify(l));
function addH(c) { const l = loadH(); l.unshift({...c, id:Date.now()}); saveH(l); }
function clearHist() {
  if (!confirm('¿Borrar todo el historial?')) return;
  localStorage.removeItem(KEY);
  renderHistory(); renderHome();
}

/* ══ ESTADO WIZARD ══ */
let ws = { step:1, svc:null, fecha:null, hora:null, nombre:'', tel:'', email:'', nota:'',
           cy:new Date().getFullYear(), cm:new Date().getMonth() };

/* ══ SPLASH ══ */
window.addEventListener('load', () => {
  setTimeout(() => {
    $('splash').classList.add('off');
    $('appWrap').style.display = '';
    renderHome();
    renderSvc();
    renderCalendar();
    renderPrices();
    wizSync(); // Inicializar wizard al cargar
  }, 1500);
});

/* ══ VISTAS ══ */
function gv(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  // bottom nav
  document.querySelectorAll('.bn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll(`[data-view="${name}"]`).forEach(el => el.classList.add('active'));
  $('view-' + name).classList.add('active');
  if (name === 'history') renderHistory();
  if (name === 'home')    renderHome();
  if (name === 'book')    { wizSync(); renderSvc(); }
  // scroll arriba
  const ma = document.getElementById('mainArea');
  if (ma) ma.scrollTo({top:0, behavior:'smooth'});
}

/* ══ HOME ══ */
function renderHome() {
  const h = new Date().getHours();
  $('greetLabel').textContent = (h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches') + ' ✨';
  const list = loadH();
  $('st1').textContent = list.length;
  $('st2').textContent = [...new Set(list.map(c=>c.svcId))].length;
  $('st3').textContent = list.length ? fmt(list.reduce((a,c)=>a+(c.p||0),0)) : '$0';
  // Próxima cita
  const hoy = new Date(); hoy.setHours(0,0,0,0);
  const prox = list.filter(c => c.fechaISO && new Date(c.fechaISO) >= hoy)
                   .sort((a,b) => new Date(a.fechaISO)-new Date(b.fechaISO))[0];
  if (prox) {
    $('nextEmpty').style.display = 'none';
    $('nextInfo').style.display  = 'flex';
    $('nextInfo').innerHTML = `
      <div class="ni-ico"><i class="fas ${prox.ico||'fa-tooth'}"></i></div>
      <div style="flex:1;min-width:0">
        <div class="ni-svc">${prox.svcNom}</div>
        <div class="ni-date"><i class="fas fa-calendar" style="color:var(--g);margin-right:4px;font-size:.7rem"></i>${fmtD(new Date(prox.fechaISO))} · ${prox.hora}</div>
      </div>
      <div class="ni-price">${fmt(prox.p)}</div>`;
  } else {
    $('nextEmpty').style.display = 'flex';
    $('nextInfo').style.display  = 'none';
  }
  // Recientes
  const rl = $('recentList');
  if (!list.length) {
    rl.innerHTML = `<div class="empty-mini"><i class="fas fa-calendar-xmark"></i> Aún no tienes citas</div>`;
    return;
  }
  rl.innerHTML = list.slice(0,3).map(c=>`
    <div class="rem-item">
      <div class="rem-ico"><i class="fas ${c.ico||'fa-tooth'}"></i></div>
      <div style="flex:1;min-width:0">
        <div class="rem-name">${c.svcNom}</div>
        <div class="rem-date">${c.fechaISO?fmtDs(new Date(c.fechaISO)):'Pendiente'}${c.hora?' · '+c.hora:''}</div>
      </div>
      <div class="rem-price">${fmt(c.p)}</div>
    </div>`).join('');
}

/* ══ WIZARD NAVEGACIÓN ══ */
function wizSync() {
  // actualizar barra
  const pct = ((ws.step-1)/4)*100;
  $('wizProg').style.width = pct + '%';
  $('wizLabel').textContent = ws.step + ' / 4';
  $('wizBack').style.visibility = ws.step > 1 ? 'visible' : 'hidden';
  // mostrar step correcto
  ['ws1','ws2','ws3','ws4','wsOk'].forEach(id => {
    const el = $(id);
    if (el) el.classList.remove('on');
  });
  const target = $('ws' + ws.step);
  if (target) target.classList.add('on');
}

function wizGo(n) {
  ws.step = n;
  wizSync();
  $('view-book').scrollTo({top:0,behavior:'smooth'});
}

function wizBack() {
  if (ws.step > 1) wizGo(ws.step - 1);
  else gv('home');
}

/* ══ STEP 1: SERVICIOS ══ */
function renderSvc() {
  const q  = ($('svcQ') || {value:''}).value.toLowerCase().trim();
  const el = $('svcList');
  if (!el) return;
  el.innerHTML = '';

  SVC.forEach(cat => {
    const items = cat.items.filter(s => !q || s.n.toLowerCase().includes(q));
    if (!items.length) return;
    const catEl = document.createElement('div');
    catEl.className = 'svc-cat';
    catEl.textContent = cat.cat;
    el.appendChild(catEl);

    items.forEach(s => {
      const d = document.createElement('div');
      d.className = 'svc-row' + (ws.svc?.id === s.id ? ' on' : '');
      d.dataset.svcId = s.id;
      d.innerHTML = `
        <div class="svc-ico2"><i class="fas ${s.i}"></i></div>
        <div style="flex:1;min-width:0">
          <div class="svc-nm">${s.n}</div>
          <div class="svc-pr">${fmt(s.p)}${s.note ? ` <span class="svc-nt">· ${s.note}</span>` : ''}</div>
        </div>
        <div class="svc-chk"><i class="fas fa-check"></i></div>`;

      d.addEventListener('click', () => {
        ws.svc = s;
        // Actualizar clases sin re-renderizar todo
        document.querySelectorAll('.svc-row').forEach(r => r.classList.remove('on'));
        d.classList.add('on');
        // Habilitar botón Continuar
        const btn = $('cta1');
        if (btn) {
          btn.disabled = false;
          btn.style.opacity = '1';
        }
      });
      el.appendChild(d);
    });
  });

  // Restaurar estado del botón
  const btn = $('cta1');
  if (btn) btn.disabled = !ws.svc;
}

/* ══ STEP 2: CALENDARIO ══ */
function renderCalendar() {
  const {cy:y, cm:m} = ws;
  const lbl = $('calLabel');
  if (lbl) lbl.textContent = `${MESES[m]} ${y}`;
  const grid = $('calGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const first = new Date(y,m,1).getDay();
  const days  = new Date(y,m+1,0).getDate();
  const hoy   = new Date(); hoy.setHours(0,0,0,0);
  for (let i=0;i<first;i++) { const e=document.createElement('div'); e.className='cd mt'; grid.appendChild(e); }
  for (let d=1;d<=days;d++) {
    const date=new Date(y,m,d); date.setHours(0,0,0,0);
    const dow=date.getDay();
    const el=document.createElement('div');
    el.textContent=d; el.className='cd';
    if (date<hoy||dow===0) { el.classList.add('off'); }
    else { el.classList.add('avail'); }
    if (date.getTime()===hoy.getTime()) el.classList.add('today');
    if (ws.fecha&&ws.fecha.getTime()===date.getTime()) el.classList.add('sel');
    if (!el.classList.contains('off')) el.onclick = () => pickDate(date);
    grid.appendChild(el);
  }
}

function calNav(d) {
  ws.cm += d;
  if (ws.cm<0){ws.cm=11;ws.cy--;}
  if (ws.cm>11){ws.cm=0;ws.cy++;}
  const hoy=new Date();
  if (ws.cy<hoy.getFullYear()||(ws.cy===hoy.getFullYear()&&ws.cm<hoy.getMonth())){
    ws.cy=hoy.getFullYear();ws.cm=hoy.getMonth();
  }
  renderCalendar();
}

function pickDate(date) {
  ws.fecha=date; ws.hora=null;
  $('cta2').disabled=true;
  renderCalendar();
  const dow=date.getDay();
  const slots=dow===6?HRS_SAB:HRS;
  const dl=$('dateLabel'); if(dl) dl.textContent=fmtD(date);
  const tg=$('timeGrid'); if(!tg) return;
  tg.innerHTML='';
  slots.forEach(h => {
    const b=document.createElement('button');
    b.className='ts'; b.textContent=h;
    b.onclick=()=>pickTime(h);
    tg.appendChild(b);
  });
  const tw=$('timeWrap'); if(tw){tw.style.display='block'; tw.scrollIntoView({behavior:'smooth',block:'nearest'});}
}

function pickTime(h) {
  ws.hora=h;
  document.querySelectorAll('.ts').forEach(b=>b.classList.toggle('on',b.textContent===h));
  $('cta2').disabled=false;
}

/* ══ STEP 3: DATOS ══ */
function wizStep3() {
  const name=$('fn').value.trim(), tel=$('fp').value.trim();
  if (!name){$('fn').classList.add('err');$('fn').focus();setTimeout(()=>$('fn').classList.remove('err'),1500);return;}
  if (!tel) {$('fp').classList.add('err');$('fp').focus();setTimeout(()=>$('fp').classList.remove('err'),1500);return;}
  ws.nombre=name; ws.tel=tel;
  ws.email=$('fe').value.trim(); ws.nota=$('fnote').value.trim();
  buildSummary();
  wizGo(4);
}

/* ══ STEP 4: RESUMEN ══ */
function buildSummary() {
  const s=ws.svc;
  $('summaryCard').innerHTML=`
    <div class="sc-top">
      <div class="sc-ico"><i class="fas ${s.i}"></i></div>
      <div><div class="sc-svc">${s.n}</div><div class="sc-price">${fmt(s.p)}${s.note?' · '+s.note:''}</div></div>
    </div>
    <div class="sc-rows">
      <div class="sc-row"><i class="fas fa-calendar-check"></i><span class="sc-k">Fecha</span><span class="sc-v">${fmtD(ws.fecha)}</span></div>
      <div class="sc-row"><i class="fas fa-clock"></i><span class="sc-k">Hora</span><span class="sc-v">${ws.hora}</span></div>
      <div class="sc-row"><i class="fas fa-user"></i><span class="sc-k">Nombre</span><span class="sc-v">${ws.nombre}</span></div>
      <div class="sc-row"><i class="fab fa-whatsapp"></i><span class="sc-k">WhatsApp</span><span class="sc-v">${ws.tel}</span></div>
      ${ws.email?`<div class="sc-row"><i class="fas fa-envelope"></i><span class="sc-k">Correo</span><span class="sc-v">${ws.email}</span></div>`:''}
      ${ws.nota?`<div class="sc-row"><i class="fas fa-comment-medical"></i><span class="sc-k">Nota</span><span class="sc-v">${ws.nota}</span></div>`:''}
    </div>`;
}

/* ══ CONFIRMAR ══ */
async function submitCita() {
  const s = ws.svc;
  const citaData = {
    nombre:       ws.nombre,
    telefono:     ws.tel,
    email:        ws.email || null,
    servicio_id:  s.id,
    servicio_nom: s.n,
    precio:       s.p,
    fecha:        ws.fecha.toISOString().split('T')[0],
    hora:         ws.hora,
    nota:         ws.nota || null,
    estado:       'pendiente',
    canal:        'pwa'
  };

  // Guardar en Supabase
  const result = await supaInsert(citaData);
  const citaId = result?.[0]?.id;

  // Guardar en localStorage como backup
  addH({
    svcId: s.id, svcNom: s.n, p: s.p, ico: s.i,
    fechaISO: ws.fecha.toISOString(), hora: ws.hora,
    nombre: ws.nombre, supaId: citaId
  });

  const msg = `╔══════════════════════════╗\n  🦷 *ODONTO ORAL – NUEVA CITA*\n╚══════════════════════════╝\n\nHola Dra. Yuleisi, agendo desde la app 🌸\n\n🦷 *Servicio:* ${s.n}\n💰 *Valor:* ${fmt(s.p)}${s.note?' _('+s.note+')_':''}\n\n📅 *Fecha:* ${fmtD(ws.fecha)} de ${ws.fecha.getFullYear()}\n🕐 *Hora:* ${ws.hora}\n\n👤 *Nombre:* ${ws.nombre}\n📱 *WhatsApp:* ${ws.tel}${ws.email?'\n📧 *Correo:* '+ws.email:''}${ws.nota?'\n\n💬 *Nota:* '+ws.nota:''}${citaId?'\n\n🔖 *ID Cita #'+citaId+'*':''}\n\n✅ Quedo pendiente de confirmación. ¡Gracias! 🙏`;

  $('okDetail').innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
      <i class="fas ${s.i}" style="color:var(--g)"></i>
      <strong>${s.n}</strong>
      ${citaId ? `<span style="margin-left:auto;font-size:.7rem;color:var(--mt)">#${citaId}</span>` : ''}
    </div>
    <div style="color:var(--mt);font-size:.75rem">📅 ${fmtD(ws.fecha)} · ${ws.hora}</div>
    ${result ? '<div style="color:#4caf80;font-size:.72rem;margin-top:4px"><i class="fas fa-check-circle"></i> Guardada en el sistema</div>' : '<div style="color:#e57070;font-size:.72rem;margin-top:4px"><i class="fas fa-wifi"></i> Guardada localmente (sin conexión)</div>'}
  `;

  document.querySelectorAll('.wstep').forEach(e => e.classList.remove('on'));
  $('wsOk').classList.add('on');
  $('wizBack').style.visibility = 'hidden';
  $('wizProg').style.width = '100%';
  $('wizLabel').textContent = '✓';
  ws.step = 5;

  setTimeout(() => window.open(`https://wa.me/573008650467?text=${encodeURIComponent(msg)}`, '_blank'), 700);
}

function resetWiz() {
  ws={step:1,svc:null,fecha:null,hora:null,nombre:'',tel:'',email:'',nota:'',cy:new Date().getFullYear(),cm:new Date().getMonth()};
  ['fn','fp','fe'].forEach(id=>{const e=$(id);if(e)e.value='';});
  const fn=$('fnote'); if(fn)fn.value='';
  const tw=$('timeWrap'); if(tw)tw.style.display='none';
  const c1=$('cta1'); if(c1)c1.disabled=true;
  const c2=$('cta2'); if(c2)c2.disabled=true;
  renderSvc(); renderCalendar(); wizSync();
}

/* ══ HISTORIAL ══ */
async function renderHistory() {
  const el = $('histList');
  el.innerHTML = `<div style="text-align:center;padding:24px;color:var(--mt);font-size:.82rem"><i class="fas fa-circle-notch fa-spin" style="color:var(--g)"></i> Cargando...</div>`;

  // Intentar cargar desde Supabase
  let list = await supaSelect();

  // Si falla, usar localStorage
  if (!list || !list.length) list = loadH().map(c => ({
    id: c.id, servicio_nom: c.svcNom, precio: c.p,
    fecha: c.fechaISO ? c.fechaISO.split('T')[0] : null,
    hora: c.hora, nombre: c.nombre, estado: 'pendiente',
    servicio_id: c.svcId
  }));

  const total = list.length;
  const spent = list.reduce((a,c) => a + (c.precio||0), 0);
  const svcs  = [...new Set(list.map(c => c.servicio_id))].length;

  $('hstats').innerHTML = `
    <div class="hs"><strong>${total}</strong><span>Total citas</span></div>
    <div class="hs"><strong>${svcs}</strong><span>Servicios</span></div>
    <div class="hs"><strong style="font-size:.82rem">${fmt(spent)}</strong><span>Invertido</span></div>`;

  if (!list.length) {
    el.innerHTML = `<div class="empty-state"><i class="fas fa-calendar-xmark"></i><h3>Sin historial</h3><p>Cuando agendes aparecerá aquí.</p></div>`;
    return;
  }

  const estadoColor = { pendiente:'#f0a500', confirmada:'#4caf80', completada:'#4caf80', cancelada:'#e57070' };
  const estadoLabel = { pendiente:'Pendiente', confirmada:'Confirmada ✓', completada:'Completada ✓', cancelada:'Cancelada' };
  const svcItem = id => SVC.flatMap(c=>c.items).find(s=>s.id===id);

  el.innerHTML = list.map(c => {
    const svc = svcItem(c.servicio_id);
    const ico = svc?.i || 'fa-tooth';
    const fechaStr = c.fecha ? fmtDs(new Date(c.fecha + 'T12:00:00')) : 'Pendiente';
    const est = c.estado || 'pendiente';
    return `
      <div class="hi">
        <div class="hi-ico"><i class="fas ${ico}"></i></div>
        <div style="flex:1;min-width:0">
          <div class="hi-svc">${c.servicio_nom}</div>
          <div class="hi-date">${fechaStr}${c.hora?' · '+c.hora:''}${c.nombre?' · '+c.nombre:''}</div>
          <div style="margin-top:3px">
            <span style="font-size:.68rem;font-weight:700;color:${estadoColor[est]};background:${estadoColor[est]}18;padding:2px 8px;border-radius:999px">${estadoLabel[est]||est}</span>
          </div>
        </div>
        <div class="hi-price">${fmt(c.precio)}</div>
      </div>`;
  }).join('');
}

/* ══ PRECIOS ══ */
function filterSvc() { renderSvc(); }
  const el=$('priceList'); if(!el)return;
  el.innerHTML='';
  const qr=q.toLowerCase().trim();
  SVC.forEach(cat=>{
    const items=cat.items.filter(s=>!qr||s.n.toLowerCase().includes(qr));
    if(!items.length)return;
    el.innerHTML+=`<div class="pc">${cat.cat}</div>`;
    items.forEach(s=>{
      const d=document.createElement('div');
      d.className='pi';
      d.innerHTML=`<div class="pi-l"><div class="pi-ic"><i class="fas ${s.i}"></i></div><div><div class="pi-nm">${s.n}</div>${s.note?`<div class="pi-nt">${s.note}</div>`:''}</div></div><div class="pi-p">${fmt(s.p)}</div>`;
      d.onclick=()=>{ws.svc=s; gv('book'); renderSvc(); $('cta1').disabled=false;};
      el.appendChild(d);
    });
  });
}

/* ══ PWA ══ */
let dp=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;});
function installApp(){if(!dp)return;dp.prompt();dp.userChoice.then(()=>{dp=null;});}
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
