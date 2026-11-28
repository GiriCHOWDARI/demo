(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header: compact on scroll, mobile menu ---------- */
  var header = $(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuBtn = $(".menu-btn");
  var nav = $("#nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }
  menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !header.contains(e.target)) setMenu(false);
  });

  /* ---------- scroll spy ---------- */
  var navLinks = $$('#nav a[href^="#"]');
  var targets = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  function spy() {
    var y = window.scrollY + window.innerHeight * 0.3;
    var current = null;
    targets.forEach(function (t) { if (t.offsetTop <= y) current = t.id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = targets[targets.length - 1].id;
    navLinks.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + current;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  window.addEventListener("resize", spy);
  spy();

  /* ---------- tabs ---------- */
  var tabs = $$('[role="tab"]');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") n = tabs[0];
      else if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  selectTab(tabs[0]);
  $$("[data-open-tab]").forEach(function (a) {
    a.addEventListener("click", function () { selectTab(document.getElementById(a.getAttribute("data-open-tab"))); });
  });

  /* ---------- stearic acid grade comparator ---------- */
  var GRADES = ["JOCOS", "JOTEX", "JOSTRIC SPECIAL", "JOSTRIC", "JOCIL 9", "JOMEL", "RUBBER GRADE RG", "ECONOMY"];
  var PARAMS = [
    { k: "Acid value", u: "min", v: [195, 208, 199, 199, 198, 198, 190, 180], better: "high" },
    { k: "Saponification value", u: "min", v: [196, 209, 200, 200, 199, 199, 195, 185], better: "high" },
    { k: "Iodine value", u: "max", v: [3, 1, 2, 3, 6, 7, 9, 12], better: "low" },
    { k: "Titre", u: "°C", v: ["66 min", "54–57", "62–66", "58–64", "54–62", "54–60", "54–62", "54–62"] },
    { k: "Ash content", u: "% max", v: [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1] }
  ];
  var MAX = 3;
  var selected = [0, 3, 7];
  var chipsEl = $("#cmp-chips");
  var countEl = $("#cmp-count");
  var outEl = $("#cmp-out");
  var gradeTable = $("#grade-table");

  GRADES.forEach(function (g, i) {
    var lab = document.createElement("label");
    lab.className = "chk";
    lab.innerHTML = '<input type="checkbox" value="' + i + '"><span>' + g + "</span>";
    chipsEl.appendChild(lab);
  });
  var boxes = $$("input", chipsEl);
  boxes.forEach(function (b) {
    b.addEventListener("change", function () {
      var i = +b.value;
      if (b.checked) { if (selected.length < MAX) selected.push(i); else b.checked = false; }
      else selected = selected.filter(function (x) { return x !== i; });
      renderCmp();
    });
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function renderCmp() {
    selected.sort(function (a, b) { return a - b; });
    boxes.forEach(function (b) {
      var on = selected.indexOf(+b.value) > -1;
      b.checked = on;
      b.disabled = !on && selected.length >= MAX;
    });
    countEl.textContent = selected.length + " of " + MAX + " selected" + (selected.length >= MAX ? " — clear one to pick another" : "");
    $$("[data-g]", gradeTable).forEach(function (c) { c.classList.toggle("is-sel", selected.indexOf(+c.getAttribute("data-g")) > -1); });

    if (selected.length < 2) {
      outEl.innerHTML = '<p class="note">Select at least two grades to compare.</p>';
      return;
    }
    var h = '<div class="table-scroll" style="margin:0"><table class="cmp-table"><colgroup><col class="c-param">';
    selected.forEach(function () { h += "<col>"; });
    h += '</colgroup><thead><tr><th scope="col">Parameter</th>';
    selected.forEach(function (i) { h += '<th scope="col">' + esc(GRADES[i]) + "</th>"; });
    h += "</tr></thead><tbody>";
    PARAMS.forEach(function (p) {
      var vals = selected.map(function (i) { return p.v[i]; });
      var differs = vals.some(function (v) { return String(v) !== String(vals[0]); });
      var numeric = typeof p.v[0] === "number";
      var lead = null;
      if (differs && p.better) {
        lead = p.better === "high" ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
      }
      var lo = numeric ? Math.min.apply(null, p.v) : 0, hi = numeric ? Math.max.apply(null, p.v) : 0;
      h += '<tr class="' + (differs ? "differs" : "same") + '"><th scope="row">' + esc(p.k) + "<small>" + esc(p.u) + "</small></th>";
      vals.forEach(function (v) {
        var isLead = lead !== null && v === lead;
        h += "<td" + (isLead ? ' class="lead"' : "") + ">" + esc(v);
        if (numeric && hi > lo) {
          var pct = 12 + Math.round(((v - lo) / (hi - lo)) * 88);
          h += '<span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:' + pct + '%"></span></span>';
        }
        h += "</td>";
      });
      h += "</tr>";
    });
    h += "</tbody></table></div>";
    h += '<p class="cmp-legend">Bold values lead their row: highest acid and saponification minimums, lowest iodine maximum (more saturated). Bars show position across all eight grades.</p>';
    outEl.innerHTML = h;
  }
  renderCmp();

  /* ---------- process schematic ---------- */
  var STAGES = {
    split: { k: "Stage 01", t: "Fat splitting", b: "The High Pressure Fat Splitting Plant splits oils and fats into fatty acids and sweet water. The plant can process different oils at a time.", tech: "Gianazza · Sulzer · CMB (plant-wide)", flow: ["1"] },
    fract: { k: "Stage 02", t: "Fractionation", b: "The Fatty Acid Fractionation Plant separates fatty acid fractions — palmitic and stearic — for fractionated products.", tech: "Sulzer technology", flow: ["1", "2"] },
    distil: { k: "Stage 03", t: "Distillation", b: "Distilled fatty acids from coconut, palm kernel and rice bran oils — DCNFA and DHRBFA grades for soap, speciality chemicals and greases.", tech: "Gianazza · Sulzer · CMB (plant-wide)", flow: ["2", "3"] },
    flake: { k: "Stage 04", t: "Flaking", b: "Stearic acid is finished as free-flowing flakes across eight standard grades, high-purity 90% min and customer-specific grades.", tech: "Gianazza · Sulzer · CMB (plant-wide)", flow: ["3"] },
    sweet: { k: "Side stream", t: "Sweet water & glycerine", b: "The Sweet Water Evaporation Plant recovers glycerine, a by-product of fatty acid manufacture, refined to CP and IW grades.", tech: "Sweet Water Evaporation Plant", flow: [] },
    dcs: { k: "Control layer", t: "DeltaV DCS by Emerson", b: "Fully automated, centralised control across the plant on Emerson's DeltaV distributed control system, with remote calibration and diagnostics of field instruments.", tech: "Foundation Fieldbus · HART instruments", flow: ["1", "2", "3"] }
  };
  var svg = $(".schematic");
  var nodes = $$(".node", svg);
  var stageBtns = $$(".stage-list button");
  var coK = $("#co-k"), coT = $("#co-title"), coB = $("#co-body"), coTech = $("#co-tech");
  var current = "split";
  function showStage(id) {
    var s = STAGES[id]; if (!s) return;
    coK.textContent = s.k; coT.textContent = s.t; coB.textContent = s.b; coTech.textContent = s.tech;
    nodes.forEach(function (n) { n.classList.toggle("is-active", n.getAttribute("data-stage") === id); n.setAttribute("aria-pressed", String(n.getAttribute("data-stage") === id)); });
    stageBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-stage") === id)); });
    $$(".pipe[data-link]", svg).forEach(function (p) { p.classList.toggle("is-flow", s.flow.indexOf(p.getAttribute("data-link")) > -1); });
    svg.classList.toggle("dcs-on", id === "dcs");
  }
  nodes.forEach(function (n) {
    var id = n.getAttribute("data-stage");
    n.addEventListener("mouseenter", function () { showStage(id); });
    n.addEventListener("mouseleave", function () { showStage(current); });
    n.addEventListener("focus", function () { current = id; showStage(id); });
    n.addEventListener("click", function () { current = id; showStage(id); });
    n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); current = id; showStage(id); } });
  });
  stageBtns.forEach(function (b) { b.addEventListener("click", function () { current = b.getAttribute("data-stage"); showStage(current); }); });
  showStage(current);

  /* ---------- applications filter ---------- */
  var IND_NAMES = {};
  var chips = $$("#industry-filter .chip");
  chips.forEach(function (c) { IND_NAMES[c.getAttribute("data-ind")] = c.textContent; });
  var cards = $$(".app-card");
  var resultEl = $("#filter-result");
  var textilesNote = $("#textiles-note");
  function filterInd(ind) {
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-ind") === ind)); });
    var names = [];
    cards.forEach(function (card) {
      var list = (card.getAttribute("data-ind") || "").split(" ");
      var match = ind !== "all" && list.indexOf(ind) > -1;
      card.classList.toggle("is-match", match);
      card.classList.toggle("is-dim", ind !== "all" && !match);
      if (match) names.push($("h3", card).textContent);
    });
    textilesNote.hidden = ind !== "textiles";
    if (ind === "all") resultEl.textContent = "Showing all product lines.";
    else if (!names.length) resultEl.textContent = IND_NAMES[ind] + ": no listed product line — enquire with your specification.";
    else resultEl.textContent = IND_NAMES[ind] + ": " + names.join(", ") + ".";
  }
  chips.forEach(function (c) { c.addEventListener("click", function () { filterInd(c.getAttribute("data-ind")); }); });

  /* ---------- enquiry form ---------- */
  var GRADE_OPTS = {
    "Stearic Acid": GRADES.concat(["High purity 90% min", "Customer-specific grade"]),
    "Distilled Fatty Acids": ["DHRBFA — hydrogenated rice bran", "DCNFA — coconut / palm kernel", "Palmitic acid (fractionated)", "Fractionated stearic acid"],
    "Refined Glycerine": ["CP — Chemically Pure", "IW — Industrial White"],
    "Soap Noodles": ["Premium", "Regular", "Economy", "Translucent"],
    "Toilet soap — contract manufacturing": []
  };
  var form = $("#enquiry-form");
  var fProduct = $("#f-product"), fGrade = $("#f-grade");
  function fillGrades() {
    var opts = GRADE_OPTS[fProduct.value];
    fGrade.innerHTML = "";
    if (!opts) { fGrade.innerHTML = '<option value="">Select a product first</option>'; fGrade.disabled = true; return; }
    if (!opts.length) { fGrade.innerHTML = '<option value="">Not applicable — describe brand in notes</option>'; fGrade.disabled = true; return; }
    fGrade.disabled = false;
    fGrade.appendChild(new Option("Any / to be advised", ""));
    opts.forEach(function (o) { fGrade.appendChild(new Option(o, o)); });
  }
  fProduct.addEventListener("change", function () { fillGrades(); validateField(fProduct); });

  $$("[data-preset]").forEach(function (a) {
    a.addEventListener("click", function () { fProduct.value = "Toilet soap — contract manufacturing"; fillGrades(); });
  });
  var rules = {
    "f-product": function (el) { return el.value ? "" : "Choose a product."; },
    "f-qty": function (el) { var n = parseFloat(el.value); return el.value && n > 0 ? "" : "Enter a quantity greater than zero."; },
    "f-name": function (el) { return el.value.trim().length > 1 ? "" : "Enter your name."; },
    "f-company": function (el) { return el.value.trim().length > 1 ? "" : "Enter your company."; },
    "f-email": function (el) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) ? "" : "Enter a valid email address."; }
  };
  function validateField(el) {
    var fn = rules[el.id]; if (!fn) return true;
    var msg = fn(el);
    var err = document.getElementById("e-" + el.id.slice(2));
    if (err) err.textContent = msg;
    if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    return !msg;
  }
  Object.keys(rules).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener("blur", function () { if (el.value) validateField(el); });
    el.addEventListener("input", function () { if (el.getAttribute("aria-invalid")) validateField(el); });
  });

  var confirmBox = $("#confirm"), confirmText = $("#confirm-text"), mailLink = $("#mailto-link");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      if (!validateField(el) && !firstBad) firstBad = el;
    });
    if (firstBad) { firstBad.focus(); return; }
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var product = v("f-product"), grade = fGrade.disabled ? "" : v("f-grade");
    var qty = v("f-qty") + " " + v("f-unit");
    var subject = "Enquiry: " + product + (grade ? " — " + grade : "");
    var lines = [
      "Dear Jocil team,", "",
      "Please share availability and a quotation for:", "",
      "Product: " + product,
      "Grade: " + (grade || "To be advised"),
      "Quantity: " + qty,
      "Delivery city: " + (v("f-city") || "—"), "",
      "Application / notes: " + (v("f-msg") || "—"), "",
      "Name: " + v("f-name"),
      "Company: " + v("f-company"),
      "Email: " + v("f-email"),
      "Phone: " + (v("f-phone") || "—")
    ];
    var href = "mailto:jocil@jocil.net?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    mailLink.setAttribute("href", href);
    confirmText.textContent = product + (grade ? " · " + grade : "") + " · " + qty + ". Your email app opens with this enquiry addressed to jocil@jocil.net — review and press send. Nothing has been sent yet.";
    confirmBox.hidden = false;
    confirmBox.focus();
  });
  $("#edit-again").addEventListener("click", function () { confirmBox.hidden = true; fProduct.focus(); });

  /* ---------- about dialog ---------- */
  var dlg = $("#about-dialog");
  $("#about-open").addEventListener("click", function () {
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
})();
