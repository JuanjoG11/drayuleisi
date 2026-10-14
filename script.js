/* ============================================================
   ODONTO ORAL – Dra. Yuleisi Zambrano
   JavaScript v1.0
   ============================================================ */

'use strict';

/* ============================================================
   LOADER
   ============================================================ */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('hidden');
    // Once hidden, remove from DOM so it doesn't block clicks
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  }, 1800);
});

/* ============================================================
   NAVBAR – scroll effect + active link
   ============================================================ */
const navbar   = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function onScroll() {
  // Scrolled class
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active link highlight
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
  });

  // Back to top visibility
  backToTopBtn.classList.toggle('visible', window.scrollY > 400);
}

window.addEventListener('scroll', onScroll, { passive: true });

/* ============================================================
   MOBILE MENU
   ============================================================ */
const navToggle  = document.getElementById('navToggle');
const navLinksEl = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

function openMenu() {
  navLinksEl.classList.add('open');
  navToggle.classList.add('open');
  navToggle.setAttribute('aria-expanded', 'true');
  navOverlay.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  navLinksEl.classList.remove('open');
  navToggle.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  navOverlay.classList.remove('visible');
  document.body.style.overflow = '';
}

navToggle.addEventListener('click', () => {
  navLinksEl.classList.contains('open') ? closeMenu() : openMenu();
});

// Cerrar al hacer clic en el overlay
navOverlay.addEventListener('click', closeMenu);

// Cerrar al hacer clic en un link
navLinksEl.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', closeMenu);
});

// Cerrar con tecla Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});

/* ============================================================
   SMOOTH SCROLL for anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = navbar.offsetHeight + 8;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   BACK TO TOP
   ============================================================ */
const backToTopBtn = document.getElementById('backToTop');
backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================================
   AOS – simple Animate On Scroll
   ============================================================ */
function initAOS() {
  const elements = document.querySelectorAll('[data-aos]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add('aos-animate');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}
initAOS();

/* ============================================================
   COUNTER ANIMATION
   ============================================================ */
function animateCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const duration = 2000;
        const step   = Math.ceil(target / (duration / 16));
        let current  = 0;

        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            el.textContent = target;
            clearInterval(timer);
          } else {
            el.textContent = current;
          }
        }, 16);

        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => observer.observe(c));
}
animateCounters();

/* ============================================================
   GALLERY FILTER
   ============================================================ */
function initGallery() {
  const tabs  = document.querySelectorAll('.gallery-tab');
  const items = document.querySelectorAll('.gallery-item');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.dataset.filter;

      items.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        if (match) {
          item.classList.remove('hidden');
          // Re-trigger animation
          item.classList.remove('aos-animate');
          setTimeout(() => item.classList.add('aos-animate'), 50);
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
}
initGallery();

/* ============================================================
   TESTIMONIALS SLIDER
   ============================================================ */
function initSlider() {
  const slider    = document.getElementById('testimonialsSlider');
  const prevBtn   = document.getElementById('testimonialPrev');
  const nextBtn   = document.getElementById('testimonialNext');
  const dotsWrap  = document.getElementById('sliderDots');
  if (!slider) return;

  const cards     = slider.querySelectorAll('.testimonial-card');
  let current     = 0;
  let autoTimer;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Ir al testimonio ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    slider.style.transform = `translateX(-${current * 100}%)`;
    slider.style.transition = 'transform .5s cubic-bezier(.4,0,.2,1)';
    dotsWrap.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  nextBtn.addEventListener('click', () => { next(); resetAuto(); });
  prevBtn.addEventListener('click', () => { prev(); resetAuto(); });

  // Keyboard navigation
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { next(); resetAuto(); }
    if (e.key === 'ArrowLeft')  { prev(); resetAuto(); }
  });

  // Auto-play
  function startAuto() { autoTimer = setInterval(next, 5000); }
  function resetAuto()  { clearInterval(autoTimer); startAuto(); }

  // Touch/swipe support
  let touchStartX = 0;
  slider.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend',   e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) { next(); resetAuto(); }
      else          { prev(); resetAuto(); }
    }
  });

  startAuto();
  // Make slider row non-wrapping (CSS already handles min-width:100%, this ensures transform works)
  slider.style.display      = 'flex';
  slider.style.flexWrap     = 'nowrap';
  slider.style.overflow     = 'visible';
  slider.parentElement.style.overflow = 'hidden';
}
initSlider();

/* ============================================================
   APPOINTMENT FORM
   ============================================================ */
