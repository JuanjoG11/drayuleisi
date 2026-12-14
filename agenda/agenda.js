'use strict';

/* ============================================================
   SERVICIOS CON PRECIOS
   ============================================================ */
const SERVICIOS = [
  {
    categoria: '🧼 Higiene & Prevención',
    items: [
      { id:'profilaxis',      nombre:'Profilaxis dental',               precio: 100000, icon:'fa-teeth-open' },
      { id:'higiene-prof',   nombre:'Higiene dental profunda con ultrasonido', precio: 150000, icon:'fa-teeth' },
    ]
  },
  {
    categoria: '✨ Estética dental',
    items: [
      { id:'blanqueamiento',  nombre:'Blanqueamiento dental',            precio: 450000,  icon:'fa-wand-magic-sparkles' },
      { id:'microdisenio',    nombre:'Microdiseño de Sonrisa',           precio: 900000,  icon:'fa-star' },
      { id:'carillas-resina', nombre:'Carillas en Resina',               precio: 1500000, icon:'fa-gem' },
      { id:'carillas-emax',   nombre:'Carillas Emax',                    precio: 750000,  icon:'fa-gem',  nota:'Precio por unidad' },
      { id:'carillas-ceromer',nombre:'Carillas Ceromeros',               precio: 450000,  icon:'fa-gem' },
    ]
  },
  {
    categoria: '🦷 Restauraciones',
    items: [
      { id:'resina-1',  nombre:'Restauración en resina – 1 superficie',     precio:  70000, icon:'fa-tooth' },
      { id:'resina-2',  nombre:'Restauración en resina – 2 superficies',    precio: 100000, icon:'fa-tooth' },
      { id:'resina-3',  nombre:'Restauración en resina – +2 superficies',   precio: 150000, icon:'fa-tooth' },
    ]
  },
  {
    categoria: '👑 Coronas & Núcleos',
    items: [
      { id:'corona-mp',   nombre:'Corona metal porcelana',   precio:  800000, icon:'fa-crown' },
      { id:'corona-zirc', nombre:'Corona zirconio',          precio: 1300000, icon:'fa-crown' },
      { id:'nucleo-met',  nombre:'Núcleo metálico',          precio:  180000, icon:'fa-circle-dot' },
      { id:'nucleo-fvid', nombre:'Núcleo fibra de vidrio',   precio:  300000, icon:'fa-circle-dot' },
    ]
  },
  {
    categoria: '🦷 Prótesis',
    items: [
      { id:'prot-rem-1',  nombre:'Prótesis removible (1–5 piezas)',   precio:  400000, icon:'fa-shield-heart' },
      { id:'prot-rem-2',  nombre:'Prótesis removible (5+ piezas)',    precio:  850000, icon:'fa-shield-heart' },
      { id:'prot-total',  nombre:'Prótesis totales',                  precio:  850000, icon:'fa-shield-heart' },
      { id:'provisional', nombre:'Provisionales',                     precio:  100000, icon:'fa-clock' },
      { id:'retenedores', nombre:'Retenedores',                       precio:  100000, icon:'fa-align-center' },
    ]
  },
  {
    categoria: '😬 Bruxismo',
    items: [
      { id:'ferula',      nombre:'Férula mío-relajante para bruxismo', precio: 450000, icon:'fa-moon' },
    ]
  }
];

/* ============================================================
   HORARIOS DISPONIBLES (Lun–Vie 8–18, Sáb 8–14)
   ============================================================ */
const HORARIOS_SEMANA = ['8:00 AM','9:00 AM','10:00 AM','11:00 AM',
                          '2:00 PM','3:00 PM','4:00 PM','5:00 PM'];
const HORARIOS_SABADO = ['8:00 AM','9:00 AM','10:00 AM','11:00 AM'];

/* ============================================================
   ESTADO
   ============================================================ */
let state = {
  servicio:  null,   // { id, nombre, precio, icon, nota? }
  fecha:     null,   // Date
  hora:      null,   // string
  nombre:    '',
  telefono:  '',
  email:     '',
  nota:      '',
  stepActual: 1,
  calYear:   new Date().getFullYear(),
  calMonth:  new Date().getMonth(),
};

/* ============================================================
   UTILIDADES
   ============================================================ */
const fmt = n => new Intl.NumberFormat('es-CO', { style:'currency', currency:'COP', maximumFractionDigits:0 }).format(n);

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
               'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS  = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

