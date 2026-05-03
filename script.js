/* רונית קוסמטיקס — interactions */

(() => {
  'use strict';

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ========= Year =========
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ========= Header scroll state =========
  const header = $('#header');
  const onScroll = () => {
    if (window.scrollY > 24) header.classList.add('scrolled');
    else header.classList.remove('scrolled');

    // Back-to-top
    const toTop = $('#to-top');
    if (toTop) {
      if (window.scrollY > 600) toTop.classList.add('show');
      else toTop.classList.remove('show');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ========= Mobile menu =========
  const menuBtn  = $('#menu-toggle');
  const navList  = $('#nav-list');
  const closeMenu = () => {
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'פתח תפריט');
    navList.classList.remove('open');
    document.body.style.overflow = '';
  };
  const openMenu = () => {
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'סגור תפריט');
    navList.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  if (menuBtn && navList) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      open ? closeMenu() : openMenu();
    });
    navList.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navList.classList.contains('open')) closeMenu();
    });
  }

  // ========= Reveal on scroll =========
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // small stagger
          const delay = Math.min(i * 60, 240);
          setTimeout(() => entry.target.classList.add('in'), delay);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // ========= Active nav link =========
  const sections = ['hero', 'about', 'services', 'gallery', 'testimonials', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          $$('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(s => navIo.observe(s));
  }

  // ========= Counter animation =========
  const counters = $$('.hero-stats [data-count]');
  if (counters.length && !prefersReduced) {
    const animateCount = (el) => {
      const target = parseInt(el.dataset.count, 10);
      const dur = 1600;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.floor(eased * target);
        el.textContent = val.toLocaleString('he-IL');
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('he-IL');
      };
      requestAnimationFrame(tick);
    };
    const cIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cIo.observe(c));
  } else {
    counters.forEach(c => c.textContent = parseInt(c.dataset.count, 10).toLocaleString('he-IL'));
  }

  // ========= 3D Tilt =========
  const supportsHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (supportsHover && !prefersReduced) {
    $$('[data-tilt]').forEach((el) => {
      let rect;
      const onMove = (e) => {
        rect ||= el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -10;
        const ry = ((x / rect.width)  - 0.5) *  12;
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        const glow = el.querySelector('.card-glow');
        if (glow) {
          glow.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
          glow.style.setProperty('--my', `${(y / rect.height) * 100}%`);
        }
      };
      const reset = () => {
        rect = null;
        el.style.transform = '';
      };
      el.addEventListener('mouseenter', () => rect = el.getBoundingClientRect());
      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseleave', reset);
    });
  }

  // ========= Parallax orbs =========
  if (!prefersReduced) {
    const orbs = $$('.orb, .hero-shape');
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        orbs.forEach((o, i) => {
          const speed = 0.04 + (i % 3) * 0.02;
          o.style.transform = `translate3d(0, ${y * speed}px, 0)`;
        });
        ticking = false;
      });
      ticking = true;
    }, { passive: true });
  }

  // ========= Cursor accent =========
  const cursor = $('#cursor-accent');
  if (cursor && supportsHover) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
    });
    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, [data-tilt]')) {
        cursor.style.width = '60px';
        cursor.style.height = '60px';
      } else {
        cursor.style.width = '24px';
        cursor.style.height = '24px';
      }
    });
  }

  // ========= Smooth scroll for in-page links (additional safety) =========
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const headerH = header?.offsetHeight ?? 0;
      const y = target.getBoundingClientRect().top + window.scrollY - headerH + 4;
      window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

  // ========= Back to top =========
  $('#to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  // ========= Contact form =========
  const form = $('#contact-form');
  if (form) {
    const status = $('#form-status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const service = (data.get('service') || '').toString().trim();
      const message = (data.get('message') || '').toString().trim();

      if (!name || !phone || !service) {
        status.textContent = 'נא למלא שם, טלפון ושירות מבוקש.';
        status.style.color = '#e8b4a8';
        return;
      }

      // Pretty WhatsApp deep-link
      const msg =
`היי, שמי ${name}.
טלפון: ${phone}
מעוניינ/ת בטיפול: ${service}
${message ? `\n${message}` : ''}`;
      const url = `https://wa.me/972544730827?text=${encodeURIComponent(msg)}`;
      status.textContent = 'מעבירים אותך לווטסאפ…';
      status.style.color = '#f4cfc4';
      window.open(url, '_blank', 'noopener');
      form.reset();
    });
  }
})();
