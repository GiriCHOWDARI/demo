/* Contact config — leave empty until verified. Buttons render only when a value is set. */
const TEPL = { phone: '', whatsapp: '', email: '' };

(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: compact + mobile nav ---------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-compact', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setNav(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setNav(false); toggle.focus(); }
  });

  /* ---------- Scroll-spy ---------- */
  const navLinks = $$('a[href^="#"]', nav);
  const spyTargets = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => {
          const on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spyTargets.forEach((t) => io.observe(t));
  }

  /* ---------- Services explorer (tabs) ---------- */
  const tabs = $$('[role="tab"]');
  const panels = $$('[role="tabpanel"]');
  function selectTab(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      const on = p.id === tab.getAttribute('aria-controls');
      p.hidden = !on;
      p.classList.toggle('is-in', on && !reduce);
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      let n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(tabs[n], true); }
    });
  });
  selectTab(tabs[0]);

  $$('[data-goto]').forEach((a) => a.addEventListener('click', (e) => {
    const tab = $('#tab-' + a.dataset.goto);
    if (!tab) return;
    e.preventDefault();
    selectTab(tab);
    $('#services').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => tab.focus({ preventScroll: true }), reduce ? 0 : 450);
  }));

  /* ---------- Stack builder ---------- */
  const CATALOG = {
    devices: [
      ['Enterprise device procurement & maintenance', 'SVC-01'],
      ['Hardware maintenance & repair', 'SVC-05'],
      ['Desktop management', 'SVC-06'],
      ['Acer desktops & laptops — authorised dealer and service centre', 'Partner']
    ],
    servers: [
      ['Server & storage planning (ERP / CRM / e-commerce)', 'SVC-02'],
      ['Server & datacentre administration', 'SVC-07'],
      ['Windows and Linux server implementation', 'Capability'],
      ['Backup management', 'SVC-06']
    ],
    network: [
      ['Wireless solutions', 'SVC-03'],
      ['High-speed internet & bandwidth on demand', 'SVC-04'],
      ['IP VPN', 'SVC-04'],
      ['Network management', 'SVC-06']
    ],
    security: [
      ['Professional security services', 'SVC-09'],
      ['Data storage & security', 'SVC-04'],
      ['Backup management', 'SVC-06']
    ],
    messaging: [
      ['Messaging administration', 'SVC-08']
    ]
  };
  const LABEL = { devices: 'Devices', servers: 'Servers', network: 'Network', security: 'Security', messaging: 'Messaging' };
  const boxes = $$('#builder input[name="area"]');
  const list = $('#stack-list');
  const empty = $('#stack-empty');
  const count = $('#stack-count');
  const cta = $('#stack-cta');
  let current = [];

  function selected() { return boxes.filter((b) => b.checked).map((b) => b.value); }

  function renderStack() {
    const cats = selected();
    const seen = new Set();
    const rows = [];
    cats.forEach((c) => CATALOG[c].forEach(([name, src]) => {
      if (!seen.has(name)) { seen.add(name); rows.push({ name, src }); }
    }));
    if (cats.length) rows.push({ name: 'Service desk management — one point of contact', src: 'Common', common: true });
    current = rows;
    list.innerHTML = '';
    rows.forEach((r) => {
      const li = document.createElement('li');
      if (r.common) li.className = 'common';
      const n = document.createElement('span'); n.textContent = r.name;
      const s = document.createElement('span'); s.className = 'src'; s.textContent = r.src;
      li.append(n, s);
      list.appendChild(li);
    });
    empty.hidden = rows.length > 0;
    count.textContent = rows.length + (rows.length === 1 ? ' line item' : ' line items');
    cta.disabled = rows.length === 0;
    // reflect in explorer buttons
    $$('.add-stack').forEach((btn) => {
      const need = btn.dataset.add.split(',');
      btn.setAttribute('aria-pressed', String(need.every((c) => cats.includes(c))));
    });
  }
  boxes.forEach((b) => b.addEventListener('change', renderStack));
  $('#builder').addEventListener('submit', (e) => e.preventDefault());

  $$('.add-stack').forEach((btn) => btn.addEventListener('click', () => {
    const need = btn.dataset.add.split(',');
    const allOn = need.every((c) => boxes.find((b) => b.value === c).checked);
    need.forEach((c) => { boxes.find((b) => b.value === c).checked = !allOn; });
    renderStack();
  }));

  cta.addEventListener('click', () => {
    const cats = selected();
    $$('#f-areas input').forEach((i) => { i.checked = cats.some((c) => LABEL[c] === i.value); });
    const msg = $('#f-message');
    msg.value = 'IT stack plan:\n' + current.map((r) => '- ' + r.name).join('\n') + '\n\nAbout us: ';
    clearErr();
    $('#enquire').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('#f-company').focus({ preventScroll: true }), reduce ? 0 : 500);
  });
  renderStack();

  /* ---------- Contact buttons (only when configured) ---------- */
  const digits = (s) => String(s).replace(/[^\d+]/g, '');
  const cb = $('#contact-buttons');
  const btns = [];
  if (TEPL.phone) btns.push(['tel:' + digits(TEPL.phone), 'Call ' + TEPL.phone]);
  if (TEPL.whatsapp) btns.push(['https://wa.me/' + digits(TEPL.whatsapp).replace('+', ''), 'WhatsApp']);
  if (TEPL.email) btns.push(['mailto:' + TEPL.email, 'Email ' + TEPL.email]);
  btns.forEach(([href, text]) => {
    const a = document.createElement('a');
    a.className = 'btn btn-ghost'; a.href = href; a.textContent = text;
    if (href.startsWith('https:')) { a.target = '_blank'; a.rel = 'noopener'; }
    cb.appendChild(a);
  });
  cb.hidden = btns.length === 0;

  /* ---------- Enquiry form ---------- */
  const form = $('#enquiry');
  const confirmBox = $('#enq-confirm');
  const company = $('#f-company');
  const message = $('#f-message');
  function setErr(el, errEl, text) {
    errEl.textContent = text;
    if (el) el.setAttribute('aria-invalid', text ? 'true' : 'false');
  }
  function clearErr() {
    setErr(company, $('#e-company'), '');
    setErr(message, $('#e-message'), '');
    setErr(null, $('#e-areas'), '');
  }
  company.addEventListener('input', () => { if (company.value.trim()) setErr(company, $('#e-company'), ''); });
  message.addEventListener('input', () => { if (message.value.trim().length >= 10) setErr(message, $('#e-message'), ''); });
  $$('#f-areas input').forEach((i) => i.addEventListener('change', () => setErr(null, $('#e-areas'), '')));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErr();
    const areas = $$('#f-areas input:checked').map((i) => i.value);
    let first = null;
    if (!company.value.trim()) { setErr(company, $('#e-company'), 'Please enter your company name.'); first = first || company; }
    if (!areas.length) { setErr(null, $('#e-areas'), 'Choose at least one service area.'); first = first || $('#f-areas input'); }
    if (message.value.trim().length < 10) { setErr(message, $('#e-message'), 'Add a short message (at least 10 characters).'); first = first || message; }
    if (first) { first.focus(); return; }

    const subject = 'IT services enquiry — ' + company.value.trim();
    const body = 'Company: ' + company.value.trim() + '\nService areas: ' + areas.join(', ') + '\n\n' + message.value.trim();
    confirmBox.innerHTML = '';
    const strong = document.createElement('strong');
    const p = document.createElement('p');

    if (TEPL.email || TEPL.whatsapp) {
      strong.textContent = 'Your enquiry is ready.';
      p.textContent = 'Your email or WhatsApp app should open with the message filled in. Nothing is sent until you send it there.';
      confirmBox.append(strong, p);
      const links = document.createElement('p');
      if (TEPL.email) {
        const href = 'mailto:' + TEPL.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        const a = document.createElement('a'); a.href = href; a.textContent = 'Open email'; links.append(a);
        window.location.href = href;
      }
      if (TEPL.whatsapp) {
        const href = 'https://wa.me/' + digits(TEPL.whatsapp).replace('+', '') + '?text=' + encodeURIComponent(subject + '\n' + body);
        const a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open WhatsApp';
        if (links.childNodes.length) links.append(' · ');
        links.append(a);
        if (!TEPL.email) window.open(href, '_blank', 'noopener');
      }
      confirmBox.append(links);
    } else {
      strong.textContent = 'Concept only — nothing is sent.';
      p.textContent = 'This redesign has no live contact channel configured. This is the enquiry that would be sent:';
      const pre = document.createElement('pre');
      pre.textContent = 'Subject: ' + subject + '\n' + body;
      confirmBox.append(strong, p, pre);
    }
    confirmBox.hidden = false;
    confirmBox.focus();
  });

  /* ---------- About dialog ---------- */
  const dlg = $('#about');
  $('#about-open').addEventListener('click', () => {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
})();
