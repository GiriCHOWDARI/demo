/* J B Gury concept: menu, EN/ES toggle, catalog filter, sample-only RFQ form. */
(function () {
  "use strict";

  var dict = {
    en: {
      skip: "Skip to content",
      strip: "Independent redesign concept. Not the official J B Gury website.",
      menu: "Menu",
      "nav.products": "Products", "nav.why": "Why Gury", "nav.about": "About", "nav.faq": "FAQ", "nav.rfq": "Parts RFQ",
      "hero.eyebrow": "St. Louis, Missouri · Torreón, Coahuila",
      "hero.title": "Cutting machinery and blades, built by one family for 130+ years.",
      "hero.lede": "J B Gury Manufacturing is a fourth-generation, family-run maker of industrial cutting machinery and blades, with Gury de Mexico serving customers from Torreón.",
      "hero.cta1": "Request parts quote", "hero.cta2": "Browse products",
      "hero.seal": "years · 4th generation",
      "facts.1": "years family-run", "facts.2": "generation", "facts.3": "locations: St. Louis & Torreón",
      "form.eyebrow": "Parts RFQ",
      "form.title": "Request a parts quote",
      "form.intro": "Tell us the machine and the part. This concept form does not send anything; it shows how the request could work.",
      "form.tick1": "Machine details first, so the right part is quoted",
      "form.tick2": "Available in English and Spanish",
      "form.name": "Full name", "form.company": "Company", "form.email": "Email", "form.country": "Country",
      "form.us": "United States", "form.mx": "Mexico", "form.other": "Other",
      "form.machine": "Machine model / serial (if known)", "form.part": "Part needed", "form.qty": "Quantity", "form.notes": "Notes",
      "form.submit": "Send RFQ (sample)", "form.fine": "Sample only: nothing leaves this page.",
      "form.req": "This field is required.", "form.emailErr": "Enter a valid email address.",
      "form.okTitle": "Thanks, this was a sample.",
      "form.okBody": "In the real site, the Gury parts team would receive your request. Nothing was sent from this concept."
    },
    es: {
      skip: "Saltar al contenido",
      strip: "Concepto de rediseño independiente. No es el sitio oficial de J B Gury.",
      menu: "Menú",
      "nav.products": "Productos", "nav.why": "Por qué Gury", "nav.about": "Nosotros", "nav.faq": "Preguntas", "nav.rfq": "Cotizar refacciones",
      "hero.eyebrow": "St. Louis, Misuri · Torreón, Coahuila",
      "hero.title": "Maquinaria de corte y cuchillas, hechas por una familia durante más de 130 años.",
      "hero.lede": "J B Gury Manufacturing es un fabricante familiar, en su cuarta generación, de maquinaria de corte industrial y cuchillas, con Gury de México atendiendo clientes desde Torreón.",
      "hero.cta1": "Cotizar refacciones", "hero.cta2": "Ver productos",
      "hero.seal": "años · 4ª generación",
      "facts.1": "años como empresa familiar", "facts.2": "generación", "facts.3": "sedes: St. Louis y Torreón",
      "form.eyebrow": "Cotización de refacciones",
      "form.title": "Solicite una cotización de refacciones",
      "form.intro": "Indíquenos la máquina y la pieza. Este formulario de concepto no envía nada; muestra cómo podría funcionar la solicitud.",
      "form.tick1": "Primero los datos de la máquina, para cotizar la pieza correcta",
      "form.tick2": "Disponible en inglés y español",
      "form.name": "Nombre completo", "form.company": "Empresa", "form.email": "Correo electrónico", "form.country": "País",
      "form.us": "Estados Unidos", "form.mx": "México", "form.other": "Otro",
      "form.machine": "Modelo / número de serie de la máquina (si lo conoce)", "form.part": "Pieza requerida", "form.qty": "Cantidad", "form.notes": "Notas",
      "form.submit": "Enviar cotización (muestra)", "form.fine": "Solo muestra: nada sale de esta página.",
      "form.req": "Este campo es obligatorio.", "form.emailErr": "Escriba un correo electrónico válido.",
      "form.okTitle": "Gracias, esto fue una muestra.",
      "form.okBody": "En el sitio real, el equipo de refacciones de Gury recibiría su solicitud. Este concepto no envió nada."
    }
  };

  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }

  /* Language toggle */
  var langBtns = document.querySelectorAll(".lang-btn");
  function setLang(lang) {
    if (!dict[lang]) lang = "en";
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var t = dict[lang][el.getAttribute("data-i18n")];
      if (t) el.textContent = t;
    });
    langBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    store("gury-lang", lang);
  }
  langBtns.forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
  setLang(store("gury-lang") || "en");

  /* Mobile menu */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* Catalog filter + search */
  var chips = document.querySelectorAll(".chip");
  var items = Array.prototype.slice.call(document.querySelectorAll(".product"));
  var search = document.getElementById("product-search");
  var countEl = document.getElementById("result-count");
  var empty = document.getElementById("empty-state");
  var active = "all";

  document.querySelectorAll("[data-count]").forEach(function (el) {
    var k = el.dataset.count;
    el.textContent = "(" + items.filter(function (i) { return k === "all" || i.dataset.type === k; }).length + ")";
  });

  function apply() {
    var q = search.value.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (i) {
      var ok = (active === "all" || i.dataset.type === active) && (!q || i.dataset.name.indexOf(q) !== -1 || i.textContent.toLowerCase().indexOf(q) !== -1);
      i.hidden = !ok;
      if (ok) shown++;
    });
    countEl.textContent = "Showing " + shown + " of " + items.length + " sample products";
    empty.hidden = shown !== 0;
  }
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      active = c.dataset.filter;
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      apply();
    });
  });
  search.addEventListener("input", apply);
  apply();

  /* RFQ form: client-side only */
  var form = document.getElementById("rfq-form");
  var confirmBox = document.getElementById("rfq-confirm");
  function check(input) {
    var err = input.parentElement.querySelector(".error");
    var bad = !input.checkValidity();
    input.setAttribute("aria-invalid", String(bad));
    if (err) {
      err.hidden = !bad;
      if (!err.id) err.id = input.id + "-err";
      if (bad) input.setAttribute("aria-describedby", err.id); else input.removeAttribute("aria-describedby");
    }
    return !bad;
  }
  form.querySelectorAll("[required]").forEach(function (i) {
    i.addEventListener("blur", function () { check(i); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    form.querySelectorAll("[required]").forEach(function (i) { if (!check(i) && !firstBad) firstBad = i; });
    if (firstBad) { firstBad.focus(); confirmBox.hidden = true; return; }
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach(function (i) { i.removeAttribute("aria-invalid"); });
    confirmBox.hidden = false;
    confirmBox.focus();
  });
})();
