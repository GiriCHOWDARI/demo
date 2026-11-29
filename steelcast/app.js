(function () {
  'use strict';
  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: compact on scroll + mobile menu */
  var header = doc.querySelector('.site-header');
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('site-nav');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  doc.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false);
  });

  /* Scroll-spy */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('ul a[href^="#"]'));
  var spyMap = {};
  navLinks.forEach(function (a) { spyMap[a.getAttribute('href').slice(1)] = a; });
  var spyTargets = ['process', 'industries', 'quality', 'investors', 'enquiry', 'contact']
    .map(function (id) { return doc.getElementById(id); }).filter(Boolean);
  function spy() {
    var line = window.innerHeight * 0.35;
    var current = null;
    spyTargets.forEach(function (s) { if (s.getBoundingClientRect().top <= line) current = s.id; });
    navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
    if (current && spyMap[current]) spyMap[current].setAttribute('aria-current', 'true');
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();

  /* Foundry process tabs */
  var proc = doc.querySelector('[data-process]');
  if (proc) {
    var tabs = Array.prototype.slice.call(proc.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return doc.getElementById(t.getAttribute('aria-controls')); });
    var fill = proc.querySelector('.process-rail-fill');
    var count = proc.querySelector('[data-pcount]');
    var current = 0;
    function select(i, focus) {
      i = (i + tabs.length) % tabs.length;
      current = i;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-done', k < i);
        panels[k].hidden = !on;
        panels[k].classList.remove('is-entering');
      });
      if (!reduceMotion) { void panels[i].offsetWidth; panels[i].classList.add('is-entering'); }
      if (fill) fill.style.width = (i / (tabs.length - 1) * 100) + '%';
      if (count) count.textContent = String(i + 1);
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { select(k); });
      t.addEventListener('keydown', function (e) {
        var map = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (map[e.key]) { e.preventDefault(); select(k + map[e.key], true); }
        else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
        else if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
    proc.querySelector('[data-pprev]').addEventListener('click', function () { select(current - 1); });
    proc.querySelector('[data-pnext]').addEventListener('click', function () { select(current + 1); });
    select(0);
  }

  /* Industries filter */
  var chips = Array.prototype.slice.call(doc.querySelectorAll('.chip[data-filter]'));
  var cards = Array.prototype.slice.call(doc.querySelectorAll('.ind-card'));
  var status = doc.querySelector('[data-filter-status]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      var shown = 0;
      cards.forEach(function (card) {
        var on = f === 'all' || card.getAttribute('data-group') === f;
        card.hidden = !on;
        card.classList.remove('is-in');
        if (on) { shown++; if (!reduceMotion) { void card.offsetWidth; card.classList.add('is-in'); } }
      });
      status.textContent = f === 'all'
        ? 'Showing all 12 sectors'
        : 'Showing ' + shown + ' of 12 sectors · ' + chip.textContent;
    });
  });

  /* Clipboard */
  var copyStatus = doc.getElementById('copy-status');
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = doc.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.left = '-9999px';
    doc.body.appendChild(ta); ta.select();
    try { doc.execCommand('copy'); } catch (e) { /* ignore */ }
    doc.body.removeChild(ta);
  }
  function flash(btn, label) {
    var orig = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', orig);
    btn.textContent = label; btn.classList.add('is-copied');
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = orig; btn.classList.remove('is-copied'); }, 1800);
  }
  doc.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      copyText(val).then(function () {
        flash(btn, 'Copied');
        copyStatus.textContent = 'Copied ' + val;
      });
    });
  });

  /* RFQ form */
  var form = doc.getElementById('rfq-form');
  var done = doc.getElementById('rfq-done');
  var mailBtn = doc.getElementById('rfq-mailto');
  var copyBtn = doc.getElementById('rfq-copy');
  var lastBody = '';
  var rules = {
    name: function (v) { return v.trim().length >= 2 || 'Enter your name.'; },
    company: function (v) { return v.trim().length >= 2 || 'Enter your company name.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email address.'; },
    sector: function (v) { return v !== '' || 'Choose the industry sector.'; },
    grade: function (v) { return v.trim().length >= 2 || 'State the grade, standard or drawing reference.'; },
    message: function (v) { return v.trim().length >= 10 || 'Add a short description (at least 10 characters).'; }
  };
  function check(el) {
    var res = rules[el.name](el.value);
    var field = el.closest('.field');
    var err = doc.getElementById(el.getAttribute('aria-describedby'));
    if (res === true) {
      field.classList.remove('has-error'); el.removeAttribute('aria-invalid'); err.textContent = '';
      return true;
    }
    field.classList.add('has-error'); el.setAttribute('aria-invalid', 'true'); err.textContent = res;
    return false;
  }
  Object.keys(rules).forEach(function (name) {
    var el = form.elements[name];
    el.addEventListener('blur', function () { if (el.value) check(el); });
    el.addEventListener('input', function () { if (el.closest('.field').classList.contains('has-error')) check(el); });
    el.addEventListener('change', function () { if (el.closest('.field').classList.contains('has-error')) check(el); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      if (!check(el) && !firstBad) firstBad = el;
    });
    if (firstBad) { firstBad.focus(); return; }
    var f = form.elements;
    var subject = 'RFQ: ' + f.sector.value + ' castings — ' + f.company.value.trim();
    lastBody = [
      'Dear Steelcast team,',
      '',
      'Please find our casting enquiry below.',
      '',
      'Name: ' + f.name.value.trim(),
      'Company: ' + f.company.value.trim(),
      'Email: ' + f.email.value.trim(),
      'Industry sector: ' + f.sector.value,
      'Grade / specification: ' + f.grade.value.trim(),
      '',
      f.message.value.trim(),
      '',
      'We can share drawings and full specifications for a formal RFQ.',
      '',
      'Regards,',
      f.name.value.trim()
    ].join('\n');
    var href = 'mailto:info@steelcast.net?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lastBody);
    mailBtn.setAttribute('href', href);
    form.hidden = true;
    done.hidden = false;
    done.focus();
    if (!window.__noMailto) { window.location.href = href; }
  });
  copyBtn.addEventListener('click', function () {
    copyText('To: info@steelcast.net\n\n' + lastBody).then(function () { flash(copyBtn, 'Copied'); copyStatus.textContent = 'Enquiry text copied'; });
  });
  doc.getElementById('rfq-reset').addEventListener('click', function () {
    form.reset(); done.hidden = true; form.hidden = false; form.elements.name.focus();
  });

  /* About dialog */
  var dlg = doc.getElementById('about-dialog');
  doc.querySelectorAll('[data-open-about]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    });
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
})();
