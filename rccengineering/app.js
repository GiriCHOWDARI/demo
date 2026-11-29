/* RCC Engineering concept — plain JS, progressive enhancement */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* toast */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }

  /* header: compact + mobile nav */
  var header = $('.site-header');
  var nav = $('#site-nav');
  var toggle = $('.nav-toggle');
  function onScroll() { header.classList.toggle('is-compact', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setNav(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    $('.nav-toggle-label', toggle).textContent = open ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setNav(false); toggle.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1080) setNav(false); });

  /* scroll-spy */
  var navLinks = $$('.site-nav ul a');
  var spyTargets = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  function setCurrent(id) {
    navLinks.forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setCurrent(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spyTargets.forEach(function (t) { spy.observe(t); });
    // sections not in nav (testimonials) map to nearest
    var t = $('#testimonials');
    if (t) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) setCurrent('leadership'); }, { rootMargin: '-40% 0px -55% 0px' }).observe(t);
    }
  }

  /* service explorer (tabs) */
  var tabs = $$('.ex-tab');
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  function selectTab(key, focus) {
    tabs.forEach(function (t, i) {
      var on = t.dataset.key === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t.dataset.key); });
    t.addEventListener('keydown', function (e) {
      var n = tabs.length, j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % n;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + n) % n;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j].dataset.key, true); }
    });
  });
  function updateOrientation() {
    var tl = $('.ex-tabs');
    if (tl) tl.setAttribute('aria-orientation', window.innerWidth >= 1080 ? 'vertical' : 'horizontal');
  }
  updateOrientation();
  window.addEventListener('resize', updateOrientation);
  selectTab('civil');

  /* capability map */
  var CAP = {
    civil: { k: 'Service area A', h: 'Civil & Structural Works', p: 'Civil and structural works for industrial infrastructure, including structural fabrication.', near: ['mech', 'crane', 'tank'] },
    mech: { k: 'Service area B', h: 'Mechanical Plant Erection & Piping', p: 'Erection of mechanical plant and piping.', near: ['civil', 'ei', 'tank'] },
    ei: { k: 'Service area C', h: 'Electrical & Instrumentation', p: 'Electrical and instrumentation works.', near: ['mech', 'crane', 'pipe'] },
    tank: { k: 'Service area D', h: 'Tankage & Pressure Vessels', p: 'Tankage and pressure vessels.', near: ['mech', 'civil', 'pipe'] },
    pipe: { k: 'Service area E', h: 'Cross-Country Pipelines & Pipeline Integrity', p: 'Cross-country pipelines and pipeline integrity services.', near: ['tank', 'mech', 'ei'] },
    crane: { k: 'Service area F', h: 'Industrial Cranes', p: 'Port, bulk material, container (STS) and RTG cranes, plus stackers, reclaimers, conveyors and warehouse sheds.', near: ['civil', 'ei', 'mech'] }
  };
  var LABEL = { civil: 'Civil & structural', mech: 'Mechanical & piping', ei: 'Electrical & instrumentation', tank: 'Tankage & vessels', pipe: 'Pipelines', crane: 'Industrial cranes' };
  var nodes = $$('.node');
  var edges = $$('.edges line');
  var capOpen = $('#cap-open');
  var capKey = null;
  function setCap(key) {
    capKey = key;
    var d = CAP[key];
    nodes.forEach(function (n) {
      var on = n.dataset.key === key;
      n.classList.toggle('on', on);
      n.setAttribute('aria-pressed', String(on));
    });
    edges.forEach(function (l) {
      var k = l.dataset.edge;
      l.classList.toggle('on', k === key);
      l.classList.toggle('near', d.near.indexOf(k) > -1);
    });
    $('#cap-k').textContent = d.k;
    $('#cap-h').textContent = d.h;
    $('#cap-p').textContent = d.p;
    $('#cap-links').innerHTML = '';
    var lab = document.createElement('span');
    lab.textContent = 'Typical site interfaces:';
    lab.style.border = '0'; lab.style.paddingLeft = '0';
    $('#cap-links').appendChild(lab);
    d.near.forEach(function (n) {
      var s = document.createElement('span'); s.textContent = LABEL[n]; $('#cap-links').appendChild(s);
    });
    capOpen.hidden = false;
  }
  nodes.forEach(function (n) {
    n.setAttribute('aria-pressed', 'false');
    n.addEventListener('click', function () { setCap(n.dataset.key); });
    n.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCap(n.dataset.key); }
    });
  });
  capOpen.addEventListener('click', function () {
    if (!capKey) return;
    selectTab(capKey);
    var s = $('#services');
    s.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    var t = $('.ex-tab[data-key="' + capKey + '"]');
    setTimeout(function () { t.focus({ preventScroll: true }); }, reduced ? 0 : 500);
  });

  /* carousel */
  var track = $('#car-track');
  var prev = $('#car-prev'), next = $('#car-next'), cur = $('#car-cur');
  var cards = $$('.pcard', track);
  function step() {
    var gap = parseFloat(getComputedStyle(track).columnGap) || 16;
    return cards[0].getBoundingClientRect().width + gap;
  }
  function updateCar() {
    var max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
    var idx = Math.round(track.scrollLeft / step());
    if (track.scrollLeft >= max) idx = cards.length - 1;
    idx = Math.max(0, Math.min(cards.length - 1, idx));
    cur.textContent = String(idx + 1).padStart(2, '0');
  }
  prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }); });
  next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }); });
  var raf;
  track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(updateCar); }, { passive: true });
  window.addEventListener('resize', updateCar);
  updateCar();

  /* copy buttons */
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      copyText(b.dataset.copy).then(function () {
        b.classList.add('done'); toast('Copied: ' + b.dataset.copy);
        setTimeout(function () { b.classList.remove('done'); }, 1600);
      }, function () { toast('Copy not available. Select the text instead.'); });
    });
  });

  /* RFQ form */
  var form = $('#rfq-form'), done = $('#rfq-done');
  var rules = {
    'f-type': function (v) { return v ? '' : 'Choose the project type.'; },
    'f-name': function (v) { return v.trim().length >= 2 ? '' : 'Enter your name.'; },
    'f-email': function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address.'; },
    'f-loc': function (v) { return v.trim().length >= 2 ? '' : 'Enter the project location.'; },
    'f-scope': function (v) { return v.trim().length >= 4 ? '' : 'Describe the scope in a few words.'; }
  };
  var errIds = { 'f-type': 'e-type', 'f-name': 'e-name', 'f-email': 'e-email', 'f-loc': 'e-loc', 'f-scope': 'e-scope' };
  function check(id) {
    var el = document.getElementById(id);
    var msg = rules[id](el.value);
    document.getElementById(errIds[id]).textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  }
  Object.keys(rules).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('blur', function () { if (el.value) check(id); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) check(id); });
    el.addEventListener('change', function () { if (el.getAttribute('aria-invalid')) check(id); });
  });
  var lastBody = '';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (id) { if (!check(id) && !firstBad) firstBad = id; });
    if (firstBad) { document.getElementById(firstBad).focus(); return; }
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var rows = [
      ['Project type', v('f-type')],
      ['Location', v('f-loc')],
      ['Scope', v('f-scope')],
      ['Name', v('f-name')],
      ['Company', v('f-org') || '-'],
      ['Email', v('f-email')]
    ];
    var msg = v('f-msg');
    lastBody = 'Hello RCC Engineering team,\n\nPlease find an enquiry / RFQ below.\n\n' +
      rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') +
      (msg ? '\n\nMessage:\n' + msg : '') + '\n\nRegards,\n' + v('f-name');
    var subject = 'RFQ: ' + v('f-type') + ' - ' + v('f-loc');
    $('#done-mail').href = 'mailto:info@rccepl.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lastBody);
    var sum = $('#done-sum'); sum.innerHTML = '';
    rows.slice(0, 4).forEach(function (r) {
      var d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = r[0]; dd.textContent = r[1]; d.appendChild(dt); d.appendChild(dd); sum.appendChild(d);
    });
    form.hidden = true; done.hidden = false; done.focus();
  });
  $('#done-edit').addEventListener('click', function () { done.hidden = true; form.hidden = false; $('#f-type').focus(); });
  $('#done-copy').addEventListener('click', function () {
    copyText('To: info@rccepl.com\n\n' + lastBody).then(function () { toast('Enquiry copied'); }, function () { toast('Copy not available'); });
  });

  /* about dialog */
  var dlg = $('#about-concept');
  $$('.about-link').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (dlg && typeof dlg.showModal === 'function') { e.preventDefault(); dlg.showModal(); }
    });
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
})();
