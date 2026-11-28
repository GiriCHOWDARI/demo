/* Virag Industries redesign concept.
   Product names come from viragindustries.com. Descriptions are general explanations of each
   product type written for the concept, except the two flagged `fromSite`, which paraphrase
   Virag's own text. The industry mapping is the concept's SUGGESTED guidance. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var CATS = {
    packaging: "Packaging tapes",
    speciality: "Speciality tapes",
    materials: "Packaging materials",
    office: "Office files and stationery"
  };

  // art: "roll" (with colour) or an office glyph. tape:true -> offered in the sample-roll form.
  var PRODUCTS = [
    { id: "bopp", name: "BOPP tapes", cat: "packaging", c: "#eaa53e", tape: true, desc: "Biaxially oriented polypropylene film tape, the everyday choice for sealing cartons." },
    { id: "cello", name: "Cello-tapes", cat: "packaging", c: "#cfe6f2", tape: true, desc: "Clear general-purpose tape for light sealing, wrapping and desk use." },
    { id: "hdpe", name: "HDPE tapes", cat: "packaging", c: "#f2f2ee", tape: true, desc: "Tape made with high-density polyethylene, used where a tougher, water-resistant backing helps." },
    { id: "kraft", name: "Kraft paper tape", cat: "packaging", c: "#b98552", tape: true, desc: "Paper-backed tape for sealing cartons where a paper finish is preferred." },
    { id: "reinforced", name: "Reinforced paper tapes", cat: "packaging", c: "#a8794a", stripes: true, tape: true, desc: "Paper tape with reinforcing threads for heavier cartons." },
    { id: "filament", name: "Cross filament tape", cat: "packaging", c: "#e9edf0", stripes: true, tape: true, fromSite: true, desc: "Filament tape: high breaking strength, a film backing and rubber adhesive, reinforced with woven glass fibre." },
    { id: "custom", name: "Custom tape", cat: "packaging", c: "#6f9bf0", tape: true, desc: "Tape made to a customer's requirement, such as a printed brand or message." },
    { id: "surface", name: "Surface protection tape", cat: "speciality", c: "#7fc4e8", tape: true, desc: "A temporary film that guards finished surfaces from scratches and dirt during handling." },
    { id: "alu", name: "Aluminium foil tapes", cat: "speciality", c: "#c7ccd2", tape: true, desc: "Foil-backed tape used to seal and cover joints and seams." },
    { id: "floor", name: "Floor marking tapes", cat: "speciality", c: "#ffd23f", hazard: true, tape: true, desc: "Coloured tape for marking lanes, zones and walkways on floors." },
    { id: "binding", name: "Book binding tape", cat: "speciality", c: "#2f6c5a", tape: true, desc: "Tape for binding and reinforcing the spines of books and files." },
    { id: "duct", name: "Duct tapes", cat: "speciality", c: "#8d959e", tape: true, desc: "Cloth-backed tape for quick repairs, bundling and general sealing." },
    { id: "dstissue", name: "Double sided tissue tapes", cat: "speciality", c: "#f4efe2", tape: true, desc: "Tissue carrier with adhesive on both faces, for mounting and joining light materials." },
    { id: "ds", name: "Double sided tapes", cat: "speciality", c: "#f6f4ee", tape: true, desc: "Adhesive on both faces for bonding two surfaces together." },
    { id: "waterproof", name: "Waterproofing tape", cat: "speciality", c: "#3f4a56", tape: true, desc: "Tape for sealing joints and gaps against water." },
    { id: "redliner", name: "Red liner polyester tape", cat: "speciality", c: "#d63a32", tape: true, desc: "Double-sided polyester tape on a red release liner." },
    { id: "masking", name: "Masking tapes", cat: "speciality", c: "#eadcb4", tape: true, desc: "Paper tape that masks areas during painting and comes away when the job is done." },
    { id: "pvc", name: "PVC insulation tapes", cat: "speciality", c: "#2456c4", tape: true, desc: "Flexible PVC tape for insulating and colour-coding electrical wires and joints." },
    { id: "application", name: "Application tapes", cat: "speciality", c: "#f1ead6", tape: true, fromSite: true, desc: "Paper and transparent film versions, used for graphics and for laser masking." },
    { id: "stretch", name: "Stretch film", cat: "materials", c: "#d6eef5", tape: true, desc: "Stretchable plastic film for wrapping and holding loads together on pallets." },
    { id: "bubble", name: "Bubble rolls", cat: "materials", c: "#e3f1f7", bubbles: true, tape: true, desc: "Air-bubble cushioning film for protecting goods in transit." },
    { id: "boxfile", name: "Box file", cat: "office", art: "box", desc: "A box-style file for storing papers upright on a shelf." },
    { id: "registers", name: "Office registers", cat: "office", art: "register", desc: "Bound registers for records and day-to-day office entries." },
    { id: "notepads", name: "Note pads", cat: "office", art: "pad", desc: "Pads for quick notes at the desk." },
    { id: "wiro", name: "Wiro pads", cat: "office", art: "spiral", desc: "Wire-bound pads that open flat." },
    { id: "spiral", name: "Spiral pads", cat: "office", art: "spiral", desc: "Spiral-bound pads for notes and writing." },
    { id: "voucher", name: "Voucher files", cat: "office", art: "box", desc: "Files for keeping vouchers and receipts in order." }
  ];
  var BY_ID = {}; PRODUCTS.forEach(function (p) { BY_ID[p.id] = p; });

  // SUGGESTED mapping: the concept's own guidance, not Virag's.
  var INDUSTRIES = [
    { id: "packaging", name: "Packaging", icon: "box",
      intro: "Sealing cartons, bundling and protecting goods for dispatch.",
      picks: [["bopp", "Everyday carton sealing"], ["hdpe", "Tougher, water-resistant backing"], ["kraft", "Paper finish for cartons"], ["reinforced", "Heavier cartons"], ["filament", "Strapping and heavy packs"], ["custom", "Branded or printed tape"], ["stretch", "Holding loads on pallets"], ["bubble", "Cushioning in transit"]] },
    { id: "electrical", name: "Electrical", icon: "bolt",
      intro: "Insulating, sealing and identifying wiring and panels.",
      picks: [["pvc", "Wire insulation and colour-coding"], ["alu", "Sealing joints and seams"], ["redliner", "Double-sided bonding"], ["ds", "Mounting light parts"]] },
    { id: "construction", name: "Construction", icon: "cone",
      intro: "Protecting finishes, sealing joints and marking sites.",
      picks: [["waterproof", "Sealing joints against water"], ["surface", "Guarding finished surfaces"], ["masking", "Clean paint lines"], ["floor", "Marking lanes and zones"], ["duct", "Quick repairs and bundling"], ["alu", "Covering seams"]] },
    { id: "office", name: "Office and stationery", icon: "file",
      intro: "Filing, record-keeping and everyday desk supplies.",
      picks: [["boxfile", "Shelf storage"], ["voucher", "Vouchers and receipts"], ["registers", "Bound records"], ["notepads", "Desk notes"], ["wiro", "Pads that open flat"], ["spiral", "Notes and writing"], ["binding", "Spines of books and files"], ["cello", "Desk sealing"], ["dstissue", "Mounting paper"]] },
    { id: "graphics", name: "Graphics", icon: "pen",
      intro: "Transferring vinyl graphics, masking and mounting artwork.",
      picks: [["application", "Transferring graphics, laser masking"], ["masking", "Masking during painting"], ["dstissue", "Mounting prints"], ["redliner", "Bonding display parts"], ["surface", "Protecting finished panels"]] }
  ];

  /* ---------- SVG art ---------- */
  function rollSVG(p) {
    var core = "var(--kraft)";
    var extra = "";
    if (p.stripes) {
      for (var i = 0; i < 6; i++) extra += '<line x1="' + (12 + i * 8) + '" y1="6" x2="' + (12 + i * 8) + '" y2="58" stroke="rgba(0,0,0,.18)" stroke-width="1"/>';
      extra = '<g clip-path="url(#cl-' + p.id + ')">' + extra + "</g>";
    }
    if (p.hazard) {
      extra = '<g clip-path="url(#cl-' + p.id + ')"><path d="M0 40 40 0h10L10 50ZM14 64 64 14v10L24 64Z" fill="#17202b"/></g>';
    }
    if (p.bubbles) {
      var b = "";
      [[22, 16], [40, 14], [50, 30], [46, 46], [28, 50], [14, 36]].forEach(function (xy) { b += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="4" fill="none" stroke="rgba(0,0,0,.2)"/>'; });
      extra = b;
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs><clipPath id="cl-' + p.id + '"><circle cx="32" cy="32" r="28"/></clipPath></defs>' +
      '<circle cx="32" cy="32" r="28" fill="' + p.c + '" stroke="rgba(0,0,0,.18)"/>' + extra +
      '<circle cx="32" cy="32" r="21" fill="none" stroke="rgba(0,0,0,.1)"/>' +
      '<circle cx="32" cy="32" r="13" fill="' + core + '"/><circle cx="32" cy="32" r="10" fill="var(--bg)"/></svg>';
  }
  function officeSVG(p) {
    var s = 'fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
    var body = {
      box: '<rect x="16" y="8" width="32" height="48" rx="3" fill="var(--tape)" stroke="none" opacity=".9"/><rect x="16" y="8" width="32" height="48" rx="3" ' + s + '/><circle cx="32" cy="42" r="4" ' + s + '/><path d="M22 18h20M22 24h14" ' + s + '/>',
      register: '<rect x="14" y="8" width="36" height="48" rx="3" fill="#2f6c5a" stroke="none"/><rect x="14" y="8" width="36" height="48" rx="3" ' + s + '/><path d="M20 8v48" ' + s + '/><rect x="26" y="18" width="18" height="8" fill="var(--bg)" stroke="none"/>',
      pad: '<rect x="14" y="10" width="36" height="46" rx="2" fill="var(--hazard)" stroke="none"/><rect x="14" y="10" width="36" height="46" rx="2" ' + s + '/><path d="M20 24h24M20 32h24M20 40h16" ' + s + '/>',
      spiral: '<rect x="14" y="12" width="36" height="44" rx="2" fill="#cfe6f2" stroke="none"/><rect x="14" y="12" width="36" height="44" rx="2" ' + s + '/><path d="M20 8v8M27 8v8M34 8v8M41 8v8" ' + s + '/><path d="M20 28h24M20 36h24M20 44h16" ' + s + '/>'
    }[p.art];
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' + body + "</svg>";
  }
  function art(p) { return p.art ? officeSVG(p) : rollSVG(p); }

  var ICONS = {
    box: '<path d="M4 9l12-5 12 5v14l-12 5-12-5Z M4 9l12 5 12-5 M16 14v14"/>',
    bolt: '<path d="M18 3 7 18h8l-2 11 12-16h-8Z"/>',
    cone: '<path d="M13 4h6l6 22H7Z M10 14h12 M8.5 20h15 M4 27h24"/>',
    file: '<path d="M8 3h11l6 6v20H8Z M19 3v6h6 M12 16h9 M12 21h9"/>',
    pen: '<path d="M6 26l2-7L21 6l5 5-13 13Z M18 9l5 5 M6 26h20"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + ICONS[n] + "</svg>"; }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- Mobile nav ---------- */
  var toggle = $(".nav-toggle"), nav = $("#site-nav");
  function setNav(open) { toggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open); }
  toggle.addEventListener("click", function () { setNav(toggle.getAttribute("aria-expanded") !== "true"); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setNav(false); toggle.focus(); } });
  window.addEventListener("resize", function () { if (window.innerWidth > 960) setNav(false); });

  /* ---------- Finder ---------- */
  var tabsEl = $(".industry-tabs"), panel = $("#finder-panel");
  tabsEl.innerHTML = INDUSTRIES.map(function (ind, i) {
    return '<button class="industry-tab" type="button" role="tab" id="tab-' + ind.id + '" aria-controls="finder-panel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-ind="' + ind.id + '">' + icon(ind.icon) + "<span>" + esc(ind.name) + "</span></button>";
  }).join("");

  function showIndustry(id) {
    var ind = INDUSTRIES.filter(function (x) { return x.id === id; })[0];
    $$(".industry-tab", tabsEl).forEach(function (t) {
      var on = t.dataset.ind === id; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", "tab-" + id);
    panel.innerHTML = "<h3>" + esc(ind.name) + ' <span class="tag-suggested">Suggested</span></h3><p>' + esc(ind.intro) + "</p>" +
      '<ul class="pick-list">' + ind.picks.map(function (pk) {
        var p = BY_ID[pk[0]];
        var act = p.tape
          ? '<button class="pick-act" type="button" data-sample="' + p.id + '" aria-label="Request a sample of ' + esc(p.name) + '">Sample</button>'
          : '<a class="pick-act" href="#p-' + p.id + '" data-goto="' + p.id + '" aria-label="See ' + esc(p.name) + ' in the catalogue">View</a>';
        return '<li class="pick">' + art(p) + '<span class="pick-body"><span class="pick-name">' + esc(p.name) + '</span><span class="pick-why">' + esc(pk[1]) + "</span></span>" + act + "</li>";
      }).join("") + "</ul>";
  }
  tabsEl.addEventListener("click", function (e) { var t = e.target.closest(".industry-tab"); if (t) showIndustry(t.dataset.ind); });
  tabsEl.addEventListener("keydown", function (e) {
    var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    var tabs = $$(".industry-tab", tabsEl), i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    var n = null;
    if (e.key in keys) n = (i + keys[e.key] + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    if (n === null) return;
    e.preventDefault(); showIndustry(tabs[n].dataset.ind); tabs[n].focus();
  });
  showIndustry(INDUSTRIES[0].id);

  /* ---------- Catalogue ---------- */
  var grid = $("#product-grid"), filtersEl = $(".filters"), countEl = $("#result-count");
  var current = "all";
  var catKeys = ["all"].concat(Object.keys(CATS));
  filtersEl.innerHTML = catKeys.map(function (k) {
    var n = k === "all" ? PRODUCTS.length : PRODUCTS.filter(function (p) { return p.cat === k; }).length;
    return '<button class="chip" type="button" data-cat="' + k + '" aria-pressed="' + (k === "all") + '">' + (k === "all" ? "All products" : esc(CATS[k])) + '<span class="n">' + n + "</span></button>";
  }).join("");

  function renderGrid() {
    var list = PRODUCTS.filter(function (p) { return current === "all" || p.cat === current; });
    grid.innerHTML = list.map(function (p) {
      return '<li class="product" id="p-' + p.id + '" tabindex="-1">' + art(p) +
        "<h3>" + esc(p.name) + '</h3><p class="cat">' + esc(CATS[p.cat]) + '</p><p class="desc">' + esc(p.desc) +
        (p.fromSite ? '<br><span class="src">From Virag\'s site</span>' : "") + "</p>" +
        (p.tape ? '<button class="link-btn ask" type="button" data-sample="' + p.id + '">Request a sample roll</button>' : "") + "</li>";
    }).join("");
    countEl.textContent = "Showing " + list.length + " of " + PRODUCTS.length + " products" + (current === "all" ? "" : " in " + CATS[current]) + ".";
  }
  filtersEl.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    current = b.dataset.cat;
    $$(".chip", filtersEl).forEach(function (c) { c.setAttribute("aria-pressed", String(c === b)); });
    renderGrid();
  });
  renderGrid();

  function gotoProduct(id) {
    var p = BY_ID[id];
    if (current !== "all" && current !== p.cat) {
      current = "all";
      $$(".chip", filtersEl).forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.cat === "all")); });
      renderGrid();
    }
    var el = document.getElementById("p-" + id);
    el.classList.remove("is-target"); void el.offsetWidth; el.classList.add("is-target");
    el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true });
  }

  /* ---------- Sample form ---------- */
  var form = $("#sample-form"), sel = $("#f-tape"), result = $("#form-result");
  PRODUCTS.filter(function (p) { return p.tape; }).forEach(function (p) {
    var o = document.createElement("option"); o.value = p.id; o.textContent = p.name; sel.appendChild(o);
  });

  function preselect(id) {
    sel.value = id;
    clearErr(sel);
    document.getElementById("sample").scrollIntoView();
    sel.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    var s = e.target.closest("[data-sample]");
    if (s) { e.preventDefault(); preselect(s.dataset.sample); return; }
    var g = e.target.closest("[data-goto]");
    if (g) { e.preventDefault(); gotoProduct(g.dataset.goto); }
  });

  function setErr(el, msg) { el.setAttribute("aria-invalid", "true"); $("#e-" + el.id.slice(2)).textContent = msg; }
  function clearErr(el) { el.removeAttribute("aria-invalid"); var e = document.getElementById("e-" + el.id.slice(2)); if (e) e.textContent = ""; }
  $$("input, select, textarea", form).forEach(function (el) { el.addEventListener("input", function () { clearErr(el); }); });

  function positive(el, label, integer) {
    var v = el.value.trim();
    if (v === "") return label + " is required. Enter a number.";
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return "Enter a " + label.toLowerCase() + " greater than 0.";
    if (integer && Math.floor(n) !== n) return "Enter a whole number of rolls.";
    return "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = [];
    var f = { tape: $("#f-tape"), width: $("#f-width"), length: $("#f-length"), qty: $("#f-qty"), name: $("#f-name"), contact: $("#f-contact") };
    Object.keys(f).forEach(function (k) { clearErr(f[k]); });
    if (!f.tape.value) { setErr(f.tape, "Choose the tape you want a sample of."); bad.push(f.tape); }
    [["width", "Width", false], ["length", "Length", false], ["qty", "Quantity", true]].forEach(function (x) {
      var m = positive(f[x[0]], x[1], x[2]); if (m) { setErr(f[x[0]], m); bad.push(f[x[0]]); }
    });
    if (!f.name.value.trim()) { setErr(f.name, "Enter your name so Virag knows who to reply to."); bad.push(f.name); }
    var c = f.contact.value.trim();
    var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
    var isPhone = /^\+?[\d\s()-]{8,}$/.test(c) && c.replace(/\D/g, "").length >= 8;
    if (!c) { setErr(f.contact, "Enter a phone number or email address."); bad.push(f.contact); }
    else if (!isEmail && !isPhone) { setErr(f.contact, "Enter a valid email (name@company.com) or a phone number with at least 8 digits."); bad.push(f.contact); }

    if (bad.length) { result.hidden = true; bad[0].focus(); return; }

    var p = BY_ID[f.tape.value];
    var qty = Number(f.qty.value);
    result.innerHTML = "<h3>Sample request checked. Not sent.</h3>" +
      "<dl><dt>Tape</dt><dd>" + esc(p.name) + "</dd><dt>Size</dt><dd>" + esc(Number(f.width.value)) + " mm wide, " + esc(Number(f.length.value)) + " m long</dd>" +
      "<dt>Quantity</dt><dd>" + qty + (qty === 1 ? " roll" : " rolls") + "</dd><dt>Contact</dt><dd>" + esc(f.name.value.trim()) + ", " + esc(c) + "</dd></dl>" +
      '<p>This concept does not send anything. For a real sample, share these details with Virag at <a href="tel:+919322218264">+91 93222 18264</a> or <a href="mailto:sales@viragindustries.com">sales@viragindustries.com</a>.</p>';
    result.hidden = false;
    result.focus();
  });
})();
