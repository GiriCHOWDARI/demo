/* Prayas Engineering Limited — concept site behaviour (plain JS, progressive enhancement) */

// CONTACT CONFIG — sourced from the company's public IndiaMART listing (the current site shows no contact details).
// There is no verified email, so this site is phone-only: no email field or email button anywhere.
// Leave phone empty and every call button stays hidden.
const PRAYAS = { phone: '+91 80 4752 1146', contactName: 'Nilesh A. Patel', contactTitle: 'Deputy Manager – Sales', phoneExt: '6140' };

(function () {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Contact wiring ---------- */
  const digits = (v) => String(v || '').replace(/[^\d]/g, '');
  const hasPhone = digits(PRAYAS.phone).length >= 10;
  const ext = digits(PRAYAS.phoneExt);
  const telHref = () => 'tel:+' + digits(PRAYAS.phone) + (ext ? ',' + ext : '');
  const phoneLabel = () => PRAYAS.phone + (ext ? ', ext. ' + ext : '');

  $$('[data-contact="phone"]').forEach((el) => {
    if (hasPhone) { el.href = telHref(); el.hidden = false; }
    else { el.hidden = true; }
  });
  $$('[data-contact-text="phone"]').forEach((el) => { el.textContent = hasPhone ? phoneLabel() : ''; });
  $$('[data-contact-text="name"]').forEach((el) => { if (PRAYAS.contactName) el.textContent = PRAYAS.contactName; });
  $$('[data-contact-text="title"]').forEach((el) => { if (PRAYAS.contactTitle) el.textContent = PRAYAS.contactTitle; });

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

  /* ---------- Scroll-spy ---------- */
  const navLinks = $$('.nav ul a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const spy = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let current = null;
    sections.forEach((s) => { if (s.offsetTop <= y) current = s; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1];
    navLinks.forEach((a) => {
      if (current && a.getAttribute('href') === '#' + current.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  spy();
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);

  /* ---------- Material flow tabs ---------- */
  const tabs = $$('.flow-tabs [role="tab"]');
  const panels = $$('.flow-panel');
  const nodes = $$('.fd-node');
  const selectStage = (stage, focus) => {
    tabs.forEach((t) => {
      const on = t.dataset.stage === stage;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach((p) => {
      const on = p.id === 'panel-' + stage;
      p.hidden = !on;
      if (on && !reduceMotion) { p.classList.remove('panel-in'); void p.offsetWidth; p.classList.add('panel-in'); }
    });
    nodes.forEach((n) => n.classList.toggle('active', n.dataset.stage === stage));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectStage(t.dataset.stage));
    t.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectStage(tabs[j].dataset.stage, true); }
    });
  });
  nodes.forEach((n) => n.addEventListener('click', () => selectStage(n.dataset.stage)));
  selectStage('intake');

  /* ---------- Product filter ---------- */
  const chips = $$('.chip');
  const cards = $$('.pcard');
  const filterStatus = $('#filter-status');
  const applyFilter = (f) => {
    let n = 0;
    cards.forEach((c) => {
      const isCta = c.classList.contains('pcard-cta');
      const show = f === 'all' || (!isCta && c.dataset.stages.split(' ').includes(f));
      c.hidden = !show; if (show && !isCta) n++;
    });
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === f)));
    filterStatus.textContent = n + (n === 1 ? ' category' : ' categories') + ' shown';
  };
  chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

  // Links from the flow panel to a (possibly filtered-out) card: reset the filter first.
  $$('.fp-list a').forEach((a) => a.addEventListener('click', () => {
    const card = $(a.getAttribute('href'));
    if (card && card.hidden) applyFilter('all');
  }));

  /* ---------- Card → enquiry ---------- */
  const form = $('#enq-form');
  const equip = $('#f-equip');
  $$('.pc-enq').forEach((b) => b.addEventListener('click', () => {
    equip.value = b.dataset.equip;
    clearErr(equip);
    if (!result.hidden) showForm();
    $('#enquire').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('#f-name').focus({ preventScroll: true }), reduceMotion ? 0 : 450);
  }));

  /* ---------- Enquiry form ---------- */
  const result = $('#enq-result');
  const resText = $('#res-text');
  const copyStatus = $('#copy-status');
  const rules = [
    { el: $('#f-name'), err: $('#e-name'), test: (v) => v.length >= 2, msg: 'Please enter your name.' },
    { el: equip, err: $('#e-equip'), test: (v) => v.length > 0, msg: 'Choose the equipment type, or “Not sure yet”.' },
    { el: $('#f-app'), err: $('#e-app'), test: (v) => v.length >= 3, msg: 'Describe the application — the material and the job.' },
    { el: $('#f-msg'), err: $('#e-msg'), test: (v) => v.length >= 10, msg: 'Add a short message (at least 10 characters).' }
  ];
  function clearErr(el) {
    const r = rules.find((x) => x.el === el);
    if (r) { r.err.textContent = ''; el.removeAttribute('aria-invalid'); }
  }
  const check = (r) => {
    const ok = r.test(r.el.value.trim());
    r.err.textContent = ok ? '' : r.msg;
    if (ok) r.el.removeAttribute('aria-invalid'); else r.el.setAttribute('aria-invalid', 'true');
    return ok;
  };
  rules.forEach((r) => {
    r.el.addEventListener('blur', () => { if (r.el.value.trim()) check(r); });
    r.el.addEventListener('input', () => { if (r.el.getAttribute('aria-invalid')) check(r); });
    r.el.addEventListener('change', () => { if (r.el.getAttribute('aria-invalid')) check(r); });
  });

  const buildText = () => {
    const v = (id) => $(id).value.trim();
    const lines = [
      'Equipment enquiry for Prayas Engineering Limited',
      'Attn: ' + PRAYAS.contactName + ', ' + PRAYAS.contactTitle,
      '',
      'Name: ' + v('#f-name')
    ];
    if (v('#f-company')) lines.push('Company: ' + v('#f-company'));
    lines.push('Equipment type: ' + v('#f-equip'));
    lines.push('Application: ' + v('#f-app'));
    lines.push('', 'Message:', v('#f-msg'));
    return lines.join('\n');
  };

  function showForm() {
    result.hidden = true; form.hidden = false; copyStatus.textContent = '';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad = null;
    rules.forEach((r) => { if (!check(r) && !firstBad) firstBad = r.el; });
    if (firstBad) { firstBad.focus(); return; }
    resText.textContent = buildText();
    form.hidden = true; result.hidden = false; copyStatus.textContent = '';
    const t = $('#res-title');
    t.focus({ preventScroll: true });
    result.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  });

  $('#res-edit').addEventListener('click', () => { showForm(); $('#f-name').focus(); });

  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove(); return ok;
  };
  $('#res-copy').addEventListener('click', () => {
    const text = resText.textContent;
    const done = (ok) => {
      copyStatus.textContent = ok
        ? 'Copied. Paste it into WhatsApp or SMS to ' + (hasPhone ? phoneLabel() : 'the sales team') + ', or keep it handy for the call.'
        : 'Copy did not work in this browser — select the text above and copy it manually.';
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => done(true), () => done(fallbackCopy(text)));
    } else { done(fallbackCopy(text)); }
  });

  /* ---------- About dialog ---------- */
  const dlg = $('#about');
  const aboutBtn = $('#about-open');
  aboutBtn.addEventListener('click', () => { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => aboutBtn.focus());
})();
