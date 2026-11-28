/* Sakhi Engineers redesign concept: catalogue, detail drawer, quote list.
   All size and pressure-class figures below are SAMPLE values written for the concept. */
(function () {
  "use strict";

  var SIZES = [15, 25, 50, 100, 200, 300, 600];
  var SIZE_LABEL = { 15: "15 mm (1/2 in)", 25: "25 mm (1 in)", 50: "50 mm (2 in)", 100: "100 mm (4 in)", 200: "200 mm (8 in)", 300: "300 mm (12 in)", 600: "600 mm (24 in)" };

  // Descriptions explain what each valve type does in general terms; they are not company claims.
  var PRODUCTS = [
    { id: "gate", name: "Gate Valve", type: "Gate", art: "gate",
      desc: "A gate valve opens or shuts the line by lifting a wedge or gate clear of the flow path. It is used for on/off isolation rather than throttling.",
      sizes: [50, 600], classes: [150, 300, 600] },
    { id: "globe", name: "Globe Valve", type: "Globe", art: "globe",
      desc: "A globe valve moves a disc against a seat inside a rounded body, which makes it suited to regulating and throttling flow.",
      sizes: [15, 300], classes: [150, 300, 600, 800] },
    { id: "check", name: "Check Valve", type: "Check", art: "check",
      desc: "A check valve lets the medium pass in one direction and closes on its own when flow reverses, protecting pumps and lines from backflow.",
      sizes: [15, 600], classes: [150, 300, 600] },
    { id: "ball", name: "Ball Valve", type: "Ball", art: "ball",
      desc: "A ball valve turns a bored ball a quarter turn to open or close, giving quick shut-off with a short handle movement.",
      sizes: [15, 200], classes: [150, 300, 800] },
    { id: "butterfly", name: "Butterfly Valve", type: "Butterfly", art: "butterfly",
      desc: "A butterfly valve rotates a disc on a shaft across the pipe bore. Its slim body makes it a common choice for larger line sizes.",
      sizes: [50, 600], classes: [150] },
    { id: "ceramic-ball", name: "Ceramic Ball Valve", type: "Ceramic ball", art: "ceramic",
      desc: "A ceramic ball valve uses ceramic trim in a quarter-turn ball design, typically chosen for abrasive or corrosive service.",
      sizes: [15, 200], classes: [150, 300] },
    { id: "cast-steel", name: "Cast Steel Valves", type: "Cast steel", art: "caststeel",
      desc: "Valves with cast steel bodies, typically specified for higher pressure and temperature duties in process lines.",
      sizes: [50, 300], classes: [150, 300, 600] }
  ];

  var DOWNLOADS = [
    { name: "Company catalogue", meta: "Full valve range. Sample entry, file not available in this concept." },
    { name: "Gate, globe and check valves datasheet", meta: "Sample entry, file not available in this concept." },
    { name: "Ball and ceramic ball valves datasheet", meta: "Sample entry, file not available in this concept." },
    { name: "Butterfly valves datasheet", meta: "Sample entry, file not available in this concept." },
    { name: "Cast steel valves datasheet", meta: "Sample entry, file not available in this concept." }
  ];

  /* ---------- SVG illustrations ---------- */
  var S = 'stroke="var(--ink)" stroke-width="3"';
  function pipe() {
    return '<rect x="0" y="120" width="320" height="50" fill="var(--pipe)"/>' +
      '<line x1="0" y1="120" x2="320" y2="120" ' + S + '/><line x1="0" y1="170" x2="320" y2="170" ' + S + '/>' +
      '<rect x="78" y="106" width="14" height="78" fill="var(--steel)" ' + S + '/>' +
      '<rect x="228" y="106" width="14" height="78" fill="var(--steel)" ' + S + '/>';
  }
  function wheel(cy) {
    return '<ellipse cx="160" cy="' + cy + '" rx="46" ry="9" fill="none" stroke="var(--handwheel)" stroke-width="6"/>' +
      '<line x1="116" y1="' + cy + '" x2="204" y2="' + cy + '" stroke="var(--handwheel)" stroke-width="4"/>' +
      '<circle cx="160" cy="' + cy + '" r="6" fill="var(--ink)"/>';
  }
  function lever() {
    return '<rect x="156" y="70" width="8" height="40" fill="var(--ink)"/>' +
      '<path d="M156 72 H262 a6 6 0 0 1 0 12 H156 Z" fill="var(--handwheel)" ' + S + '/>';
  }
  var ART = {
    gate: function () {
      return pipe() + '<rect x="92" y="112" width="136" height="66" fill="var(--body)" ' + S + '/>' +
        '<path d="M128 112 V72 H192 V112" fill="var(--body)" ' + S + '/>' +
        '<rect x="118" y="62" width="84" height="12" fill="var(--steel)" ' + S + '/>' +
        '<rect x="157" y="22" width="6" height="40" fill="var(--ink)"/>' +
        '<path d="M144 78 H176 L172 124 H148 Z" fill="var(--handwheel)" ' + S + '/>' + wheel(26);
    },
    globe: function () {
      return pipe() + '<ellipse cx="160" cy="145" rx="72" ry="46" fill="var(--body)" ' + S + '/>' +
        '<path d="M110 160 Q160 120 210 160" fill="none" ' + S + '/>' +
        '<path d="M134 102 V74 H186 V102" fill="var(--body)" ' + S + '/>' +
        '<rect x="157" y="28" width="6" height="46" fill="var(--ink)"/>' +
        '<rect x="146" y="118" width="28" height="10" fill="var(--handwheel)" ' + S + '/>' + wheel(30);
    },
    check: function () {
      return pipe() + '<path d="M92 112 H228 V178 H92 Z" fill="var(--body)" ' + S + '/>' +
        '<path d="M120 112 Q160 76 200 112" fill="var(--steel)" ' + S + '/>' +
        '<line x1="150" y1="118" x2="176" y2="168" stroke="var(--handwheel)" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="150" cy="118" r="5" fill="var(--ink)"/>' +
        '<path d="M108 212 h104 l-12 -9 M212 212 l-12 9" fill="none" stroke="var(--signal)" stroke-width="4" stroke-linecap="round"/>';
    },
    ball: function () {
      return pipe() + '<rect x="92" y="108" width="136" height="74" rx="10" fill="var(--body)" ' + S + '/>' +
        '<circle cx="160" cy="145" r="30" fill="var(--steel)" ' + S + '/>' +
        '<rect x="132" y="135" width="56" height="20" fill="var(--pipe)" ' + S + '/>' +
        '<rect x="150" y="96" width="20" height="14" fill="var(--steel)" ' + S + '/>' + lever();
    },
    butterfly: function () {
      return pipe() + '<rect x="128" y="96" width="64" height="98" rx="6" fill="var(--body)" ' + S + '/>' +
        '<ellipse cx="160" cy="145" rx="9" ry="30" fill="var(--handwheel)" ' + S + ' transform="rotate(35 160 145)"/>' +
        '<rect x="157" y="76" width="6" height="22" fill="var(--ink)"/>' +
        '<path d="M156 70 H262 a6 6 0 0 1 0 12 H156 Z" fill="var(--steel)" ' + S + '/>';
    },
    ceramic: function () {
      return pipe() + '<rect x="92" y="108" width="136" height="74" rx="10" fill="var(--body)" ' + S + '/>' +
        '<circle cx="160" cy="145" r="30" fill="var(--surface)" ' + S + '/>' +
        '<circle cx="160" cy="145" r="22" fill="none" stroke="var(--signal)" stroke-width="2" stroke-dasharray="4 4"/>' +
        '<rect x="134" y="137" width="52" height="16" fill="var(--pipe)" ' + S + '/>' +
        '<rect x="150" y="96" width="20" height="14" fill="var(--steel)" ' + S + '/>' + lever();
    },
    caststeel: function () {
      return pipe() + '<path d="M92 108 H228 V182 H92 Z" fill="var(--steel)" ' + S + '/>' +
        '<path d="M122 108 V66 H198 V108" fill="var(--steel)" ' + S + '/>' +
        '<rect x="110" y="56" width="100" height="14" fill="var(--body)" ' + S + '/>' +
        '<g fill="var(--ink)"><circle cx="120" cy="63" r="3"/><circle cx="140" cy="63" r="3"/><circle cx="180" cy="63" r="3"/><circle cx="200" cy="63" r="3"/></g>' +
        '<rect x="157" y="22" width="6" height="34" fill="var(--ink)"/>' + wheel(26);
    }
  };
  function svgFor(p) {
    return '<svg viewBox="0 0 320 230" role="img" aria-label="Line illustration of a ' + p.name.toLowerCase() + '">' + ART[p.art]() + '</svg>';
  }

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sizesOf(p) { return SIZES.filter(function (s) { return s >= p.sizes[0] && s <= p.sizes[1]; }); }
  function byId(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; }
  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null"); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { return null; }
  }

  /* ---------- nav ---------- */
  var toggle = $(".nav-toggle"), nav = $("#site-nav");
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$("#site-nav a").forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }); });

  /* ---------- catalogue ---------- */
  var state = { type: "", size: "", cls: "" };
  var chipWrap = $("#type-chips");
  var types = [{ v: "", l: "All types" }].concat(PRODUCTS.map(function (p) { return { v: p.type, l: p.type }; }));
  chipWrap.innerHTML = types.map(function (t) {
    return '<button type="button" class="chip" data-type="' + esc(t.v) + '" aria-pressed="' + (t.v === "" ? "true" : "false") + '">' + esc(t.l) + "</button>";
  }).join("");
  chipWrap.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    state.type = b.getAttribute("data-type");
    $$(".chip", chipWrap).forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
    render();
  });
  $("#filter-size").addEventListener("change", function (e) { state.size = e.target.value; render(); });
  $("#filter-class").addEventListener("change", function (e) { state.cls = e.target.value; render(); });
  function reset() {
    state = { type: "", size: "", cls: "" };
    $("#filter-size").value = ""; $("#filter-class").value = "";
    $$(".chip", chipWrap).forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-type") === "")); });
    render();
  }
  $("#filter-reset").addEventListener("click", reset);
  $("#empty-reset").addEventListener("click", reset);

  function matches(p) {
    if (state.type && p.type !== state.type) return false;
    if (state.size) { var s = +state.size; if (s < p.sizes[0] || s > p.sizes[1]) return false; }
    if (state.cls && p.classes.indexOf(+state.cls) === -1) return false;
    return true;
  }
  function render() {
    var list = PRODUCTS.filter(matches);
    $("#product-grid").innerHTML = list.map(function (p) {
      return '<li><article class="plate" aria-labelledby="t-' + p.id + '">' +
        '<div class="plate-art">' + svgFor(p) + "</div>" +
        '<div class="plate-body"><h3 id="t-' + p.id + '">' + esc(p.name) + "</h3>" +
        "<p>" + esc(p.desc) + "</p>" +
        '<dl class="spec-row"><dt>Sizes<span class="tag-sample">sample</span></dt><dd>' + SIZE_LABEL[p.sizes[0]].split(" (")[0] + " to " + SIZE_LABEL[p.sizes[1]].split(" (")[0] + "</dd>" +
        '<dt>Classes<span class="tag-sample">sample</span></dt><dd>' + p.classes.join(", ") + "</dd></dl>" +
        '<div class="plate-actions"><button type="button" class="btn btn-small btn-ghost" data-detail="' + p.id + '">View details</button>' +
        '<button type="button" class="btn btn-small btn-primary" data-quick="' + p.id + '">Add to quote</button></div>' +
        "</div></article></li>";
    }).join("");
    $("#empty-state").hidden = list.length > 0;
    $("#results-count").textContent = list.length === PRODUCTS.length ? "Showing all 7 valve types" : "Showing " + list.length + " of 7 valve types";
  }
  render();

  $("#product-grid").addEventListener("click", function (e) {
    var d = e.target.closest("[data-detail]"), q = e.target.closest("[data-quick]");
    if (d) openDetail(byId(d.getAttribute("data-detail")), d);
    if (q) {
      var p = byId(q.getAttribute("data-quick"));
      var size = state.size && sizesOf(p).indexOf(+state.size) > -1 ? +state.size : sizesOf(p)[0];
      var cls = state.cls && p.classes.indexOf(+state.cls) > -1 ? +state.cls : p.classes[0];
      addItem(p.id, size, cls, 1);
    }
  });

  /* ---------- dialogs ---------- */
  var lastTrigger = null;
  function openDialog(dlg, trigger) {
    lastTrigger = trigger || document.activeElement;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    document.body.style.overflow = "hidden";
  }
  function closeDialog(dlg) {
    if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
  }
  $$("dialog.drawer").forEach(function (dlg) {
    dlg.addEventListener("close", function () {
      document.body.style.overflow = "";
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) closeDialog(dlg);
      if (e.target.closest("[data-close]")) closeDialog(dlg);
    });
  });

  var pd = $("#product-drawer");
  function openDetail(p, trigger) {
    $("#pd-title").textContent = p.name;
    var sizes = sizesOf(p);
    $("#pd-body").innerHTML =
      '<div class="pd-art">' + svgFor(p) + "</div>" +
      '<p class="pd-desc">' + esc(p.desc) + "</p>" +
      '<p class="sample-note small" role="note"><strong>Sample specification.</strong> The figures in this table are placeholders for the concept, not Sakhi Engineers data.</p>' +
      '<table class="pd-table"><caption>Specification (sample)</caption><tbody>' +
      "<tr><th scope=\"row\">Size range</th><td>" + SIZE_LABEL[p.sizes[0]] + " to " + SIZE_LABEL[p.sizes[1]] + "</td></tr>" +
      "<tr><th scope=\"row\">Pressure classes</th><td>" + p.classes.map(function (c) { return "Class " + c; }).join(", ") + "</td></tr>" +
      "<tr><th scope=\"row\">Body material</th><td>To be confirmed from company datasheet</td></tr>" +
      "<tr><th scope=\"row\">End connections</th><td>To be confirmed from company datasheet</td></tr>" +
      "<tr><th scope=\"row\">Standards</th><td>To be confirmed from company datasheet</td></tr>" +
      "</tbody></table>" +
      '<form id="pd-form" novalidate><div class="pd-config">' +
      '<label><span>Size (sample)</span><select name="size">' + sizes.map(function (s) { return '<option value="' + s + '">' + SIZE_LABEL[s] + "</option>"; }).join("") + "</select></label>" +
      '<label><span>Class (sample)</span><select name="cls">' + p.classes.map(function (c) { return '<option value="' + c + '">Class ' + c + "</option>"; }).join("") + "</select></label>" +
      '<label class="qty"><span>Quantity</span><input name="qty" type="number" min="1" max="9999" value="1" inputmode="numeric"></label>' +
      '</div><p class="err" id="pd-err"></p><button class="btn btn-primary btn-block" type="submit">Add to quote list</button></form>';
    if (state.size && sizes.indexOf(+state.size) > -1) pd.querySelector("[name=size]").value = state.size;
    if (state.cls && p.classes.indexOf(+state.cls) > -1) pd.querySelector("[name=cls]").value = state.cls;
    $("#pd-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, q = parseInt(f.qty.value, 10);
      if (!(q >= 1 && q <= 9999)) { $("#pd-err").textContent = "Enter a quantity between 1 and 9999."; f.qty.setAttribute("aria-invalid", "true"); f.qty.focus(); return; }
      f.qty.removeAttribute("aria-invalid"); $("#pd-err").textContent = "";
      addItem(p.id, +f.size.value, +f.cls.value, q);
      closeDialog(pd);
    });
    openDialog(pd, trigger);
  }

  /* ---------- quote list ---------- */
  var items = store("sakhi-rfq") || [];
  var rfq = $("#rfq-drawer");
  function save() { store("sakhi-rfq", items); }
  function updateCount(bump) {
    var n = items.reduce(function (a, i) { return a + 1; }, 0);
    $$("[data-rfq-count]").forEach(function (el) { el.textContent = n; });
    if (bump) { var c = $(".rfq-count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
  }
  function addItem(id, size, cls, qty) {
    var key = id + "|" + size + "|" + cls, found = null;
    items.forEach(function (i) { if (i.key === key) found = i; });
    if (found) found.qty = Math.min(9999, found.qty + qty);
    else items.push({ key: key, id: id, size: size, cls: cls, qty: qty });
    save(); updateCount(true); renderItems();
    toast(byId(id).name + " added to quote list");
  }
  function renderItems() {
    var wrap = $("#rfq-items");
    if (!items.length) {
      wrap.innerHTML = '<div class="rfq-empty">Your quote list is empty. Add valves from the <a href="#products" data-close>valve range</a>, choosing a size and class for each.</div>';
      return;
    }
    wrap.innerHTML = items.map(function (i, idx) {
      var p = byId(i.id);
      return '<div class="rfq-line"><h4>' + esc(p.name) + "</h4>" +
        "<p>" + SIZE_LABEL[i.size] + ", Class " + i.cls + ' <span class="tag-sample">sample</span></p>' +
        '<div class="line-ctrl"><label for="q-' + idx + '">Qty</label><input id="q-' + idx + '" type="number" min="1" max="9999" value="' + i.qty + '" data-qty="' + idx + '" inputmode="numeric">' +
        '<button type="button" class="link-btn" data-remove="' + idx + '">Remove<span class="sr-only"> ' + esc(p.name) + "</span></button></div></div>";
    }).join("");
  }
  $("#rfq-items").addEventListener("input", function (e) {
    var idx = e.target.getAttribute("data-qty"); if (idx === null) return;
    var q = parseInt(e.target.value, 10);
    if (q >= 1 && q <= 9999) { items[idx].qty = q; e.target.removeAttribute("aria-invalid"); save(); }
    else e.target.setAttribute("aria-invalid", "true");
  });
  $("#rfq-items").addEventListener("click", function (e) {
    var r = e.target.closest("[data-remove]"); if (!r) return;
    var p = byId(items[+r.getAttribute("data-remove")].id);
    items.splice(+r.getAttribute("data-remove"), 1); save(); updateCount(); renderItems();
    toast(p.name + " removed");
    var next = $("#rfq-items input, #f-name"); if (next) next.focus();
  });
  $$("[data-open-rfq]").forEach(function (b) {
    b.addEventListener("click", function () {
      $("#rfq-form").hidden = false; $("#rfq-success").hidden = true;
      renderItems(); openDialog(rfq, b);
    });
  });

  var form = $("#rfq-form");
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Enter your name."; },
    company: function (v) { return v.trim().length >= 2 ? "" : "Enter your company name."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter an email address like name@company.com."; },
    phone: function (v) { return !v.trim() || /^\+?[0-9\s-]{8,16}$/.test(v.trim()) ? "" : "Enter a phone number using digits, spaces or a leading +."; }
  };
  function check(name) {
    var el = form.elements[name], msg = rules[name](el.value);
    $("#e-" + name).textContent = msg;
    if (msg) { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", "e-" + name); }
    else { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); }
    return !msg;
  }
  Object.keys(rules).forEach(function (n) {
    // Clear errors while typing so the layout settles before the person reaches the submit button.
    form.elements[n].addEventListener("input", function () { if (form.elements[n].getAttribute("aria-invalid")) check(n); });
    form.elements[n].addEventListener("blur", function () { if (form.elements[n].value) check(n); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (n) { if (!check(n) && !firstBad) firstBad = form.elements[n]; });
    var badQty = $("#rfq-items [aria-invalid='true']");
    var itemErr = !items.length ? "Add at least one valve to the list before preparing a request." : badQty ? "Fix the quantity marked in red (1 to 9999)." : "";
    $("#e-items").textContent = itemErr;
    if (itemErr && !firstBad) firstBad = badQty || $("#rfq-items a");
    if (firstBad) { firstBad.focus(); return; }
    var count = items.reduce(function (a, i) { return a + i.qty; }, 0);
    $("#rfq-success-text").textContent = "Thanks, " + form.elements.name.value.trim() + ". Your request covers " + items.length + (items.length === 1 ? " line" : " lines") + " and " + count + (count === 1 ? " valve" : " valves") + ".";
    form.hidden = true;
    var s = $("#rfq-success"); s.hidden = false; s.focus();
  });
  $("#rfq-new").addEventListener("click", function () {
    items = []; save(); updateCount(); renderItems(); form.reset();
    form.hidden = false; $("#rfq-success").hidden = true; $("#f-name").focus();
  });

  /* ---------- downloads ---------- */
  $("#dl-list").innerHTML = DOWNLOADS.map(function (d) {
    return '<li><svg class="dl-icon" viewBox="0 0 40 48" aria-hidden="true"><path d="M4 2h22l10 10v34H4Z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M26 2v10h10" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 24h16M12 31h16M12 38h10" stroke="currentColor" stroke-width="2.5"/></svg>' +
      '<span class="dl-name">' + esc(d.name) + ' <span class="tag-sample">sample</span></span><span class="dl-meta">' + esc(d.meta) + "</span>" +
      '<button type="button" class="btn btn-small btn-ghost" disabled>Download PDF (unavailable)</button></li>';
  }).join("");

  updateCount();
})();
