// ============= Theme switch =============
const html = document.documentElement;
const toggle = document.getElementById('themeToggle');
const icon = document.getElementById('themeIcon');
const label = document.getElementById('themeLabel');

function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  if (icon) icon.className = theme === 'dark' ? 'ph-light ph-moon' : 'ph-light ph-sun';
  if (label) label.textContent = theme === 'dark' ? 'Dark' : 'Light';
  if (toggle) toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  try { localStorage.setItem('eshows-brandkit-theme', theme); } catch(e){}
  const ss = document.getElementById('status-success'); if (ss) ss.textContent = theme === 'dark' ? '#4cd49a' : '#1a7f55';
  const sw = document.getElementById('status-warn');    if (sw) sw.textContent = theme === 'dark' ? '#ffb858' : '#a05f0a';
  const sd = document.getElementById('status-danger');  if (sd) sd.textContent = theme === 'dark' ? '#ff7a5c' : '#a32a14';
}

if (toggle) {
  toggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

try {
  const saved = localStorage.getItem('eshows-brandkit-theme');
  if (saved) setTheme(saved);
} catch(e){}

// ============= Copy swatches =============
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1600);
}

document.querySelectorAll('.swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    const hex = sw.dataset.hex;
    if (!hex) return;
    try {
      navigator.clipboard.writeText(hex);
      showToast('Copiado: ' + hex);
    } catch(e) {
      const ta = document.createElement('textarea');
      ta.value = hex; document.body.appendChild(ta);
      ta.select(); document.execCommand('copy'); ta.remove();
      showToast('Copiado: ' + hex);
    }
  });
});

// ============= Topbar: cantos retos ao rolar =============
const topbar = document.querySelector('.topbar');
if (topbar) {
  const syncTopbar = () => {
    topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', syncTopbar, { passive: true });
  syncTopbar();
}

// ============= Fundo vivo + cards interativos (v0.22) =============
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Spotlight do cursor em qualquer .card (rAF-throttled, só o card sob o ponteiro)
  if (fine) {
    let ticking = false, lastE = null;
    document.addEventListener('pointermove', (e) => {
      lastE = e;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const t = lastE.target;
        const card = t && t.closest ? t.closest('.card') : null;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', (lastE.clientX - r.left) + 'px');
        card.style.setProperty('--spot-y', (lastE.clientY - r.top) + 'px');
      });
    }, { passive: true });
  }

  // Cards Lab · spotlight coeso por grade (cards acendem juntos sob uma só luz)
  if (fine) {
    document.querySelectorAll('#cards-lab [data-spotlight]').forEach((grid) => {
      const cards = [...grid.querySelectorAll('.lab-card')];
      grid.addEventListener('pointermove', (e) => {
        for (const c of cards) {
          const r = c.getBoundingClientRect();
          c.style.setProperty('--x', (e.clientX - r.left) + 'px');
          c.style.setProperty('--y', (e.clientY - r.top) + 'px');
        }
      }, { passive: true });
    });
  }

  // Cards Lab · tilt 3D sutil (só nos cards .is-tilt)
  if (fine && !reduce) {
    document.querySelectorAll('#cards-lab .is-tilt').forEach((card) => {
      const MAX = 6;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (px * MAX) + 'deg');
        card.style.setProperty('--rx', (py * -MAX) + 'deg');
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Cards Lab · entrada no scroll (IntersectionObserver)
  const reveals = document.querySelectorAll('#cards-lab [data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  }
})();
