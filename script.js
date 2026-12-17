(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  // Mobile navigation menu
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  function setMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navMenu.classList.toggle('open', isOpen);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    });

    document.addEventListener('click', (event) => {
      if (!navMenu.classList.contains('open')) return;
      if (!navToggle.contains(event.target) && !navMenu.contains(event.target)) {
        setMenuOpen(false);
      }
    });
  }

  // Active nav link highlight on scroll
  const sections = document.querySelectorAll('main section[id]');
  function setActiveNav(id) {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  }

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.getAttribute('id'));
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((section) => navObserver.observe(section));

    window.addEventListener(
      'scroll',
      () => {
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
          const lastSection = sections[sections.length - 1];
          if (lastSection) setActiveNav(lastSection.getAttribute('id'));
        }
      },
      { passive: true }
    );
  }

  // Progressive scroll-reveal
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length) {
    document.documentElement.classList.add('reveal-ready');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // Hero role typer
  const roleTypedEl = document.getElementById('roleTyped');
  if (roleTypedEl && !prefersReducedMotion) {
    const roles = [
      'BS Cybersecurity Student & Flutter/Dart Developer',
      'Cross-Platform Mobile Engineer (Zynbox Creator)',
      'Security-Minded App Builder @ IUB'
    ];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = false;

    setTimeout(() => {
      deleting = true;
      tickRole();
    }, 2800);

    function tickRole() {
      const current = roles[roleIdx];
      if (deleting) {
        charIdx = Math.max(0, charIdx - 1);
        roleTypedEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickRole, 320);
          return;
        }
        setTimeout(tickRole, 24);
      } else {
        charIdx = Math.min(current.length, charIdx + 1);
        roleTypedEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tickRole, 2600);
          return;
        }
        setTimeout(tickRole, 40);
      }
    }
  }

  // Interactive Zynbox feature preview tabs
  const zynTabs = Array.from(document.querySelectorAll('[data-zyn-tab]'));
  const zynPanels = document.querySelectorAll('[data-zyn-panel]');
  function activateZynTab(tab) {
    const target = tab.getAttribute('data-zyn-tab');
    zynTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    zynPanels.forEach((panel) => {
      const match = panel.getAttribute('data-zyn-panel') === target;
      panel.hidden = !match;
      panel.classList.toggle('active', match);
    });
  }

  zynTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateZynTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      const next = zynTabs[(index + delta + zynTabs.length) % zynTabs.length];
      activateZynTab(next);
      next.focus();
    });
  });

  // Clipboard copy helper with fallback
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.focus();
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    if (!ok) {
      throw new Error('Clipboard copy failed');
    }
    return true;
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-label') || 'Text';
      if (!value) return;
      try {
        await copyText(value);
        const original = btn.textContent;
        btn.textContent = 'Copied!';
        showToast(`${label} copied to clipboard`);
        setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch {
        showToast(`Could not copy ${label.toLowerCase()}`);
      }
    });
  });

  // Contact form client-side composer
  const contactForm = document.getElementById('contactForm');
  const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
  const copyMessageBtn = document.getElementById('copyMessageBtn');
  const formFeedback = document.getElementById('formFeedback');

  function getContactPayload() {
    const name = document.getElementById('senderName')?.value.trim() || '';
    const subject = document.getElementById('senderSubject')?.value.trim() || '';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    if (!name || !subject || !message) {
      if (formFeedback) {
        formFeedback.style.color = '#f59e0b';
        formFeedback.textContent = 'Please fill in your name, subject, and message first.';
      }
      return null;
    }
    if (formFeedback) {
      formFeedback.style.color = 'var(--emerald)';
    }
    return { name, subject, message };
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const payload = getContactPayload();
      if (!payload) return;
      const body = `Hi Muhammad Saad Sattar,\n\nName: ${payload.name}\n\n${payload.message}`;
      const mailto = `mailto:saadsattar925@gmail.com?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      if (formFeedback) {
        formFeedback.textContent = 'Opening your default email client...';
      }
    });
  }

  if (sendWhatsAppBtn) {
    sendWhatsAppBtn.addEventListener('click', () => {
      const payload = getContactPayload();
      if (!payload) return;
      const text = `Hi Saad, I'm ${payload.name}.\nSubject: ${payload.subject}\n\n${payload.message}`;
      const waUrl = `https://wa.me/923082334744?text=${encodeURIComponent(text)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (formFeedback) {
        formFeedback.textContent = 'Launching WhatsApp chat with your message...';
      }
    });
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener('click', async () => {
      const payload = getContactPayload();
      if (!payload) return;
      const formatted = `To: saadsattar925@gmail.com\nSubject: ${payload.subject}\nFrom: ${payload.name}\n\n${payload.message}`;
      try {
        await copyText(formatted);
        if (formFeedback) {
          formFeedback.textContent = 'Formatted message copied to clipboard!';
        }
        showToast('Message copied to clipboard');
      } catch {
        showToast('Unable to copy message');
      }
    });
  }

  // Lightweight cyber network canvas background
  const canvas = document.getElementById('cyberCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let nodes = [];
      let rafId = null;

      function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        const count = Math.min(38, Math.max(16, Math.floor((width * height) / 38000)));
        nodes = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.6 + 1
        }));
      }

      function draw() {
        if (document.hidden) {
          rafId = requestAnimationFrame(draw);
          return;
        }
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i += 1) {
          const a = nodes[i];
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;

          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 229, 255, 0.55)';
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j += 1) {
            const b = nodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 145) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(0, 229, 255, ${(1 - dist / 145) * 0.16})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
        rafId = requestAnimationFrame(draw);
      }

      resizeCanvas();
      draw();
      window.addEventListener('resize', resizeCanvas);
      window.addEventListener('beforeunload', () => {
        if (rafId) cancelAnimationFrame(rafId);
      });
    }
  }
})();
