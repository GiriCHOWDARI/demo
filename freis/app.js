/* Freis concept: menu, EN/DE toggle, portfolio filter/search, project brief wizard (client-side only). */
(function () {
  "use strict";

  var T = {
    en: {
      skip: "Skip to content", menu: "Menu", menuClose: "Close",
      "nav.portfolio": "Portfolio", "nav.process": "Process", "nav.brief": "Project brief", "nav.faq": "FAQ",
      "hero.kicker": "Individual machines & complete solutions · since 1986",
      "hero.h": "From the first sketch to commissioning.",
      "hero.lead": "Freis GmbH has been your contact partner since 1986, for individual machines and complete solutions, from conveyor systems up to fully automated welding machines.",
      "hero.cta1": "Start a project brief", "hero.cta2": "View portfolio",
      "hero.m1": "Founded", "hero.m2": "Location", "hero.m3": "Special requests", "hero.m3v": "Welcome",
      "brief.h": "Project brief", "brief.p": "Three short steps. This concept form stays in your browser: nothing is sent.",
      "w.s1": "Area", "w.s2": "Scope", "w.s3": "Contact", "w.s4": "Review",
      "w.l1": "Which areas does your project involve?", "w.l2": "What do you need?", "w.l3": "How can Freis reach you?", "w.l4": "Check your brief",
      "pf.punching": "Punching machines", "pf.handling": "Handling systems", "pf.conveyor": "Conveyor systems",
      "pf.welding": "Welding technology", "pf.linear": "Linear technology", "pf.joborder": "Job order production",
      "sc.single": "Individual machine", "sc.complete": "Complete solution", "sc.special": "Special request",
      "f.stage": "Where is the project now?", "st.sketch": "Idea / first sketch", "st.drawings": "Drawings available", "st.spec": "Specification ready",
      "f.name": "Name", "f.company": "Company", "f.email": "Email", "f.country": "Country", "f.msg": "Describe the task",
      "w.back": "Back", "w.next": "Next", "w.submit": "Send brief (sample)", "w.note": "Sample only: nothing is sent.",
      "w.doneH": "Brief noted, as a sample only.", "w.doneP": "Nothing left your browser. On a live site this would reach the Freis team.",
      "e.area": "Please choose at least one area.", "e.scope": "Please choose what you need.", "e.fields": "Please complete the highlighted fields",
      "r.area": "Areas", "r.scope": "Scope", "r.stage": "Stage", "r.contact": "Contact", "r.msg": "Task", "none": "—"
    },
    de: {
      skip: "Zum Inhalt springen", menu: "Menü", menuClose: "Schließen",
      "nav.portfolio": "Portfolio", "nav.process": "Ablauf", "nav.brief": "Projektanfrage", "nav.faq": "FAQ",
      "hero.kicker": "Einzelmaschinen & Komplettlösungen · seit 1986",
      "hero.h": "Von der ersten Skizze bis zur Inbetriebnahme.",
      "hero.lead": "Die Freis GmbH ist seit 1986 Ihr Ansprechpartner für Einzelmaschinen und Komplettlösungen, von Förderanlagen bis hin zu vollautomatischen Schweißmaschinen.",
      "hero.cta1": "Projektanfrage starten", "hero.cta2": "Portfolio ansehen",
      "hero.m1": "Gegründet", "hero.m2": "Standort", "hero.m3": "Sonderwünsche", "hero.m3v": "Willkommen",
      "brief.h": "Projektanfrage", "brief.p": "Drei kurze Schritte. Dieses Konzeptformular bleibt in Ihrem Browser: Es wird nichts gesendet.",
      "w.s1": "Bereich", "w.s2": "Umfang", "w.s3": "Kontakt", "w.s4": "Übersicht",
      "w.l1": "Welche Bereiche betrifft Ihr Projekt?", "w.l2": "Was benötigen Sie?", "w.l3": "Wie erreicht Freis Sie?", "w.l4": "Anfrage prüfen",
      "pf.punching": "Stanzmaschinen", "pf.handling": "Handhabungssysteme", "pf.conveyor": "Förderanlagen",
      "pf.welding": "Schweißtechnik", "pf.linear": "Lineartechnik", "pf.joborder": "Lohnfertigung",
      "sc.single": "Einzelmaschine", "sc.complete": "Komplettlösung", "sc.special": "Sonderwunsch",
      "f.stage": "Wo steht das Projekt?", "st.sketch": "Idee / erste Skizze", "st.drawings": "Zeichnungen vorhanden", "st.spec": "Lastenheft vorhanden",
      "f.name": "Name", "f.company": "Firma", "f.email": "E-Mail", "f.country": "Land", "f.msg": "Beschreiben Sie die Aufgabe",
      "w.back": "Zurück", "w.next": "Weiter", "w.submit": "Anfrage senden (Muster)", "w.note": "Nur ein Muster: Es wird nichts gesendet.",
      "w.doneH": "Anfrage erfasst, nur als Muster.", "w.doneP": "Es hat nichts Ihren Browser verlassen. Auf einer echten Website ginge die Anfrage an das Freis-Team.",
      "e.area": "Bitte wählen Sie mindestens einen Bereich.", "e.scope": "Bitte wählen Sie den Umfang.", "e.fields": "Bitte füllen Sie die markierten Felder aus",
      "r.area": "Bereiche", "r.scope": "Umfang", "r.stage": "Stand", "r.contact": "Kontakt", "r.msg": "Aufgabe", "none": "—"
    }
  };
  var lang = "en";
  function t(k) { return (T[lang] && T[lang][k]) || T.en[k] || k; }

  /* Menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  var label = btn.querySelector(".menu-label");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    label.textContent = open ? t("menuClose") : t("menu");
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 880px)").addEventListener("change", function () { setMenu(false); });

  /* Language toggle */
  var langBtns = document.querySelectorAll(".lang button");
  function setLang(l) {
    lang = T[l] ? l : "en";
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    langBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    label.textContent = nav.classList.contains("open") ? t("menuClose") : t("menu");
    if (current === 4) buildReview();
    try { localStorage.setItem("freis-lang", lang); } catch (e) { /* storage unavailable */ }
  }
  langBtns.forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });

  /* Portfolio filter + search */
  var rows = Array.prototype.slice.call(document.querySelectorAll("#pf-list li"));
  var seg = document.querySelectorAll(".seg button");
  var q = document.getElementById("pf-q");
  var pfStatus = document.getElementById("pf-status");
  var pfEmpty = document.getElementById("pf-empty");
  var grp = "all";
  function filterPf() {
    var s = q.value.trim().toLowerCase(), n = 0;
    rows.forEach(function (li) {
      var ok = (grp === "all" || li.dataset.grp === grp) && (!s || li.textContent.toLowerCase().indexOf(s) !== -1);
      li.hidden = !ok; if (ok) n++;
    });
    pfStatus.textContent = n + " / " + rows.length + " areas";
    pfEmpty.hidden = n > 0;
  }
  seg.forEach(function (b) {
    b.addEventListener("click", function () {
      grp = b.dataset.grp;
      seg.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      filterPf();
    });
  });
  q.addEventListener("input", filterPf);

  /* Wizard */
  var form = document.getElementById("wizard");
  var steps = Array.prototype.slice.call(form.querySelectorAll(".step"));
  var stepper = form.querySelectorAll(".steps li");
  var back = document.getElementById("w-back");
  var next = document.getElementById("w-next");
  var submit = document.getElementById("w-submit");
  var msg = form.querySelector(".form-msg");
  var done = form.querySelector(".done");
  var review = document.getElementById("review");
  var current = 1;

  function syncPicks() {
    var chosen = {};
    form.querySelectorAll('input[name="area"]').forEach(function (c) { chosen[c.value] = c.checked; });
    document.querySelectorAll(".pick").forEach(function (p) {
      var on = !!chosen[p.dataset.key];
      p.setAttribute("aria-pressed", String(on));
      p.textContent = on ? "In brief ✓" : "Add to brief";
    });
  }
  document.querySelectorAll(".pick").forEach(function (p) {
    p.addEventListener("click", function () {
      var c = form.querySelector('input[name="area"][value="' + p.dataset.key + '"]');
      c.checked = !c.checked;
      syncPicks();
      pfStatus.textContent = (c.checked ? "Added to" : "Removed from") + " project brief: " + p.closest("li").querySelector("h3").textContent;
    });
  });
  form.addEventListener("change", function (e) { if (e.target.name === "area") syncPicks(); });

  function show(n) {
    current = n;
    steps.forEach(function (s) { s.hidden = Number(s.dataset.step) !== n; });
    stepper.forEach(function (li, i) {
      li.classList.toggle("on", i + 1 === n);
      li.classList.toggle("ok", i + 1 < n);
      if (i + 1 === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    back.hidden = n === 1;
    next.hidden = n === 4;
    submit.hidden = n !== 4;
    msg.hidden = true;
    if (n > 1) done.hidden = true;
    if (n === 4) buildReview();
  }
  function fail(text, el) { msg.hidden = false; msg.textContent = text; if (el) el.focus(); return false; }
  function validate(n) {
    if (n === 1) {
      var any = form.querySelectorAll('input[name="area"]:checked').length;
      return any ? true : fail(t("e.area"), form.querySelector('input[name="area"]'));
    }
    if (n === 2) {
      return form.querySelector('input[name="scope"]:checked') ? true : fail(t("e.scope"), form.querySelector('input[name="scope"]'));
    }
    if (n === 3) {
      var bad = [];
      steps[2].querySelectorAll("input, textarea").forEach(function (el) {
        var inv = !el.checkValidity();
        el.setAttribute("aria-invalid", String(inv));
        if (inv) bad.push(el);
      });
      return bad.length ? fail(t("e.fields") + " (" + bad.length + ").", bad[0]) : true;
    }
    return true;
  }
  function row(k, v) {
    var d = document.createElement("div");
    var dt = document.createElement("dt"); dt.textContent = t(k);
    var dd = document.createElement("dd"); dd.textContent = v || t("none");
    d.appendChild(dt); d.appendChild(dd); review.appendChild(d);
  }
  function buildReview() {
    var f = form.elements;
    review.innerHTML = "";
    var areas = Array.prototype.map.call(form.querySelectorAll('input[name="area"]:checked'), function (c) { return t("pf." + c.value); });
    var sc = form.querySelector('input[name="scope"]:checked');
    row("r.area", areas.join(", "));
    row("r.scope", sc ? t("sc." + sc.value) : "");
    row("r.stage", t("st." + f.stage.value));
    row("r.contact", [f.name.value, f.company.value, f.email.value, f.country.value].filter(Boolean).join("\n"));
    row("r.msg", f.msg.value);
  }
  next.addEventListener("click", function () {
    if (!validate(current)) return;
    show(current + 1);
    var first = steps[current - 1].querySelector("input, select, textarea") || steps[current - 1];
    if (first.focus) first.focus({ preventScroll: true });
  });
  back.addEventListener("click", function () { show(current - 1); });
  form.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true" && e.target.checkValidity()) e.target.setAttribute("aria-invalid", "false"); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (current !== 4) { next.click(); return; }
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    syncPicks();
    show(1);
    done.hidden = false;
    done.focus();
  });

  /* Init */
  var saved = "en";
  try { saved = localStorage.getItem("freis-lang") || "en"; } catch (e) { /* storage unavailable */ }
  filterPf();
  show(1);
  setLang(saved);
})();
