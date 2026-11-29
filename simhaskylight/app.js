/* Hotel Simha Skylight — concept site behaviour (plain JS, progressive enhancement) */

// Contact details — the hotel fills these in. Leave empty and the related buttons stay hidden.
const HOTEL = { phone: '+91 79976 66209', whatsapp: '+91 79976 66209', email: '' };

(function () {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAP_COORDS = '13.61584,79.47142';

  const digits = (v) => String(v || '').replace(/[^\d]/g, '');
  const telHref = (v) => { const d = digits(v); return 'tel:+' + (d.length === 10 ? '91' + d : d); };
  const waNumber = (v) => { const d = digits(v); return d.length === 10 ? '91' + d : d; };

  /* ---------- Theme ---------- */
  const themeBtn = $('#theme-toggle');
  const store = {
    get() { try { return localStorage.getItem('ss-theme'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('ss-theme', v); } catch (e) { /* ignore */ } }
  };
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => doc.dataset.theme ? doc.dataset.theme === 'dark' : systemDark.matches;
  const syncThemeLabel = () => {
    if (!themeBtn) return;
    themeBtn.setAttribute('aria-label', isDark() ? 'Switch to dawn (light) theme' : 'Switch to night sky (dark) theme');
  };
  const saved = store.get();
  if (saved === 'light' || saved === 'dark') doc.dataset.theme = saved;
  syncThemeLabel();
  themeBtn && themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    doc.dataset.theme = next; store.set(next); syncThemeLabel();
  });
  systemDark.addEventListener && systemDark.addEventListener('change', syncThemeLabel);

  /* ---------- Header + mobile menu ---------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = $('#menu-btn');
  const nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  /* ---------- Scroll spy ---------- */
  const navLinks = $$('a[href^="#"]', nav);
  const spySections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spySections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal + gauges ---------- */
  const revealEls = $$('.sec-head, .room, .amen, .know, .map-card, .dest-panel, .food-list li, .rate-card, .tips li, .faq, .contact-card, .enq-card');
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealEls.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in', 'seen'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    $$('.rate-card').forEach((c) => c.classList.add('seen'));
  }

  /* ---------- Contact config ---------- */
  const hasPhone = !!digits(HOTEL.phone);
  const hasWa = !!digits(HOTEL.whatsapp);
  const hasEmail = /\S+@\S+\.\S+/.test(HOTEL.email || '');
  $$('[data-contact="phone"]').forEach((el) => { if (hasPhone) { el.href = telHref(HOTEL.phone); el.hidden = false; } });
  $$('[data-contact="whatsapp"]').forEach((el) => { if (hasWa) { el.href = 'https://wa.me/' + waNumber(HOTEL.whatsapp); el.hidden = false; } });
  $$('[data-contact="email"]').forEach((el) => { if (hasEmail) { el.href = 'mailto:' + HOTEL.email; el.hidden = false; } });
  const contactNote = $('#contact-note');
  if (contactNote && (hasPhone || hasWa || hasEmail)) contactNote.hidden = true;
  const modeText = $('#enq-mode');
  if (modeText) {
    if (hasEmail) modeText.textContent = 'Your email app will open with the request filled in.';
    else if (hasWa) modeText.textContent = 'You can send the request on WhatsApp in the next step.';
  }

  /* ---------- Dates ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = (v) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return null; const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayIso = iso(today);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const nightsBetween = (a, b) => Math.round((b - a) / 86400000);
  const fmt = (d) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  function validateDates(inV, outV) {
    const a = parse(inV), b = parse(outV);
    const res = { inErr: '', outErr: '', nights: 0, a, b };
    if (!a) res.inErr = 'Choose a check-in date.';
    else if (a < today) res.inErr = 'Check-in can’t be in the past.';
    if (!b) res.outErr = 'Choose a check-out date.';
    else if (a && b <= a) res.outErr = 'Check-out must be after check-in.';
    else if (a && nightsBetween(a, b) > 30) res.outErr = 'For stays over 30 nights, please mention it in your note.';
    if (!res.inErr && !res.outErr) res.nights = nightsBetween(a, b);
    return res;
  }
  const nightsLabel = (n) => n + (n === 1 ? ' night' : ' nights');

  function linkDates(inEl, outEl, onChange) {
    inEl.min = todayIso; outEl.min = iso(addDays(today, 1));
    inEl.addEventListener('change', () => {
      const a = parse(inEl.value);
      if (a) {
        outEl.min = iso(addDays(a, 1));
        const b = parse(outEl.value);
        if (!b || b <= a) outEl.value = iso(addDays(a, 1));
      }
      onChange();
    });
    outEl.addEventListener('change', onChange);
  }

  /* Quick bar */
  const qIn = $('#q-in'), qOut = $('#q-out'), qGuests = $('#q-guests'), qNights = $('#q-nights'), qErr = $('#q-error');
  const quickUpdate = () => {
    const r = validateDates(qIn.value, qOut.value);
    qNights.textContent = r.nights ? nightsLabel(r.nights) + ' · Rates on request' : 'Rates on request';
    if (qErr.textContent && r.nights) qErr.textContent = '';
  };
  linkDates(qIn, qOut, quickUpdate);

  /* Main form */
  const form = $('#enq');
  const eIn = $('#e-in'), eOut = $('#e-out'), eGuests = $('#e-guests'), eName = $('#e-name'), eMobile = $('#e-mobile'), eNote = $('#e-note'), eRoom = $('#e-room');
  const eNights = $('#e-nights');
  const setErr = (input, msg) => {
    const p = $('#' + input.id + '-err');
    if (p) p.textContent = msg;
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  };
  const formDatesUpdate = (showErrors) => {
    const r = validateDates(eIn.value, eOut.value);
    eNights.textContent = r.nights
      ? nightsLabel(r.nights) + ' · ' + fmt(r.a) + ' → ' + fmt(r.b)
      : 'Choose your dates to see the number of nights.';
    if (showErrors || eIn.getAttribute('aria-invalid')) setErr(eIn, r.inErr);
    if (showErrors || eOut.getAttribute('aria-invalid')) setErr(eOut, r.outErr);
    return r;
  };
  linkDates(eIn, eOut, () => formDatesUpdate(!!(eIn.value && eOut.value)));

  $('#quick').addEventListener('submit', (e) => {
    e.preventDefault();
    const r = validateDates(qIn.value, qOut.value);
    if (!r.nights) { qErr.textContent = r.inErr || r.outErr; (r.inErr ? qIn : qOut).focus(); return; }
    qErr.textContent = '';
    eIn.value = qIn.value; eOut.value = qOut.value; eGuests.value = qGuests.value;
    eOut.min = iso(addDays(r.a, 1));
    formDatesUpdate(true);
    $('#enquire').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => eName.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
  });

  const validName = () => { const v = eName.value.trim(); const m = v.length < 2 ? 'Please enter your name.' : ''; setErr(eName, m); return !m; };
  const validMobile = () => {
    let d = digits(eMobile.value);
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    const m = /^[6-9]\d{9}$/.test(d) ? '' : 'Enter a 10-digit Indian mobile number.';
    setErr(eMobile, m); return !m;
  };
  eName.addEventListener('blur', () => { if (eName.value) validName(); });
  eMobile.addEventListener('blur', () => { if (eMobile.value) validMobile(); });
  eName.addEventListener('input', () => { if (eName.getAttribute('aria-invalid')) validName(); });
  eMobile.addEventListener('input', () => { if (eMobile.getAttribute('aria-invalid')) validMobile(); });

  const confirmBox = $('#confirm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = formDatesUpdate(true);
    const okN = validName(), okM = validMobile();
    if (!r.nights || !okN || !okM) {
      const first = $('[aria-invalid="true"]', form);
      first && first.focus();
      return;
    }
    const lines = [
      'Stay enquiry — Hotel Simha Skylight',
      'Room: ' + eRoom.value,
      'Check-in: ' + fmt(r.a),
      'Check-out: ' + fmt(r.b) + ' (' + nightsLabel(r.nights) + ')',
      'Guests: ' + eGuests.value,
      'Name: ' + eName.value.trim(),
      'Mobile: ' + eMobile.value.trim()
    ];
    if (eNote.value.trim()) lines.push('Note: ' + eNote.value.trim());
    const body = lines.join('\n');

    $('#confirm-summary').textContent = eName.value.trim() + ', ' + nightsLabel(r.nights) + ' in a ' + eRoom.value +
      ' from ' + fmt(r.a) + ' to ' + fmt(r.b) + ' for ' + eGuests.value.toLowerCase() + '. Rates on request.';
    const actions = $('#confirm-actions');
    actions.innerHTML = '';
    const note = $('#confirm-note');
    let mailto = '';
    if (hasEmail) {
      mailto = 'mailto:' + HOTEL.email + '?subject=' + encodeURIComponent('Stay enquiry: ' + fmt(r.a) + ' (' + nightsLabel(r.nights) + ')') + '&body=' + encodeURIComponent(body);
      const a = document.createElement('a'); a.className = 'btn btn-primary'; a.href = mailto; a.textContent = 'Send by email';
      actions.appendChild(a);
    }
    if (hasWa) {
      const a = document.createElement('a'); a.className = 'btn ' + (hasEmail ? 'btn-ghost' : 'btn-primary');
      a.href = 'https://wa.me/' + waNumber(HOTEL.whatsapp) + '?text=' + encodeURIComponent(body);
      a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Send on WhatsApp';
      actions.appendChild(a);
    }
    if (hasPhone) {
      const a = document.createElement('a'); a.className = 'btn btn-ghost'; a.href = telHref(HOTEL.phone); a.textContent = 'Call the hotel';
      actions.appendChild(a);
    }
    note.textContent = (hasEmail || hasWa)
      ? 'Nothing is sent until you press send in your email or WhatsApp app.'
      : 'This is a concept — your request is not sent anywhere yet.';
    form.hidden = true; confirmBox.hidden = false; confirmBox.focus();
    if (mailto) window.location.href = mailto;
  });
  $('#confirm-edit').addEventListener('click', () => { confirmBox.hidden = true; form.hidden = false; eName.focus(); });

  /* ---------- Getting around explorer ---------- */
  const DEST = [
    { name: 'Sri Padmavathi Ammavari Temple', short: 'Padmavathi Temple', kind: 'Temple', min: 5, km: '2.9 km', angle: -90, q: 'Sri Padmavathi Ammavari Temple, Tiruchanoor' },
    { name: 'TTD Gardens', short: 'TTD Gardens', kind: 'Gardens', min: 12, km: '7.2 km', angle: -35, q: 'TTD Gardens, Tirupati' },
    { name: 'Asthana Mandapam', short: 'Asthana Mandapam', kind: 'Landmark', min: 13, km: '6.8 km', angle: 15, q: 'Asthana Mandapam, Tirupati' },
    { name: 'Govindaraja Swami Temple', short: 'Govindaraja Temple', kind: 'Temple', min: 16, km: '8.3 km', angle: 62, q: 'Sri Govindaraja Swami Temple, Tirupati' },
    { name: 'ISKCON Tirupati', short: 'ISKCON Tirupati', kind: 'Temple', min: 16, km: '8.3 km', angle: 118, q: 'ISKCON Temple, Tirupati' },
    { name: 'Tirupati Airport', short: 'Tirupati Airport', kind: 'Transport · Air', min: 17, km: null, angle: 160, q: 'Tirupati Airport' },
    { name: 'Renigunta Junction station', short: 'Renigunta Jn', kind: 'Transport · Rail', min: 12, km: null, angle: 200, q: 'Renigunta Junction railway station' }
  ];
  const C = 320;
  const radius = (m) => 30 + m * 13;
  const pos = (d) => { const a = d.angle * Math.PI / 180; const r = radius(d.min); return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }; };
  const NS = 'http://www.w3.org/2000/svg';
  const pinsG = $('#map-pins');
  const route = $('#map-route');
  const callout = $('#map-callout'), calloutBg = $('#callout-bg'), calloutText = $('#callout-text');
  const destBtns = $$('#dest-list button');

  DEST.forEach((d, i) => {
    const p = pos(d);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'pin' + (d.kind.startsWith('Transport') ? ' is-transport' : ''));
    g.dataset.dest = i;
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 22);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', p.x); t.setAttribute('y', p.y); t.textContent = i + 1;
    g.append(c, t);
    g.addEventListener('click', () => select(i, true));
    pinsG.appendChild(g);
  });

  function select(i, fromMap) {
    const d = DEST[i];
    destBtns.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    $$('.pin', pinsG).forEach((g, j) => g.classList.toggle('active', i === j));
    const p = pos(d);
    route.setAttribute('d', 'M' + C + ' ' + C + ' L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1));
    calloutText.textContent = d.short + ' · ' + d.min + ' min';
    const w = Math.max(120, calloutText.getComputedTextLength ? calloutText.getComputedTextLength() + 34 : d.short.length * 12 + 100);
    let cx = Math.min(Math.max(p.x, 20 + w / 2 + 4), 620 - w / 2 - 4);
    let cy = p.y - 52; if (cy < 50) cy = p.y + 52;
    calloutBg.setAttribute('x', cx - w / 2); calloutBg.setAttribute('y', cy - 24); calloutBg.setAttribute('width', w);
    calloutText.setAttribute('x', cx); calloutText.setAttribute('y', cy);
    $('#dd-kind').textContent = d.kind;
    $('#dd-name').textContent = d.name;
    $('#dd-time').textContent = d.min + ' min';
    const dist = $('#dd-dist');
    dist.textContent = d.km || 'Not listed';
    dist.classList.toggle('na', !d.km);
    $('#dd-route').href = 'https://www.google.com/maps/dir/?api=1&origin=' + MAP_COORDS + '&destination=' + encodeURIComponent(d.q);
    if (fromMap) destBtns[i].focus({ preventScroll: true });
  }
  destBtns.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + destBtns.length) % destBtns.length;
        destBtns[n].focus(); select(n);
      }
    });
  });
  select(0);

  /* ---------- Room CTA ---------- */
  $$('[data-room-cta]').forEach((a) => a.addEventListener('click', () => setTimeout(() => eIn.focus({ preventScroll: true }), reduceMotion ? 0 : 500)));

  /* ---------- FAQ: one open at a time ---------- */
  const faqs = $$('#faq-list details');
  faqs.forEach((d) => d.addEventListener('toggle', () => { if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; }); }));

  /* ---------- About dialog ---------- */
  const dlg = $('#about');
  const aboutBtn = $('#about-open');
  aboutBtn.addEventListener('click', () => { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => aboutBtn.focus());
})();
