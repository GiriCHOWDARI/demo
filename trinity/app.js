(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Mobile navigation */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const closeNav = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); toggle.focus(); }
  });

  /* Illustrated three-phase waveform (not measured data) */
  const W = 480, H = 260, MID = 130, AMP = 86, CYCLES = 2, STEPS = 240;
  const phases = [
    { el: document.getElementById('wave-r'), shift: 0 },
    { el: document.getElementById('wave-y'), shift: -2 * Math.PI / 3 },
    { el: document.getElementById('wave-b'), shift: 2 * Math.PI / 3 }
  ];
  const buildPath = (shift, k) => {
    let d = '';
    for (let i = 0; i <= STEPS; i++) {
      const x = (i / STEPS) * W;
      const t = (i / STEPS) * CYCLES * 2 * Math.PI + shift;
      const y = Math.sin(t) + k * (0.24 * Math.sin(5 * t) + 0.14 * Math.sin(7 * t + 0.6) + 0.07 * Math.sin(11 * t));
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (MID - y * AMP * 0.82).toFixed(1);
    }
    return d;
  };
  let level = 1; // 1 = with harmonics, 0 = corrected
  const render = (k) => phases.forEach((p) => p.el.setAttribute('d', buildPath(p.shift, k)));
  render(level);

  // One orchestrated load moment: the traces draw in, phase by phase.
  if (!reduceMotion.matches) {
    phases.forEach((p, i) => {
      const len = p.el.getTotalLength();
      p.el.style.strokeDasharray = len;
      p.el.style.strokeDashoffset = len;
      p.el.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: 1400, delay: 200 + i * 220, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'forwards' }
      ).finished.then(() => { p.el.style.strokeDasharray = ''; p.el.style.strokeDashoffset = ''; }).catch(() => {});
    });
  }

  let raf = 0;
  const morphTo = (target) => {
    cancelAnimationFrame(raf);
    if (reduceMotion.matches) { level = target; render(level); return; }
    const start = level, t0 = performance.now(), dur = 700;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      level = start + (target - start) * e;
      render(level);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  document.querySelectorAll('.seg').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      morphTo(btn.dataset.wave === 'clean' ? 0 : 1);
    });
  });

  /* Product finder: concept's own suggested starting points, no specs */
  const FAM = {
    basic: { id: 'fam-basic', name: 'Basic Energy Meters', models: ['ME2A1', 'ME2V1', 'ME2A3', 'ME2V3', 'ME2F1', 'PF300', 'Infinity', 'Entity', 'VAF'] },
    smart: { id: 'fam-smart', name: 'Intelligent Meters & Smart Meters', models: ['Tiny Pro 6', 'NF29', 'Empower Plus', 'Blind Measuring Module', 'SLM-PRO', 'Power PRO'] },
    demand: { id: 'fam-demand', name: 'Demand Controllers & Data Loggers', models: ['Xpert Lite', 'Xpert Pro', 'Xpert Plus', 'Goblin Plus'] },
    pfc: { id: 'fam-pfc', name: 'Power Factor Correction Relays', models: ['APFCR', 'NEWTON+', 'Accuvar', 'PFC1729', 'VAR-Z16'] },
    filter: { id: 'fam-filter', name: 'Passive Filter Reactors', models: ['De-tuned Filters', 'Thyristor Switching Modules'] },
    ct: { id: 'fam-ct', name: 'Current Transformers', models: ['Tape Wound BPL Type 5/1 Amp', 'Resin Cast WPL/BPL Type', '11 KV CT/PT', 'Control Transformer'] },
    protect: { id: 'fam-protect', name: 'Protection Devices', models: ['Earth To Leakage Relay', 'Motor Protection Device', 'Earth Fault Relay', 'AMF Relay'] },
    panels: { id: 'fam-panels', name: 'Panels', models: ['Real Time Power Factor Correction Panel', 'Hybrid Power Factor Correction Panel', 'LL-PFC'] },
    audit: { id: 'sol-audit', name: 'Harmonics Audit & Thermal Audit', service: true },
    ems: { id: 'sol-ems', name: 'Energy Management Systems (cloud based or local)', service: true },
    prepaid: { id: 'sol-prepaid', name: 'Prepaid Meter Management', service: true },
    apfc: { id: 'sol-apfc', name: 'Smart APFC Management', service: true }
  };
  const GOALS = {
    measure: { title: 'Measure energy use', why: 'Start with panel meters, and look at intelligent meters if you want more than a local reading.', picks: ['basic', 'smart'] },
    monitor: { title: 'Monitor remotely or across many feeders', why: 'Intelligent and smart meters feeding an energy management system are the usual place to begin.', picks: ['smart', 'ems'] },
    pf: { title: 'Correct power factor', why: 'A correction relay switches capacitor stages; a ready panel or managed APFC covers the whole job.', picks: ['pfc', 'panels', 'apfc'] },
    demand: { title: 'Control demand and log data', why: 'Demand controllers and data loggers are built for this.', picks: ['demand'] },
    harmonics: { title: 'Reduce harmonics', why: 'Find out what is in your supply first, then look at filter reactors and switching modules.', picks: ['audit', 'filter'] },
    protect: { title: 'Protect motors and equipment', why: 'The protection devices family covers leakage, earth faults, motors and generator changeover.', picks: ['protect'] },
    ct: { title: 'Step down current for metering', why: 'Current and control transformers feed your meters and relays.', picks: ['ct'] },
    prepaid: { title: 'Run prepaid metering', why: 'Prepaid meter management, with meters chosen to suit your sites.', picks: ['prepaid', 'smart'] }
  };
  const result = document.getElementById('finder-result');
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  document.querySelectorAll('input[name="goal"]').forEach((r) => {
    r.addEventListener('change', () => {
      const g = GOALS[r.value];
      const picks = g.picks.map((key) => {
        const f = FAM[key];
        const models = f.models ? '<ul class="models" role="list" aria-label="Models">' + f.models.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul>' : '<p>Service</p>';
        return '<div class="pick"><h4>' + esc(f.name) + '</h4>' + models +
          '<a href="#' + f.id + '" data-hit="' + f.id + '">' + (f.service ? 'See this service' : 'See this family') + '</a></div>';
      }).join('');
      result.innerHTML = '<p class="suggest">Suggested starting point, confirm with Trinity</p><h3>' + esc(g.title) + '</h3><p class="why">' + esc(g.why) + '</p>' + picks +
        '<a class="btn btn-ghost btn-small talk" href="#enquire" data-form="demo">Talk to Trinity about this</a>';
    });
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-hit]');
    if (!a) return;
    const el = document.getElementById(a.dataset.hit);
    if (!el) return;
    el.classList.add('is-hit');
    setTimeout(() => el.classList.remove('is-hit'), 2400);
  });

  /* Enquiry form: tabs, prefill, client-side validation. Nothing is sent. */
  const form = document.getElementById('enquiry-form');
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panel = document.getElementById('form-panel');
  const submit = document.getElementById('f-submit');
  const status = document.getElementById('form-status');
  const family = document.getElementById('f-family');
  let mode = 'demo';
  const setMode = (m, focusTab) => {
    mode = m;
    tabs.forEach((t) => {
      const on = t.dataset.mode === m;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) { panel.setAttribute('aria-labelledby', t.id); if (focusTab) t.focus(); }
    });
    form.querySelectorAll('.quote-only').forEach((el) => { el.hidden = m !== 'quote'; });
    form.querySelectorAll('.demo-only').forEach((el) => { el.hidden = m !== 'demo'; });
    submit.textContent = m === 'demo' ? 'Check demo request' : 'Check quote request';
    status.hidden = true;
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => setMode(t.dataset.mode));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      setMode(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].dataset.mode, true);
    });
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-form]');
    if (!a) return;
    setMode(a.dataset.form);
    if (a.dataset.family) {
      const opt = [...family.options].find((o) => o.value === a.dataset.family);
      if (opt) family.value = opt.value;
    }
  });

  const rules = {
    name: (v) => v ? '' : 'Enter your name.',
    company: (v) => v ? '' : 'Enter your company name.',
    email: (v) => !v ? 'Enter your email address.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email like name@company.com.'),
    phone: (v) => !v ? 'Enter a phone number.' : (v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with at least 10 digits.'),
    family: (v) => v ? '' : 'Choose a product family or service.'
  };
  const check = (name) => {
    const input = form.elements[name];
    const msg = rules[name](input.value.trim());
    const err = document.getElementById('e-' + name);
    err.textContent = msg;
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', err.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
    return !msg;
  };
  Object.keys(rules).forEach((n) => {
    form.elements[n].addEventListener('blur', () => { if (form.elements[n].hasAttribute('aria-invalid')) check(n); });
    form.elements[n].addEventListener('change', () => { if (form.elements[n].hasAttribute('aria-invalid')) check(n); });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((n) => !check(n));
    status.hidden = false;
    if (bad.length) {
      status.className = 'form-status is-error';
      status.innerHTML = '<p>' + bad.length + (bad.length === 1 ? ' field needs' : ' fields need') + ' attention. Fix the marked fields and check again.</p>';
      form.elements[bad[0]].focus();
      return;
    }
    status.className = 'form-status';
    status.innerHTML = '<p><strong>Your ' + (mode === 'demo' ? 'demo request' : 'quote request') + ' looks complete. Nothing was sent.</strong></p>' +
      '<p>This concept form is not connected to Trinity. To send it for real, email <a href="mailto:sales@trinityenergy.co.in">sales@trinityenergy.co.in</a> or call <a href="tel:+919228004452">+91-922 800 4452</a>.</p>';
    status.focus();
  });
})();