function initForm() {
  const form    = document.getElementById('appointmentForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  // Set date min to today
  const dateInput = document.getElementById('fecha');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();

    // Basic validation
    const nombre   = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const servicio = document.getElementById('servicio').value;

    if (!nombre || !telefono || !servicio) {
      showFormError('Por favor completa los campos obligatorios (*)');
      return;
    }
    if (telefono.replace(/\D/g, '').length < 7) {
      showFormError('Ingresa un número de teléfono válido');
      return;
    }

    // Simulate submit (replace with actual backend/email service)
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Enviando...';

    setTimeout(() => {
      // Build WhatsApp message with the form data
      const servicioPretty = document.getElementById('servicio').options[document.getElementById('servicio').selectedIndex].text;
      const fecha   = document.getElementById('fecha').value || 'Por definir';
      const hora    = document.getElementById('hora').value  || 'Por definir';
      const mensaje = document.getElementById('mensaje').value || '';
      const email   = document.getElementById('email').value || '';

      const waMsg = encodeURIComponent(
        `Hola Dra. Yuleisi! 😊✨\n\n` +
        `*Solicitud de cita desde la web:*\n` +
        `👤 Nombre: ${nombre}\n` +
        `📱 Teléfono: ${telefono}\n` +
        (email ? `📧 Email: ${email}\n` : '') +
        `🦷 Servicio: ${servicioPretty}\n` +
        `📅 Fecha preferida: ${fecha}\n` +
        `🕐 Hora preferida: ${hora}\n` +
        (mensaje ? `\n💬 Mensaje: ${mensaje}` : '') +
        `\n\n¡Quedo pendiente de tu confirmación! 🙏`
      );

      // Show success & open WhatsApp
      form.style.display = 'none';
      success.classList.add('visible');

      // Auto-open WhatsApp after 1.5 seconds
      setTimeout(() => {
        window.open(`https://wa.me/573008650467?text=${waMsg}`, '_blank');
      }, 1500);
    }, 1200);
  });

  function showFormError(msg) {
    // Remove previous error
    const prev = form.querySelector('.form-error');
    if (prev) prev.remove();

    const errEl = document.createElement('p');
    errEl.className = 'form-error';
    errEl.style.cssText = 'color:#D94F3D;font-size:.85rem;margin-top:-8px;margin-bottom:12px;display:flex;align-items:center;gap:6px;';
    errEl.innerHTML = `<i class="fas fa-circle-exclamation"></i> ${msg}`;
    form.querySelector('[type="submit"]').insertAdjacentElement('beforebegin', errEl);

    setTimeout(() => errEl.remove(), 4000);
  }
}
initForm();

/* ============================================================
   HERO IMAGE FALLBACK
   (In production replace src with the real photo)
   ============================================================ */
(function heroImageFallback() {
  const heroImg = document.getElementById('heroImg');
  if (!heroImg) return;
  heroImg.addEventListener('error', () => {
    // Fallback to a neutral dental/medical placeholder
    heroImg.src = 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=600&q=80';
  });
})();

/* ============================================================
   PARALLAX on Hero shapes (subtle)
   ============================================================ */
(function initParallax() {
  const shapes = document.querySelectorAll('.shape');
  if (!shapes.length) return;

  window.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    shapes.forEach((shape, i) => {
      const factor = (i + 1) * 8;
      shape.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  });
})();

/* ============================================================
   TYPING EFFECT on hero subtitle
   ============================================================ */
(function initTyping() {
  const el = document.querySelector('.hero-highlight');
  if (!el) return;

  // Frases que describen a la Dra. Yuleisi
  const phrases = [
    'Prostodoncista ✨',
    'Especialista en Rehabilitación Oral',
    'Transformando sonrisas 🦷',
    'Odonto Oral – Tu sonrisa, nuestra pasión',
    'Especialista UAM 💎'
  ];

  let phraseIndex = 0;
  let charIndex   = 0;
  let deleting    = false;
  let pausing     = false;

  function type() {
    const current = phrases[phraseIndex];

    if (pausing) return;

    if (!deleting) {
      el.textContent = current.slice(0, ++charIndex);
      if (charIndex === current.length) {
        pausing = true;
        setTimeout(() => { pausing = false; deleting = true; }, 3000);
      }
    } else {
      el.textContent = current.slice(0, --charIndex);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }

    setTimeout(type, deleting ? 40 : 80);
  }

  // Start after loader is gone
  setTimeout(type, 2200);
})();

/* ============================================================
   ACTIVE NAV on page load
   ============================================================ */
onScroll();

/* ============================================================
   BLOG CARDS – read more (placeholder)
   ============================================================ */
document.querySelectorAll('.blog-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    // Future: open blog post modal or navigate to post page
    const card  = link.closest('.blog-card');
    const title = card.querySelector('h3').textContent;
    showToast(`Artículo: "${title}" — próximamente disponible 📖`);
  });
});

