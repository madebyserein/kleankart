/* ============================================================
   KleanKart — interaction & motion
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------------------------------------
     BUSINESS CONFIGURATION
     Replace these clearly marked placeholders with the real
     KleanKart contact details before going live.
     ------------------------------------------------------------ */
  const BUSINESS_CONFIG = {
    whatsappNumber: '',          // e.g. '919876543210' (digits only, with country code)
    phone: '',                   // e.g. '+91 98765 43210'
    phoneHref: '',               // e.g. 'tel:+919876543210'
    email: '',                   // e.g. 'hello@kleankart.in'
    location: ''                 // e.g. 'City, State'
  };

  const PLACEHOLDERS = {
    phone: '+91 XXXXX XXXXX',
    email: 'hello@kleankart.example',
    location: 'Business location to be added'
  };

  document.documentElement.classList.remove('no-js');

  /* ---- Apply business config to marked elements ---- */
  function applyConfig() {
    document.querySelectorAll('[data-config]').forEach(function (el) {
      const key = el.getAttribute('data-config');
      const value = BUSINESS_CONFIG[key];
      if (!value) return;
      const placeholder = el.getAttribute('data-placeholder') || '';
      if (el.tagName === 'A') {
        if (key === 'phone') el.href = BUSINESS_CONFIG.phoneHref || 'tel:' + value.replace(/[^\d+]/g, '');
        if (key === 'email') el.href = 'mailto:' + value;
      }
      if (el.textContent.trim() === placeholder) el.textContent = value;
    });
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Header & mobile menu ---- */
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }

  function openMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) closeMenu(); else openMenu();
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---- Smooth anchor navigation (respects reduced motion) ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  });

  /* ---- Scroll reveals ---- */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    const revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---- Timeline progress ---- */
  const timeline = document.getElementById('timeline');
  if (timeline) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      timeline.classList.add('is-visible');
    } else {
      const tObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            timeline.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });
      tObserver.observe(timeline);
    }
  }

  /* ---- Active nav link on scroll ---- */
  const sections = ['services', 'how-it-works', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const link = navLinks.find(function (a) { return a.getAttribute('href') === '#' + entry.target.id; });
        if (!link) return;
        if (entry.isIntersecting) link.classList.add('is-active');
        else link.classList.remove('is-active');
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---- WhatsApp contact button & form submission ---- */
  const whatsappBtn = document.getElementById('whatsappBtn');
  const form = document.getElementById('enquiryForm');
  const formStatus = document.getElementById('formStatus');
  const defaultStatus = formStatus ? formStatus.textContent : '';

  function hasWhatsapp() {
    return /^\d{10,15}$/.test(BUSINESS_CONFIG.whatsappNumber.replace(/[^\d]/g, ''));
  }

  function buildEnquiryMessage(data) {
    return [
      'Hello KleanKart! I would like to book a pickup.',
      '',
      'Name: ' + data.fullName,
      'Phone: ' + data.phone,
      'Address: ' + data.address,
      'Type of waste: ' + data.wasteType,
      'Preferred date: ' + data.pickupDate,
      data.message ? 'Additional message: ' + data.message : '',
      '',
      'Clean Today, Green Tomorrow.'
    ].filter(Boolean).join('\n');
  }

  function openWhatsapp(text) {
    const num = BUSINESS_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
    const url = 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function setStatus(message, kind) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.toggle('is-status', kind === 'status');
    formStatus.classList.toggle('is-error', kind === 'error');
  }

  if (whatsappBtn) {
    if (hasWhatsapp()) {
      whatsappBtn.href = 'https://wa.me/' + BUSINESS_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
    } else {
      whatsappBtn.setAttribute('aria-disabled', 'true');
      whatsappBtn.addEventListener('click', function (e) {
        e.preventDefault();
        setStatus('WhatsApp number is not configured yet. Add BUSINESS_CONFIG.whatsappNumber in script.js.', 'error');
      });
    }
  }

  /* ---- Validation ---- */
  const fields = {
    fullName: document.getElementById('fullName'),
    phone: document.getElementById('phone'),
    wasteType: document.getElementById('wasteType'),
    address: document.getElementById('address'),
    pickupDate: document.getElementById('pickupDate'),
    message: document.getElementById('message')
  };

  if (fields.pickupDate) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    fields.pickupDate.min = yyyy + '-' + mm + '-' + dd;
  }

  function setError(name, message) {
    const input = fields[name];
    const err = document.getElementById(name + '-error');
    if (!input) return;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = message;
    } else {
      input.removeAttribute('aria-invalid');
      if (err) err.textContent = '';
    }
  }

  function validateField(name) {
    const input = fields[name];
    if (!input) return true;
    const value = input.value.trim();
    let error = '';

    if (name === 'fullName') {
      if (!value) error = 'Please enter your full name.';
      else if (value.length < 2) error = 'Name looks too short.';
    }
    if (name === 'phone') {
      const digits = value.replace(/[^\d]/g, '').replace(/^91(?=\d{10}$)/, '');
      if (!value) error = 'Please enter your phone number.';
      else if (!/^\d{10}$/.test(digits)) error = 'Enter a valid 10-digit mobile number.';
    }
    if (name === 'address') {
      if (!value) error = 'Please enter the pickup address.';
      else if (value.length < 5) error = 'Please add a more complete address.';
    }
    if (name === 'wasteType') {
      if (!value) error = 'Please choose a type of waste.';
    }
    if (name === 'pickupDate') {
      if (!value) error = 'Please choose a preferred pickup date.';
      else if (fields.pickupDate.min && value < fields.pickupDate.min) error = 'Please choose today or a later date.';
    }
    if (name === 'message') {
      if (value.length > 500) error = 'Please keep the message under 500 characters.';
    }

    setError(name, error);
    return !error;
  }

  Object.keys(fields).forEach(function (name) {
    const input = fields[name];
    if (!input) return;
    input.addEventListener('blur', function () { validateField(name); });
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true') validateField(name);
    });
    if (input.tagName === 'SELECT') input.addEventListener('change', function () { validateField(name); });
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const names = Object.keys(fields);
      let firstInvalid = null;
      let valid = true;
      names.forEach(function (name) {
        if (!validateField(name)) {
          valid = false;
          if (!firstInvalid) firstInvalid = fields[name];
        }
      });
      if (!valid) {
        setStatus('Please fix the highlighted fields before sending.', 'error');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      if (!hasWhatsapp()) {
        setStatus('WhatsApp number is not configured yet. Add BUSINESS_CONFIG.whatsappNumber in script.js to enable pickup enquiries.', 'error');
        return;
      }
      const data = {};
      names.forEach(function (name) { data[name] = fields[name].value.trim(); });
      openWhatsapp(buildEnquiryMessage(data));
      setStatus('Opening WhatsApp with your enquiry. Send the message there to complete your pickup request.', 'status');
    });
  }

  /* ---- Footer year & init ---- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  applyConfig();
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
})();
