/* Apex Frozen Foods — redesign concept. Plain JS, progressive enhancement. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- Header: compact + mobile nav ---------- */
  var header = $('.site-header');
  var onScroll = function () { header.classList.toggle('is-compact', window.scrollY > 24); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var toggle = $('.nav-toggle'), nav = $('#site-nav');
  function setNav(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    $('.nav-toggle-label', toggle).textContent = open ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setNav(false); toggle.focus(); }
  });

  /* ---------- Scroll spy ---------- */
  var navLinks = $$('.site-nav a[href^="#"]:not(.btn)');
  var map = {};
  navLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var spyTargets = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function spy() {
    var line = window.innerHeight * 0.35, current = null;
    spyTargets.forEach(function (sec) { if (sec.getBoundingClientRect().top <= line) current = sec.id; });
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  spy();
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);

  /* ---------- Farm-to-port tabs ---------- */
  var tabs = $$('.pl-tabs [role=tab]');
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var bar = $('.pl-progress span');
  var prevBtn = $('[data-pl=prev]'), nextBtn = $('[data-pl=next]');
  var cur = 0;
  function select(i, focus) {
    cur = i;
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('is-done', k < i);
      panels[k].hidden = !on;
    });
    if (bar) bar.style.width = ((i + 1) / tabs.length * 100) + '%';
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === tabs.length - 1;
    nextBtn.textContent = i === tabs.length - 1 ? 'Ready to ship' : 'Next: ' + $('.pl-name', tabs[i + 1]).textContent;
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(i); });
    t.addEventListener('keydown', function (e) {
      var n = tabs.length, j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); select(j, true); }
    });
  });
  prevBtn.addEventListener('click', function () { if (cur > 0) select(cur - 1); });
  nextBtn.addEventListener('click', function () { if (cur < tabs.length - 1) select(cur + 1); });
  if (tabs.length) select(0);

  /* ---------- Product filter ---------- */
  var filters = $$('.chip-filter');
  var groups = $$('.px-group');
  var countEl = $('#px-count');
  function applyFilter(f) {
    filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === f)); });
    var n = 0;
    groups.forEach(function (g) {
      var show = f === 'all' || g.dataset.species === f;
      g.hidden = !show;
      if (show) n += $$('.fmt', g).length;
    });
    countEl.textContent = 'Showing ' + n + (n === 1 ? ' item' : ' items');
  }
  filters.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.filter); }); });

  /* ---------- Enquiry list ---------- */
  var selected = [];
  var tray = $('#tray'), trayEmpty = $('#tray-empty'), badge = $('#rfq-badge');
  var fFormats = $('#f-formats');
  var formatsTouched = false;
  fFormats.addEventListener('input', function () { formatsTouched = true; });

  function syncCards() {
    $$('.fmt').forEach(function (card) {
      var on = selected.indexOf(card.dataset.name) > -1;
      card.classList.toggle('is-added', on);
      var b = $('.add', card);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'Added' : 'Add to enquiry';
      b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + card.dataset.name + (on ? ' from enquiry' : ' to enquiry'));
    });
  }
  function renderTray() {
    tray.innerHTML = '';
    selected.forEach(function (name) {
      var li = document.createElement('li');
      var sp = document.createElement('span');
      sp.textContent = name.replace(/^White shrimp — /, 'Vannamei · ');
      sp.title = name;
      var x = document.createElement('button');
      x.type = 'button';
      x.setAttribute('aria-label', 'Remove ' + name);
      x.addEventListener('click', function () { toggleItem(name); });
      li.appendChild(sp); li.appendChild(x);
      tray.appendChild(li);
    });
    trayEmpty.hidden = selected.length > 0;
    badge.textContent = selected.length + (selected.length === 1 ? ' format' : ' formats');
    badge.classList.add('bump');
    setTimeout(function () { badge.classList.remove('bump'); }, 180);
    if (!formatsTouched || fFormats.value.trim() === '') {
      fFormats.value = selected.join('\n');
      formatsTouched = false;
    }
    syncCards();
  }
  function toggleItem(name) {
    var i = selected.indexOf(name);
    if (i > -1) { selected.splice(i, 1); toast('Removed from enquiry'); }
    else { selected.push(name); toast('Added to enquiry · ' + selected.length + ' selected'); }
    renderTray();
  }
  $$('.fmt').forEach(function (card) {
    $('.add', card).addEventListener('click', function () { toggleItem(card.dataset.name); });
  });
  renderTray();

  /* ---------- RFQ form ---------- */
  var form = $('#rfq-form'), done = $('#rfq-done'), mailLink = $('#rfq-mail');
  var rules = {
    'f-company': 'Enter your company name.',
    'f-country': 'Enter the country you import into.',
    'f-formats': 'Add at least one format, or describe what you need.',
    'f-volumes': 'Describe the volumes or specifications you need.'
  };
  function check(id) {
    var el = document.getElementById(id), err = document.getElementById('e-' + id.slice(2));
    var ok = el.value.trim().length > 1;
    el.setAttribute('aria-invalid', String(!ok));
    err.textContent = ok ? '' : rules[id];
    return ok;
  }
  Object.keys(rules).forEach(function (id) {
    document.getElementById(id).addEventListener('blur', function () {
      if (this.value.trim() !== '' || this.getAttribute('aria-invalid') === 'true') check(id);
    });
    document.getElementById(id).addEventListener('input', function () {
      if (this.getAttribute('aria-invalid') === 'true' && this.value.trim().length > 1) check(id);
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (id) { if (!check(id) && !firstBad) firstBad = id; });
    if (firstBad) { document.getElementById(firstBad).focus(); return; }
    var company = $('#f-company').value.trim(), country = $('#f-country').value.trim();
    var body = [
      'Hello Apex Frozen Foods sales team,',
      '',
      'Please quote for the following.',
      '',
      'Company: ' + company,
      'Country: ' + country,
      '',
      'Formats:',
      $('#f-formats').value.trim(),
      '',
      'Volumes & specifications:',
      $('#f-volumes').value.trim(),
      '',
      'Regards'
    ].join('\n');
    var href = 'mailto:sales@apexfrozenfoods.com?subject=' + encodeURIComponent('RFQ — ' + company + ' (' + country + ')') + '&body=' + encodeURIComponent(body);
    mailLink.href = href;
    form.hidden = true;
    done.hidden = false;
    done.focus();
    window.location.href = href;
  });
  $('#rfq-reset').addEventListener('click', function () {
    done.hidden = true; form.hidden = false; $('#f-company').focus();
  });

  /* ---------- Counters ---------- */
  var counters = $$('[data-count]');
  function fmt(v, dec, sep) {
    var s = v.toFixed(dec);
    if (sep) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return s;
  }
  function run(el) {
    var target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10), sep = el.hasAttribute('data-sep');
    var dur = 1400, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e, dec, sep);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(target, dec, sep);
    }
    el.textContent = fmt(0, dec, sep);
    requestAnimationFrame(step);
  }
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------- Accordion ---------- */
  $$('[data-accordion] .acc-item button').forEach(function (btn, i) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    var open = i === 0;
    btn.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-closed', !open);
    btn.addEventListener('click', function () {
      var now = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(now));
      panel.classList.toggle('is-closed', !now);
    });
  });

  /* ---------- Copy to clipboard ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  $$('.copy').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      var text = b.dataset.copy;
      var finish = function (ok) {
        b.classList.toggle('is-copied', ok);
        b.textContent = ok ? 'Copied' : 'Press Ctrl+C';
        toast(ok ? 'Copied: ' + text : 'Copy not available here');
        setTimeout(function () { b.classList.remove('is-copied'); b.textContent = label; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { finish(true); }, function () { finish(fallbackCopy(text)); });
      } else finish(fallbackCopy(text));
    });
  });

  /* ---------- About dialog ---------- */
  var dlg = $('#about-dialog'), openBtn = $('#about-open');
  if (dlg && typeof dlg.showModal === 'function') {
    openBtn.addEventListener('click', function () { dlg.showModal(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { openBtn.focus(); });
  } else if (openBtn) {
    openBtn.addEventListener('click', function () { dlg.setAttribute('open', ''); });
  }
})();