/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
function showToast(message, duration = 3500) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;
  toast.style.cssText = `
    position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%);
    background: #1A1A2E; color: #fff;
    padding: 14px 24px; border-radius: 50px;
    font-size: .88rem; font-weight: 500;
    box-shadow: 0 8px 32px rgba(0,0,0,.3);
    display: flex; align-items: center; gap: 10px;
    z-index: 9000; white-space: nowrap;
    animation: toastIn .3s ease;
    border-left: 3px solid #C9A84C;
  `;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes toastIn  { from { opacity:0; transform: translateX(-50%) translateY(20px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
    @keyframes toastOut { from { opacity:1; } to { opacity:0; transform: translateX(-50%) translateY(10px); } }
  `;
  document.head.appendChild(style);
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut .3s ease forwards';
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

/* ============================================================
   GALLERY LIGHTBOX (simple)
   ============================================================ */
(function initLightbox() {
  const items = document.querySelectorAll('.gallery-item');
  if (!items.length) return;

  // Create overlay
  const overlay = document.createElement('div');
  overlay.id = 'lightbox';
  overlay.style.cssText = `
    display:none; position:fixed; inset:0; z-index:9999;
    background:rgba(0,0,0,.92); backdrop-filter:blur(8px);
    align-items:center; justify-content:center; cursor:zoom-out;
  `;
  overlay.innerHTML = `
    <img id="lightboxImg" style="max-width:90vw;max-height:85vh;border-radius:16px;box-shadow:0 20px 80px rgba(0,0,0,.6);object-fit:contain;" alt="Galería">
    <button id="lightboxClose" aria-label="Cerrar" style="position:absolute;top:20px;right:24px;color:#fff;font-size:2rem;background:none;border:none;cursor:pointer;line-height:1;">✕</button>
    <p id="lightboxCaption" style="position:absolute;bottom:24px;left:50%;transform:translateX(-50%);color:#fff;font-size:.9rem;background:rgba(0,0,0,.5);padding:8px 20px;border-radius:50px;"></p>
  `;
  document.body.appendChild(overlay);

  const lbImg     = document.getElementById('lightboxImg');
  const lbClose   = document.getElementById('lightboxClose');
  const lbCaption = document.getElementById('lightboxCaption');

  function openLightbox(src, caption) {
    lbImg.src = src;
    lbCaption.textContent = caption;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    overlay.style.display = 'none';
    document.body.style.overflow = '';
  }

  items.forEach(item => {
    item.addEventListener('click', () => {
      const img     = item.querySelector('img');
      const caption = item.querySelector('.gallery-overlay p')?.textContent || '';
      openLightbox(img.src, caption);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
})();

/* ============================================================
   FLOATING HEADER STYLE fix for light sections
   ============================================================ */
(function navColorAdapt() {
  const heroSection = document.getElementById('inicio');
  if (!heroSection || !navbar) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        navbar.style.setProperty('--nav-text', '#fff');
      } else {
        navbar.style.removeProperty('--nav-text');
      }
    },
    { threshold: 0.4 }
  );
  observer.observe(heroSection);
})();

/* ============================================================
   RIPPLE EFFECT on buttons
   ============================================================ */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect   = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size   = Math.max(rect.width, rect.height);

    ripple.style.cssText = `
      position:absolute; border-radius:50%;
      width:${size}px; height:${size}px;
      left:${e.clientX - rect.left - size/2}px;
      top:${e.clientY - rect.top  - size/2}px;
      background:rgba(255,255,255,.25);
      transform:scale(0); animation:ripple .5s ease;
      pointer-events:none;
    `;

    const style = document.createElement('style');
    style.textContent = `@keyframes ripple { to { transform:scale(2.5); opacity:0; } }`;
    document.head.appendChild(style);

    btn.style.position = 'relative';
    btn.style.overflow  = 'hidden';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });
});

/* ============================================================
   INSTAGRAM FOLLOW CTA – pulse the social links periodically
   ============================================================ */
(function instaPulse() {
  const instaLinks = document.querySelectorAll('[href*="instagram"]');
  instaLinks.forEach(link => {
    setInterval(() => {
      link.style.transition = 'transform .2s ease';
      link.style.transform  = 'scale(1.15)';
      setTimeout(() => { link.style.transform = 'scale(1)'; }, 200);
    }, 6000);
  });
})();

/* ============================================================
   YEAR in footer copyright (future-proof)
   ============================================================ */
(function setYear() {
  const yearEls = document.querySelectorAll('.copyright-year');
  const year = new Date().getFullYear();
  yearEls.forEach(el => { el.textContent = year; });
})();

console.log('%c🦷 Odonto Oral – Dra. Yuleisi Zambrano', 'color:#C9A84C;font-size:18px;font-weight:bold;');
console.log('%cSitio web desarrollado con ❤️', 'color:#666;font-size:12px;');
