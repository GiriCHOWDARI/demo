/* SRS Travels & Logistics — independent website concept.
   CONTACT CONFIG: no verified contact details were found publicly, so all are empty.
   Fill these in (digits only for phone/whatsapp, with country code, e.g. '919800000000')
   and the Call / WhatsApp / Email buttons appear automatically. */
const SRS = { phone: '', whatsapp: '', email: '' };

(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Contact buttons (render only when configured) ---------- */
  function contactButtons(prefill) {
    const out = [];
    if (SRS.phone) out.push(`<a class="btn btn-outline btn-sm" href="tel:+${SRS.phone.replace(/\D/g, '')}">Call SRS</a>`);
    if (SRS.whatsapp) out.push(`<a class="btn btn-outline btn-sm" href="https://wa.me/${SRS.whatsapp.replace(/\D/g, '')}${prefill ? '?text=' + encodeURIComponent(prefill.body) : ''}" target="_blank" rel="noopener">WhatsApp</a>`);
    if (SRS.email) out.push(`<a class="btn btn-outline btn-sm" href="mailto:${SRS.email}${prefill ? '?subject=' + encodeURIComponent(prefill.subject) + '&body=' + encodeURIComponent(prefill.body) : ''}">Email</a>`);
    return out.join('');
  }
  $$('[data-contact-slot]').forEach((slot) => {
    const html = contactButtons();
    if (html) { slot.innerHTML = html; slot.hidden = false; }
  });

  /* ---------- Header: compact on scroll + mobile nav ---------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('.nav-toggle');
  const nav = $('#primary-nav');
  const closeNav = () => { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeNav(); toggle.focus(); }
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change', closeNav);

  /* ---------- Scroll-spy ---------- */
  const navLinks = $$('.primary-nav a[href^="#"]:not(.btn)');
  const spyTargets = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const visible = new Map();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
      let best = null, bestR = 0;
      spyTargets.forEach((t) => { const r = visible.get(t.id) || 0; if (r > bestR) { bestR = r; best = t.id; } });
      navLinks.forEach((a) => {
        if (best && a.getAttribute('href') === '#' + best) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] });
    spyTargets.forEach((t) => spy.observe(t));
  }

  /* ---------- Tabs (business lines) ---------- */
  $$('[data-tabs]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const panels = tabs.map((t) => $('#' + t.getAttribute('aria-controls')));
    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });
    select(0);
  });

  /* ---------- Capacity bars reveal ---------- */
  const cap = $('.capacity');
  if (cap) {
    if (reduceMotion || !('IntersectionObserver' in window)) cap.classList.add('in');
    else {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { cap.classList.add('in'); io.disconnect(); } }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
      io.observe(cap);
    }
  }

  /* ---------- Enquiry form ---------- */
  const form = $('#enquiry');
  const confirmBox = $('#confirm');
  const fields = $$('.field', form);
  const modeLabels = { intercity: 'Intercity booking', corporate: 'Corporate transport contract', cargo: 'Cargo / logistics enquiry' };

  function currentMode() { return form.querySelector('input[name="mode"]:checked').value; }
  function applyMode(mode) {
    fields.forEach((f) => {
      const on = f.dataset.modes.split(' ').includes(mode);
      f.hidden = !on;
      $$('input, select, textarea', f).forEach((el) => { el.disabled = !on; });
      if (!on) clearError(f);
    });
    confirmBox.hidden = true;
  }
  function setMode(mode) {
    const r = form.querySelector(`input[name="mode"][value="${mode}"]`);
    if (r) { r.checked = true; applyMode(mode); }
  }
  $$('input[name="mode"]', form).forEach((r) => r.addEventListener('change', () => applyMode(r.value)));
  applyMode(currentMode());

  $$('[data-mode-link]').forEach((a) => a.addEventListener('click', () => setMode(a.dataset.modeLink)));

  const dateInput = $('#f-date');
  if (dateInput) {
    const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    dateInput.min = d.toISOString().slice(0, 10);
  }

  function clearError(f) {
    f.classList.remove('has-error');
    const e = $('.err', f); if (e) e.remove();
    $$('input, select, textarea', f).forEach((el) => el.removeAttribute('aria-invalid'));
  }
  function messageFor(el) {
    const v = el.validity;
    if (v.valueMissing) return 'This field is required.';
    if (v.typeMismatch && el.type === 'email') return 'Enter a valid email address.';
    if (v.patternMismatch && el.type === 'tel') return 'Enter a valid mobile number (10+ digits).';
    if (v.rangeUnderflow) return el.type === 'date' ? 'Choose today or a later date.' : 'Value is too low.';
    if (v.rangeOverflow) return 'Value is too high.';
    if (v.badInput) return 'Enter a valid value.';
    return el.validationMessage || 'Check this field.';
  }
  function validateField(el) {
    const f = el.closest('.field');
    clearError(f);
    if (el.disabled || el.checkValidity()) return true;
    f.classList.add('has-error');
    el.setAttribute('aria-invalid', 'true');
    const p = document.createElement('p');
    p.className = 'err'; p.id = el.id + '-err'; p.textContent = messageFor(el);
    el.setAttribute('aria-describedby', p.id);
    f.appendChild(p);
    return false;
  }
  $$('input, select, textarea', form).forEach((el) => {
    if (el.name === 'mode') return;
    el.addEventListener('blur', () => { if (el.value) validateField(el); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) validateField(el); });
  });

  function buildMessage(mode) {
    const lines = [`Enquiry type: ${modeLabels[mode]}`];
    fields.forEach((f) => {
      if (f.hidden) return;
      const el = $('input, select, textarea', f);
      const label = $('label', f).childNodes[0].textContent.trim();
      if (el.value.trim()) lines.push(`${label}: ${el.value.trim()}`);
    });
    return { subject: `${modeLabels[mode]} — website enquiry`, body: lines.join('\n') };
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const mode = currentMode();
    const els = $$('input, select, textarea', form).filter((el) => el.name !== 'mode' && !el.disabled);
    let firstBad = null;
    els.forEach((el) => { if (!validateField(el) && !firstBad) firstBad = el; });
    if (firstBad) { firstBad.focus(); confirmBox.hidden = true; return; }

    const msg = buildMessage(mode);
    const hasChannel = SRS.email || SRS.whatsapp;
    let html;
    if (hasChannel) {
      html = `<h3>Your enquiry is ready to send</h3>
        <p>Choose how to send it — your email or WhatsApp app will open with the details filled in.</p>
        <div class="contact-btns">${contactButtons(msg)}</div>`;
    } else {
      html = `<h3>Concept only, nothing is sent</h3>
        <p>This is a concept — your request is not sent anywhere yet. Call the SRS Travels head office directly to follow up.</p>`;
    }
    html += `<pre aria-label="Enquiry summary"></pre>`;
    confirmBox.innerHTML = html;
    $('pre', confirmBox).textContent = msg.body;
    confirmBox.hidden = false;
    confirmBox.focus({ preventScroll: true });
    confirmBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  });

  /* ---------- Routes ---------- */
  const chips = $$('.route-chip');
  const detail = $('#route-detail');
  function showRoute(btn) {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === btn)));
    const from = btn.dataset.from, to = btn.dataset.to;
    detail.innerHTML = `
      <div>
        <p class="rd-k">Selected route</p>
        <p class="rd-v"></p>
        <p class="rd-meta">Listed publicly as a popular SRS route. Timings, fares and coach types to be confirmed with SRS.</p>
      </div>
      <button type="button" class="btn btn-amber" id="route-enquire">Enquire about this route</button>`;
    const v = $('.rd-v', detail);
    v.append(from);
    const arr = document.createElement('span'); arr.className = 'arrow'; arr.setAttribute('aria-label', 'to'); arr.textContent = '→';
    v.append(arr, to);
    $('#route-enquire', detail).addEventListener('click', () => {
      setMode('intercity');
      $('#f-from').value = from;
      $('#f-to').value = to;
      $('#enquire').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      setTimeout(() => $('#f-date').focus({ preventScroll: true }), reduceMotion ? 0 : 500);
    });
  }
  chips.forEach((c) => c.addEventListener('click', () => showRoute(c)));

  $$('.chip-filter').forEach((b) => b.addEventListener('click', () => {
    $$('.chip-filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.filter;
    $$('#route-chips li').forEach((li) => { li.hidden = !(f === 'all' || li.dataset.dir === f); });
  }));

  /* ---------- About dialog ---------- */
  const dlg = $('#about');
  const openBtn = $('#about-open');
  if (dlg && typeof dlg.showModal === 'function') {
    openBtn.addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => openBtn.focus());
  } else if (openBtn) {
    openBtn.addEventListener('click', () => { dlg.setAttribute('open', ''); });
  }
})();
