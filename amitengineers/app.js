/* Amit Engineers — concept site interactions (vanilla JS, progressive enhancement) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ---------- */
  var toastEl = $('[data-toast]');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  /* ---------- Header: compact on scroll, mobile menu ---------- */
  var header = $('.site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 12); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = $('.nav-toggle');
  var nav = $('#site-nav');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    $('.nav-toggle-label', toggle).textContent = open ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });

  /* ---------- Scroll-spy ---------- */
  var navLinks = $$('.site-nav a[href^="#"]');
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  function spy() {
    var y = window.scrollY + window.innerHeight * 0.32;
    var current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();

  /* ---------- Generic tablist ---------- */
  function tablist(tabs, opts) {
    opts = opts || {};
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (opts.onSelect) opts.onSelect(i);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); if (opts.onUser) opts.onUser(); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, k = e.key, next = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') next = (i + 1) % n;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') next = (i - 1 + n) % n;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = n - 1;
        if (next !== null) { e.preventDefault(); select(next, true); if (opts.onUser) opts.onUser(); }
      });
    });
    var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    select(start < 0 ? 0 : start);
    return { select: select, index: function () { return tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; }); } };
  }

  /* ---------- Process flow ---------- */
  var flowTabs = $$('.flow-stages [role="tab"]');
  var playBtn = $('[data-flow-play]');
  var playLabel = $('[data-flow-play-label]');
  var playTimer = null;
  function stopPlay() {
    if (!playTimer) return;
    clearInterval(playTimer); playTimer = null;
    playBtn.setAttribute('aria-pressed', 'false');
    playLabel.textContent = 'Run the line';
  }
  var flow = tablist(flowTabs, { onUser: stopPlay });
  playBtn.addEventListener('click', function () {
    if (playTimer) { stopPlay(); return; }
    playBtn.setAttribute('aria-pressed', 'true');
    playLabel.textContent = 'Pause';
    var advance = function () {
      var i = flow.index();
      if (i >= flowTabs.length - 1) { stopPlay(); return; }
      flow.select(i + 1);
    };
    if (flow.index() === flowTabs.length - 1) flow.select(0);
    playTimer = setInterval(advance, reduceMotion ? 3600 : 2600);
  });

  /* ---------- Machinery explorer ---------- */
  var exTabs = $$('.ex-tabs [role="tab"]');
  var explorer = tablist(exTabs);
  $$('[data-goto-product]').forEach(function (a) {
    a.addEventListener('click', function () {
      var key = a.getAttribute('data-goto-product');
      var idx = exTabs.findIndex(function (t) { return t.dataset.key === key; });
      if (idx >= 0) explorer.select(idx);
    });
  });

  /* ---------- Enquire-about buttons prefill the form ---------- */
  var machineSel = $('#f-machine');
  $$('[data-enquire]').forEach(function (b) {
    b.addEventListener('click', function () {
      showForm();
      machineSel.value = b.getAttribute('data-enquire');
      clearError(machineSel);
      var target = $('#enquire');
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      var field = machineSel.closest('.field');
      field.classList.remove('flash'); void field.offsetWidth; field.classList.add('flash');
      setTimeout(function () { machineSel.focus({ preventScroll: true }); }, reduceMotion ? 0 : 500);
      toast(b.getAttribute('data-enquire') + ' selected in the enquiry form');
    });
  });

  /* ---------- Workshop filter + view ---------- */
  var cards = $$('[data-ws-cards] .ws-card');
  var rows = $$('[data-ws-table] tbody tr');
  var countEl = $('[data-ws-count]');
  var filterBtns = $$('[data-filter]');
  var viewBtns = $$('[data-view]');
  var cardsWrap = $('[data-ws-cards]');
  var tableWrap = $('[data-ws-table]');
  function applyFilter(cat) {
    var shown = 0;
    cards.forEach(function (c) {
      var on = cat === 'all' || c.dataset.cat === cat;
      c.hidden = !on;
      if (on) { shown++; c.classList.remove('is-entering'); void c.offsetWidth; c.classList.add('is-entering'); }
    });
    rows.forEach(function (r) { r.hidden = !(cat === 'all' || r.dataset.cat === cat); });
    countEl.textContent = 'Showing ' + shown + ' of ' + cards.length + ' machines';
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === cat)); });
  }
  filterBtns.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.filter); }); });
  viewBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var table = b.dataset.view === 'table';
      cardsWrap.hidden = table; tableWrap.hidden = !table;
      viewBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
  });

  /* gauge reveal */
  var envelopes = $('.envelopes');
  if ('IntersectionObserver' in window && envelopes) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { envelopes.classList.add('is-visible'); io.disconnect(); } });
    }, { threshold: 0.3 });
    io.observe(envelopes);
  } else if (envelopes) { envelopes.classList.add('is-visible'); }

  /* ---------- Timeline ---------- */
  var tl = $('[data-timeline]');
  var tlTabs = $$('.tl-steps [role="tab"]', tl);
  tablist(tlTabs, {
    onSelect: function (i) { tl.style.setProperty('--p', (i / (tlTabs.length - 1) * 100) + '%'); }
  });

  /* ---------- Copy buttons ---------- */
  $$('[data-copy]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      copyText(v).then(function () {
        b.textContent = 'Copied'; b.classList.add('is-done');
        toast('Copied: ' + v);
        setTimeout(function () { b.textContent = label; b.classList.remove('is-done'); }, 1800);
      }, function () { toast('Copy failed — select and copy manually'); });
    });
  });

  /* ---------- Enquiry form ---------- */
  var form = $('[data-enquiry]');
  var confirmBox = $('[data-confirm]');
  var preview = $('[data-confirm-preview]');
  var mailto = $('[data-mailto]');
  var lastBody = '';
  var TO = 'amitengineers89@gmail.com';

  function setError(el, msg) {
    var f = el.closest('.field'); f.classList.add('has-error');
    el.setAttribute('aria-invalid', 'true');
    $('#e-' + el.id.slice(2)).textContent = msg;
  }
  function clearError(el) {
    var f = el.closest('.field'); if (!f) return;
    f.classList.remove('has-error'); el.removeAttribute('aria-invalid');
    var e = $('#e-' + el.id.slice(2)); if (e) e.textContent = '';
  }
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var phoneRe = /^\+?[\d\s\-()]{8,18}$/;
  function validate(el) {
    var v = el.value.trim();
    switch (el.name) {
      case 'machine': if (!v) return 'Choose the machine or service you need.'; break;
      case 'mill': if (v.length < 2) return 'Enter your mill or company name.'; break;
      case 'name': if (v.length < 2) return 'Enter your name.'; break;
      case 'reach':
        if (!v) return 'Enter an email address or phone number.';
        if (!emailRe.test(v) && !(phoneRe.test(v) && v.replace(/\D/g, '').length >= 8)) return 'Enter a valid email address or a phone number with at least 8 digits.';
        break;
      case 'message': if (v.length < 10) return 'Add a few words about what you need (10 characters or more).'; break;
    }
    return '';
  }
  var fields = $$('[required]', form);
  fields.forEach(function (el) {
    el.addEventListener('blur', function () { var m = validate(el); if (m) setError(el, m); else clearError(el); });
    el.addEventListener('input', function () { if (el.closest('.field').classList.contains('has-error') && !validate(el)) clearError(el); });
    el.addEventListener('change', function () { if (!validate(el)) clearError(el); });
  });

  function showForm() { confirmBox.hidden = true; form.hidden = false; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    fields.forEach(function (el) {
      var m = validate(el);
      if (m) { setError(el, m); if (!firstBad) firstBad = el; } else clearError(el);
    });
    if (firstBad) { firstBad.focus(); return; }
    var d = Object.fromEntries(new FormData(form).entries());
    var subject = 'Enquiry: ' + d.machine + ' — ' + d.mill.trim();
    lastBody = [
      'Hello Amit Engineers,',
      '',
      'Machine / service: ' + d.machine,
      'Mill / company: ' + d.mill.trim(),
      'Mill location: ' + (d.location.trim() || 'Not given'),
      'Contact: ' + d.name.trim() + ' (' + d.reach.trim() + ')',
      '',
      d.message.trim(),
      '',
      'Regards,',
      d.name.trim()
    ].join('\n');
    preview.textContent = 'To: ' + TO + '\nSubject: ' + subject + '\n\n' + lastBody;
    mailto.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lastBody);
    form.hidden = true; confirmBox.hidden = false;
    confirmBox.focus();
  });
  $('[data-edit]').addEventListener('click', function () { showForm(); machineSel.focus(); });
  $('[data-copy-enquiry]').addEventListener('click', function () {
    copyText('To: ' + TO + '\n\n' + lastBody).then(function () { toast('Enquiry text copied'); }, function () { toast('Copy failed — select the text above'); });
  });

  /* ---------- About dialog ---------- */
  var dlg = $('#about');
  var opener = $('[data-about-open]');
  opener.addEventListener('click', function () {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { opener.focus(); });
})();
