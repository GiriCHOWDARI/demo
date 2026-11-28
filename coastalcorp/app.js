(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Header: compact state, mobile nav, scroll-spy ---------- */
  var header = $('.site-header');
  var toggle = $('.nav-toggle');
  var nav = $('#site-nav');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeNav() { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (open) { var first = $('a', nav); if (first) first.focus(); }
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeNav(); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
  });

  var navLinks = $$('.site-nav a');
  var spyMap = {};
  navLinks.forEach(function (a) { spyMap[a.getAttribute('href').slice(1)] = a; });
  // sections without own nav item map to nearest parent item
  var alias = { nutrition: 'markets', csr: 'plants' };
  var spySections = $$('main section[id]');
  function spy() {
    var line = (header.offsetHeight || 64) + window.innerHeight * 0.25;
    var current = null;
    spySections.forEach(function (s) { if (s.getBoundingClientRect().top <= line) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contact';
    var key = alias[current] || current;
    navLinks.forEach(function (a) {
      var on = a === spyMap[key];
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  spy();

  /* ---------- Generic pressed-chip group helper ---------- */
  function pressGroup(buttons, active) {
    buttons.forEach(function (b) {
      var on = b === active;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  /* ---------- Product finder ---------- */
  var finder = $('[data-finder]');
  if (finder) {
    var formBtns = $$('[data-form]', $('.finder-controls', finder));
    var cutBtns = $$('[data-cut]', $('.finder-controls', finder));
    var products = $$('.product:not([data-always])', finder);
    var countEl = $('[data-count]', finder);
    var emptyEl = $('.finder-empty', finder);
    var state = { form: 'all', cut: 'all' };
    function apply() {
      var n = 0;
      products.forEach(function (p) {
        var okF = state.form === 'all' || p.dataset.form === state.form;
        var okC = state.cut === 'all' || p.dataset.cut.split(' ').indexOf(state.cut) > -1;
        var show = okF && okC;
        p.hidden = !show;
        if (show) n++;
      });
      countEl.textContent = n;
      $('.finder-count', finder).lastChild.textContent = n === 1 ? ' product shown' : ' products shown';
      emptyEl.hidden = n !== 0;
    }
    formBtns.forEach(function (b) {
      b.addEventListener('click', function () { state.form = b.dataset.form; pressGroup(formBtns, b); apply(); });
    });
    cutBtns.forEach(function (b) {
      b.addEventListener('click', function () { state.cut = b.dataset.cut; pressGroup(cutBtns, b); apply(); });
    });
    $('[data-reset]', finder).addEventListener('click', function () {
      state.form = 'all'; state.cut = 'all';
      pressGroup(formBtns, formBtns[0]); pressGroup(cutBtns, cutBtns[0]); apply();
      formBtns[0].focus();
    });

    // Species chips: multi-select, feed enquiry form
    var spBtns = $$('.chip-sp', finder);
    var spNote = $('[data-species-note]', finder);
    var spInput = $('#f-species');
    spBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on));
        var picked = spBtns.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })
          .map(function (x) { return x.dataset.species; });
        if (spInput) spInput.value = picked.join(', ');
        spNote.textContent = picked.length
          ? 'Added to your enquiry: ' + picked.join(', ') + '.'
          : 'Select species to add them to your enquiry.';
      });
    });

    // Enquire buttons prefill product select
    var productSelect = $('#f-product');
    $$('.p-enquire', finder).forEach(function (b) {
      b.addEventListener('click', function () {
        if (productSelect) productSelect.value = b.dataset.product;
        var target = $('#enquiry');
        target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, 450);
      });
    });
  }

  /* ---------- Tabs helper (stepper + certifications) ---------- */
  function tabs(container, opts) {
    var list = $('[role="tablist"]', container);
    var tabEls = $$('[role="tab"]', list);
    var vertical = list.getAttribute('aria-orientation') === 'vertical';
    function select(i, focus) {
      tabEls.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        if (opts && opts.done) t.classList.toggle('is-done', j < i);
      });
      if (focus) tabEls[i].focus();
      if (opts && opts.onChange) opts.onChange(i, tabEls.length);
    }
    tabEls.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabEls.length, next = null;
        if (k === 'ArrowRight' || (vertical && k === 'ArrowDown')) next = (i + 1) % n;
        else if (k === 'ArrowLeft' || (vertical && k === 'ArrowUp')) next = (i - 1 + n) % n;
        else if (k === 'ArrowDown' && !vertical) next = (i + 1) % n;
        else if (k === 'ArrowUp' && !vertical) next = (i - 1 + n) % n;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = n - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
    return {
      select: select,
      current: function () { return tabEls.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; }); },
      count: tabEls.length
    };
  }

  var stepper = $('[data-stepper]');
  if (stepper) {
    var prev = $('[data-step="prev"]', stepper);
    var next = $('[data-step="next"]', stepper);
    var fill = $('.step-fill', stepper);
    var pos = $('[data-step-pos]', stepper);
    var st = tabs(stepper, {
      done: true,
      onChange: function (i, n) {
        fill.style.width = ((i + 1) / n * 100) + '%';
        pos.textContent = i + 1;
        prev.disabled = i === 0;
        next.textContent = i === n - 1 ? 'Start again' : 'Next stage';
      }
    });
    prev.addEventListener('click', function () { st.select(Math.max(0, st.current() - 1)); });
    next.addEventListener('click', function () { var c = st.current(); st.select(c === st.count - 1 ? 0 : c + 1); });
  }

  var certs = $('[data-certs]');
  if (certs) tabs(certs);

  /* ---------- Markets map ---------- */
  var markets = $('[data-markets]');
  if (markets) {
    var NS = 'http://www.w3.org/2000/svg';
    var routesG = $('[data-routes]', markets);
    var pinsG = $('[data-pins]', markets);
    var items = $$('[data-market-list] li', markets);
    var ox = 527, oy = 145;
    var entries = items.map(function (li) {
      var x = +li.dataset.x, y = +li.dataset.y, a = li.dataset.a;
      var mx = (ox + x) / 2, my = (oy + y) / 2;
      var dist = Math.hypot(x - ox, y - oy);
      var cy = my - Math.min(90, dist * 0.35);
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M' + ox + ' ' + oy + ' Q' + mx + ' ' + cy + ' ' + x + ' ' + y);
      path.setAttribute('class', 'route');
      routesG.appendChild(path);

      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'pin');
      var halo = document.createElementNS(NS, 'circle');
      halo.setAttribute('cx', x); halo.setAttribute('cy', y); halo.setAttribute('r', 13); halo.setAttribute('class', 'pin-halo');
      var dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', 5); dot.setAttribute('class', 'pin-dot');
      var t = document.createElementNS(NS, 'text');
      var off = { n: [0, -12, 'middle'], s: [0, 22, 'middle'], e: [10, 4, 'start'], w: [-10, 4, 'end'] }[a] || [0, -12, 'middle'];
      t.setAttribute('x', x + off[0]); t.setAttribute('y', y + off[1]); t.setAttribute('text-anchor', off[2]);
      t.setAttribute('class', 'map-label');
      t.textContent = li.dataset.name;
      g.appendChild(halo); g.appendChild(dot); g.appendChild(t);
      pinsG.appendChild(g);

      li.tabIndex = 0;
      return { li: li, path: path, pin: g, region: li.dataset.region };
    });

    var region = 'all';
    function paint(hot) {
      entries.forEach(function (e) {
        var inRegion = region === 'all' || e.region === region;
        var isHot = hot ? e === hot : (region !== 'all' && inRegion);
        e.li.classList.toggle('is-out', !inRegion);
        e.li.classList.toggle('is-hot', !!(hot && e === hot));
        e.path.classList.toggle('is-dim', !inRegion || (hot && e !== hot));
        e.pin.classList.toggle('is-dim', !inRegion || (hot && e !== hot));
        e.path.classList.toggle('is-hot', !!isHot);
        e.pin.classList.toggle('is-hot', !!isHot);
      });
    }
    entries.forEach(function (e) {
      ['mouseenter', 'focus'].forEach(function (ev) { e.li.addEventListener(ev, function () { paint(e); }); });
      ['mouseleave', 'blur'].forEach(function (ev) { e.li.addEventListener(ev, function () { paint(null); }); });
    });
    var regBtns = $$('[data-region]', $('.region-filter', markets));
    regBtns.forEach(function (b) {
      b.addEventListener('click', function () { region = b.dataset.region; pressGroup(regBtns, b); paint(null); });
    });
  }

  /* ---------- Nutrition toggle ---------- */
  var nBtns = $$('[data-nutri]');
  var nCards = $$('.nutri');
  nBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      pressGroup(nBtns, b);
      var k = b.dataset.nutri;
      nCards.forEach(function (c) { c.hidden = !(k === 'all' || c.dataset.kind === k); });
    });
  });

  /* ---------- Enquiry form -> mailto ---------- */
  var form = $('[data-enquiry]');
  if (form) {
    var done = $('[data-done]', form);
    var mailLink = $('[data-mailto]', form);
    var rules = {
      name: function (v) { return v.trim() ? '' : 'Please enter your name.'; },
      company: function (v) { return v.trim() ? '' : 'Please enter your company.'; },
      email: function (v) {
        if (!v.trim()) return 'Please enter your email.';
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'That email address looks incomplete.';
      },
      market: function (v) { return v ? '' : 'Choose a destination market.'; },
      product: function (v) { return v ? '' : 'Choose a product.'; }
    };
    function check(name) {
      var el = form.elements[name];
      var msg = rules[name](el.value);
      var field = el.closest('.field');
      var err = $('#e-' + name);
      field.classList.toggle('has-err', !!msg);
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      err.textContent = msg;
      return !msg;
    }
    Object.keys(rules).forEach(function (n) {
      var el = form.elements[n];
      el.addEventListener('blur', function () { if (el.value || el.getAttribute('aria-invalid')) check(n); });
      el.addEventListener('change', function () { if (el.getAttribute('aria-invalid') === 'true') check(n); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(n); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(rules).forEach(function (n) { if (!check(n) && !firstBad) firstBad = form.elements[n]; });
      if (firstBad) { firstBad.focus(); done.hidden = true; return; }
      var f = form.elements;
      var packEl = form.querySelector('input[name="pack"]:checked');
      var subject = 'Buyer enquiry: ' + f.product.value + ' for ' + f.market.value;
      var body = [
        'Hello Coastal Corporation team,',
        '',
        'I would like to enquire about the following:',
        '',
        'Product: ' + f.product.value,
        'Freezing: ' + (packEl ? packEl.value : 'Open to advice'),
        'Species: ' + (f.species.value.trim() || 'Open to advice'),
        'Destination market: ' + f.market.value,
        'Size, volume & packing: ' + (f.notes.value.trim() || 'To be discussed'),
        '',
        'Please share availability, specifications and terms.',
        '',
        'Regards,',
        f.name.value.trim(),
        f.company.value.trim(),
        f.email.value.trim()
      ].join('\r\n');
      var href = 'mailto:info@coastalcorp.co.in?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      mailLink.href = href;
      done.hidden = false;
      done.focus();
      window.location.href = href;
    });
  }

  /* ---------- About dialog ---------- */
  var dlg = $('#about');
  var opener = $('[data-about-open]');
  if (dlg && opener) {
    if (typeof dlg.showModal !== 'function') {
      opener.addEventListener('click', function () { dlg.setAttribute('open', ''); });
    } else {
      opener.addEventListener('click', function () { dlg.showModal(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () { opener.focus(); });
    }
  }
})();