function fmtFecha(d) {
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

/* ============================================================
   RENDER SERVICIOS
   ============================================================ */
function renderServicios(filtro = '') {
  const container = document.getElementById('servicesList');
  container.innerHTML = '';
  const q = filtro.toLowerCase().trim();

  SERVICIOS.forEach(cat => {
    const items = cat.items.filter(s => !q || s.nombre.toLowerCase().includes(q));
    if (!items.length) return;

    const label = document.createElement('div');
    label.className = 'category-label';
    label.textContent = cat.categoria;
    container.appendChild(label);

    items.forEach(serv => {
      const el = document.createElement('div');
      el.className = 'service-item' + (state.servicio?.id === serv.id ? ' selected' : '');
      el.innerHTML = `
        <div class="service-item-icon"><i class="fas ${serv.icon}"></i></div>
        <div class="service-item-info">
          <div class="service-item-name">${serv.nombre}</div>
          <div class="service-item-price">${fmt(serv.precio)}${serv.nota ? ' <span style="font-weight:400;color:#999">· '+serv.nota+'</span>' : ''}</div>
        </div>
        <div class="service-item-check"><i class="fas fa-check"></i></div>
      `;
      el.addEventListener('click', () => selectServicio(serv));
      container.appendChild(el);
    });
  });
}

function selectServicio(serv) {
  state.servicio = serv;
  renderServicios(document.getElementById('serviceSearch').value);
  document.getElementById('btnStep1').disabled = false;
  // Scroll al item
  document.querySelector('.service-item.selected')?.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

document.getElementById('serviceSearch').addEventListener('input', e => {
  renderServicios(e.target.value);
});

/* ============================================================
   CALENDARIO
   ============================================================ */
function renderCalendar() {
  const { calYear: y, calMonth: m } = state;
  document.getElementById('calMonthYear').textContent = `${MESES[m]} ${y}`;

  const firstDay  = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today     = new Date(); today.setHours(0,0,0,0);

  const grid = document.getElementById('calDays');
  grid.innerHTML = '';

  // Celdas vacías
  for (let i = 0; i < firstDay; i++) {
    const e = document.createElement('div');
    e.className = 'cal-day empty';
    grid.appendChild(e);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d);
    date.setHours(0,0,0,0);
    const dow  = date.getDay(); // 0=dom, 6=sáb

    const el = document.createElement('div');
    el.textContent = d;
    el.className = 'cal-day';

    const isPast   = date < today;
    const isDom    = dow === 0;                // sin domingos
    const isFuture = !isPast && !isDom;

    if (isPast || isDom)   el.classList.add('disabled');
    if (date.getTime() === today.getTime()) el.classList.add('today');
    if (isFuture)          el.classList.add('has-slots');

    // Día seleccionado
    if (state.fecha && state.fecha.getTime() === date.getTime()) {
      el.classList.add('selected');
    }

    if (isFuture) {
      el.addEventListener('click', () => selectFecha(date));
    }

    grid.appendChild(el);
  }
}

function selectFecha(date) {
  state.fecha = date;
  state.hora  = null;
  renderCalendar();
  renderTimeSlots(date);
  document.getElementById('timeSlotsWrap').style.display = 'block';
  document.getElementById('selectedDateLabel').textContent = fmtFecha(date);
  document.getElementById('btnStep2').disabled = true;
  document.getElementById('timeSlotsWrap').scrollIntoView({ behavior:'smooth', block:'nearest' });
}

function renderTimeSlots(date) {
  const dow = date.getDay();
  const slots = dow === 6 ? HORARIOS_SABADO : HORARIOS_SEMANA;
  const container = document.getElementById('timeSlots');
  container.innerHTML = '';
  slots.forEach(hora => {
    const el = document.createElement('button');
    el.className = 'time-slot' + (state.hora === hora ? ' selected' : '');
    el.textContent = hora;
    el.addEventListener('click', () => selectHora(hora));
    container.appendChild(el);
  });
}

function selectHora(hora) {
  state.hora = hora;
  document.querySelectorAll('.time-slot').forEach(el => {
    el.classList.toggle('selected', el.textContent === hora);
  });
  document.getElementById('btnStep2').disabled = false;
}

// Navegación del calendario
document.getElementById('calPrev').addEventListener('click', () => {
  const now = new Date();
  if (state.calYear === now.getFullYear() && state.calMonth === now.getMonth()) return;
  state.calMonth--;
  if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
  renderCalendar();
});
document.getElementById('calNext').addEventListener('click', () => {
  state.calMonth++;
  if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
  renderCalendar();
});

/* ============================================================
   WIZARD NAVIGATION
   ============================================================ */
function goToStep(n) {
  // Validar paso actual
  if (n === 2 && !state.servicio) return;
  if (n === 3 && (!state.fecha || !state.hora)) return;
  if (n === 4) {
    // Leer datos
    const nombre   = document.getElementById('p_nombre').value.trim();
    const telefono = document.getElementById('p_telefono').value.trim();
    if (!nombre || !telefono) {
      shakeField(!nombre ? 'p_nombre' : 'p_telefono');
      return;
    }
    state.nombre   = nombre;
    state.telefono = telefono;
    state.email    = document.getElementById('p_email').value.trim();
    state.nota     = document.getElementById('p_nota').value.trim();
    renderSummary();
  }

  // Marcar steps completados
  document.querySelectorAll('.step-dot').forEach(dot => {
    const s = parseInt(dot.dataset.step);
    dot.classList.remove('active','done');
    if (s < n) dot.classList.add('done');
    if (s === n) dot.classList.add('active');
  });

  // Marcar líneas completadas
  document.querySelectorAll('.step-line').forEach((line, i) => {
    line.classList.toggle('done', i + 1 < n);
  });

  // Mostrar step
  document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active'));
  document.getElementById('step' + n).classList.add('active');
  document.querySelector('.app-main').scrollTo({ top: 0, behavior: 'smooth' });

  state.stepActual = n;
}

function shakeField(id) {
  const el = document.getElementById(id);
  el.style.borderColor = '#e74c3c';
  el.style.animation = 'shake .4s ease';
  el.focus();
  setTimeout(() => { el.style.animation = ''; el.style.borderColor = ''; }, 600);
}

/* ============================================================
   RESUMEN
   ============================================================ */
function renderSummary() {
  const s = state;
  document.getElementById('summaryCard').innerHTML = `
    <div class="summary-top">
      <div class="summary-top-icon"><i class="fas ${s.servicio.icon}"></i></div>
      <div>
        <div class="summary-service-name">${s.servicio.nombre}</div>
        <div class="summary-service-price">${fmt(s.servicio.precio)}${s.servicio.nota ? ' · '+s.servicio.nota : ''}</div>
      </div>
    </div>
    <div class="summary-rows">
      <div class="summary-row">
        <i class="fas fa-calendar-check"></i>
        <span class="summary-row-label">Fecha</span>
        <span class="summary-row-value">${fmtFecha(s.fecha)}</span>
      </div>
      <div class="summary-row">
        <i class="fas fa-clock"></i>
        <span class="summary-row-label">Hora</span>
        <span class="summary-row-value">${s.hora}</span>
      </div>
      <div class="summary-row">
        <i class="fas fa-user"></i>
        <span class="summary-row-label">Paciente</span>
        <span class="summary-row-value">${s.nombre}</span>
      </div>
      <div class="summary-row">
        <i class="fab fa-whatsapp"></i>
        <span class="summary-row-label">WhatsApp</span>
        <span class="summary-row-value">${s.telefono}</span>
      </div>
      ${s.email ? `
      <div class="summary-row">
        <i class="fas fa-envelope"></i>
        <span class="summary-row-label">Email</span>
        <span class="summary-row-value">${s.email}</span>
      </div>` : ''}
      ${s.nota ? `
      <div class="summary-row">
        <i class="fas fa-comment-medical"></i>
        <span class="summary-row-label">Nota</span>
        <span class="summary-row-value">${s.nota}</span>
      </div>` : ''}
    </div>
  `;
}

/* ============================================================
   CONFIRMAR → WHATSAPP
   ============================================================ */
function confirmarCita() {
  const s = state;
  const emoji_serv = {
    'profilaxis':'🦷','higiene-prof':'🧼','blanqueamiento':'✨',
    'microdisenio':'💎','carillas-resina':'💅','carillas-emax':'👑',
    'carillas-ceromer':'✨','resina-1':'🦷','resina-2':'🦷','resina-3':'🦷',
    'corona-mp':'👑','corona-zirc':'💍','nucleo-met':'🔩','nucleo-fvid':'⚗️',
    'prot-rem-1':'😁','prot-rem-2':'😁','prot-total':'😁',
    'provisional':'⏳','retenedores':'🛡️','ferula':'😴'
  };
  const emo = emoji_serv[s.servicio.id] || '🦷';

  const msg =
`╔══════════════════════════════╗
  🦷 *ODONTO ORAL – NUEVA CITA*
╚══════════════════════════════╝

Hola Dra. Yuleisi, te escribo desde la web para agendar una cita 😊

${emo} *Servicio:* ${s.servicio.nombre}
💰 *Valor:* ${fmt(s.servicio.precio)}${s.servicio.nota ? ' _('+s.servicio.nota+')_' : ''}

📅 *Fecha preferida:* ${fmtFecha(s.fecha)}
🕐 *Hora preferida:* ${s.hora}

👤 *Nombre:* ${s.nombre}
📱 *Teléfono:* ${s.telefono}${s.email ? '\n📧 *Email:* '+s.email : ''}${s.nota ? '\n\n💬 *Nota:* '+s.nota : ''}

✅ Quedo pendiente de tu confirmación. ¡Muchas gracias! 🙏✨`;

  const url = `https://wa.me/573008650467?text=${encodeURIComponent(msg)}`;

  // Mostrar pantalla de éxito primero
  document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active'));
  document.getElementById('stepSuccess').classList.add('active');

  document.getElementById('successDetails').innerHTML = `
    <div class="summary-row" style="border:none;padding:8px 0">
      <i class="fas fa-calendar-check" style="color:var(--gold)"></i>
      <span class="summary-row-label">Fecha</span>
      <span class="summary-row-value">${fmtFecha(s.fecha)} · ${s.hora}</span>
    </div>
    <div class="summary-row" style="border:none;padding:8px 0">
      <i class="fas fa-tooth" style="color:var(--gold)"></i>
      <span class="summary-row-label">Servicio</span>
      <span class="summary-row-value">${s.servicio.nombre}</span>
    </div>
  `;

  // Marcar todos los steps como done
  document.querySelectorAll('.step-dot').forEach(d => { d.classList.remove('active'); d.classList.add('done'); });
  document.querySelectorAll('.step-line').forEach(l => l.classList.add('done'));

  // Abrir WhatsApp automáticamente
  setTimeout(() => window.open(url, '_blank'), 800);
}

/* ============================================================
   RESET
   ============================================================ */
function resetWizard() {
  state = {
    servicio: null, fecha: null, hora: null,
    nombre: '', telefono: '', email: '', nota: '',
    stepActual: 1,
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
  };
  ['p_nombre','p_telefono','p_email'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('p_nota').value = '';
  document.getElementById('btnStep1').disabled = true;
  document.getElementById('timeSlotsWrap').style.display = 'none';
  document.querySelectorAll('.step-dot').forEach((d,i) => {
    d.classList.remove('active','done');
    if (i === 0) d.classList.add('active');
  });
  document.querySelectorAll('.step-line').forEach(l => l.classList.remove('done'));
  document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active'));
  document.getElementById('step1').classList.add('active');
  renderServicios();
  document.querySelector('.app-main').scrollTo({ top:0 });
}

/* ============================================================
   PWA – INSTALL PROMPT
   ============================================================ */
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('installBtn').style.display = 'flex';
  // Mostrar toast después de 3 segundos si no han instalado
  setTimeout(() => {
    if (deferredPrompt) {
      document.getElementById('installToast').classList.add('show');
    }
  }, 3000);
});

function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(choice => {
    deferredPrompt = null;
    document.getElementById('installBtn').style.display = 'none';
    dismissInstall();
  });
}

function dismissInstall() {
  document.getElementById('installToast').classList.remove('show');
}

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  document.getElementById('installBtn').style.display = 'none';
  dismissInstall();
});

/* ============================================================
   SERVICE WORKER REGISTRATION
   ============================================================ */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('SW registrado:', reg.scope))
      .catch(err => console.log('SW error:', err));
  });
}

/* ============================================================
   SHAKE ANIMATION
   ============================================================ */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100%{ transform:translateX(0); }
    20%    { transform:translateX(-8px); }
    40%    { transform:translateX(8px); }
    60%    { transform:translateX(-6px); }
    80%    { transform:translateX(6px); }
  }
`;
document.head.appendChild(shakeStyle);

/* ============================================================
   INIT
   ============================================================ */
renderServicios();
renderCalendar();
