(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Toast ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  /* ---------- Header: compact on scroll, mobile menu ---------- */
  var header = $(".site-header");
  var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuBtn = $(".menu-btn"), nav = $("#primary-nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    $(".menu-text", menuBtn).textContent = open ? "Close" : "Menu";
    nav.classList.toggle("open", open);
  }
  menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Scroll-spy ---------- */
  var navLinks = $$('#primary-nav a[href^="#"]');
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  function spy() {
    var y = window.scrollY + window.innerHeight * 0.35, current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
    navLinks.forEach(function (a) {
      if (a.getAttribute("href") === "#" + current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  window.addEventListener("resize", spy);
  spy();

  /* ---------- Generic tabs (roving tabindex) ---------- */
  function makeTabs(tablist, opts) {
    var tabs = $$('[role="tab"]', tablist);
    var vertical = tablist.getAttribute("aria-orientation") === "vertical";
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      if (opts && opts.onSelect) opts.onSelect(tab);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length, j = null;
        var next = vertical ? ["ArrowDown", "ArrowRight"] : ["ArrowRight", "ArrowDown"];
        var prev = vertical ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft", "ArrowUp"];
        if (next.indexOf(k) > -1) j = (i + 1) % n;
        else if (prev.indexOf(k) > -1) j = (i - 1 + n) % n;
        else if (k === "Home") j = 0;
        else if (k === "End") j = n - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    var initial = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    select(initial, false);
    return { select: select, tabs: tabs };
  }

  var divTabs = makeTabs($("#divisions .tablist"));
  makeTabs($(".plant-list"));

  /* ---------- Product catalogue ---------- */
  var DESKS = {
    sugar: { label: "Sugar marketing", email: "mktgsugartnk@theandhrasugars.com" },
    chemicals: { label: "Chemicals marketing, Tanuku", email: "mktg.tnk@theandhrasugars.com" },
    pharma: { label: "Pharma marketing", email: "mktgaspirin@theandhrasugars.com" }
  };
  var grid = $("#product-grid"), products = $$(".product", grid);
  var tools = $(".catalog-tools"); tools.hidden = false;
  var chips = $$(".chip", tools), search = $("#product-search");
  var note = $("#result-note"), empty = $("#empty-state");
  var activeCat = "all";

  products.forEach(function (p) {
    var name = $("h3", p).textContent;
    var variant = $(".p-note", p).textContent;
    p.dataset.search = (name + " " + variant + " " + $(".p-cat", p).textContent).toLowerCase();
    var b = document.createElement("button");
    b.type = "button";
    b.className = "quote-btn";
    b.innerHTML = 'Request quote <span aria-hidden="true">→</span>';
    b.setAttribute("aria-label", "Request quote for " + name + (variant && variant.indexOf("division") < 0 ? ", " + variant : ""));
    b.addEventListener("click", function () { openQuote(p, b); });
    p.appendChild(b);
  });

  var counts = { all: products.length, sugar: 0, chemicals: 0, pharma: 0 };
  products.forEach(function (p) { counts[p.dataset.cat]++; });
  $$("[data-count]").forEach(function (el) { el.textContent = counts[el.dataset.count]; });

  function applyFilter() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    products.forEach(function (p) {
      var ok = (activeCat === "all" || p.dataset.cat === activeCat) && (!q || p.dataset.search.indexOf(q) > -1);
      p.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown !== 0;
    var catLabel = activeCat === "all" ? "all divisions" : $('.chip[data-cat="' + activeCat + '"]').childNodes[0].textContent.trim();
    note.textContent = "Showing " + shown + " of " + products.length + " products in " + catLabel + (q ? " matching “" + search.value.trim() + "”" : "") + ".";
  }
  function setCat(cat) {
    activeCat = cat;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.cat === cat)); });
    applyFilter();
  }
  chips.forEach(function (c) { c.addEventListener("click", function () { setCat(c.dataset.cat); }); });
  search.addEventListener("input", applyFilter);
  applyFilter();

  $$("[data-filter-link]").forEach(function (a) {
    a.addEventListener("click", function () { search.value = ""; setCat(a.dataset.filterLink); });
  });

  /* ---------- Quote dialog ---------- */
  var qd = $("#quote-dialog"), qf = $("#quote-form"), lastTrigger = null, currentProduct = null;
  function openQuote(p, trigger) {
    lastTrigger = trigger;
    var name = $("h3", p).textContent, variant = $(".p-note", p).textContent;
    var desk = DESKS[p.dataset.cat];
    currentProduct = { name: name, variant: variant, desk: desk };
    $("#q-title").textContent = name;
    $("#q-to").textContent = desk.label + " · " + desk.email;
    $("#q-msg").value = "Hello,\n\nPlease share pricing, available packing and delivery terms for " + name + (variant ? " (" + variant + ")" : "") + ".\n\nThank you.";
    $("#q-ok").textContent = "";
    $$("input", qf).forEach(function (i) { i.removeAttribute("aria-invalid"); });
    $$(".err", qf).forEach(function (e) { e.textContent = ""; });
    showDialog(qd);
    setTimeout(function () { $("#q-name").focus(); }, 30);
  }
  function showDialog(d) {
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }
  function closeDialog(d) {
    if (typeof d.close === "function") d.close(); else d.removeAttribute("open");
  }
  $$("[data-close]").forEach(function (b) {
    b.addEventListener("click", function () { closeDialog(b.closest("dialog")); });
  });
  $$("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d) closeDialog(d); });
    d.addEventListener("close", function () {
      var t = d === qd ? lastTrigger : $("#about-open");
      if (t) t.focus();
    });
  });

  function fieldError(id, msg) {
    var input = $("#" + id), err = $("#" + id + "-err");
    if (msg) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", id + "-err"); err.textContent = msg; }
    else { input.removeAttribute("aria-invalid"); err.textContent = ""; }
    return !msg;
  }
  ["q-name", "q-email"].forEach(function (id) {
    $("#" + id).addEventListener("input", function () {
      if ($("#" + id).getAttribute("aria-invalid") === "true") fieldError(id, "");
    });
  });
  qf.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#q-name").value.trim(), email = $("#q-email").value.trim();
    var ok1 = fieldError("q-name", name ? "" : "Please enter your name.");
    var ok2 = fieldError("q-email", !email ? "Please enter your email." : (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "That email address doesn't look right."));
    if (!ok1 || !ok2) { (ok1 ? $("#q-email") : $("#q-name")).focus(); return; }
    var company = $("#q-company").value.trim(), qty = $("#q-qty").value.trim(), msg = $("#q-msg").value.trim();
    var subject = "Quote request: " + currentProduct.name + (currentProduct.variant && currentProduct.variant.indexOf("division") < 0 ? " (" + currentProduct.variant + ")" : "");
    var body = msg + "\n\n— — —\nName: " + name + (company ? "\nCompany: " + company : "") + "\nEmail: " + email + (qty ? "\nQuantity / frequency: " + qty : "");
    var href = "mailto:" + currentProduct.desk.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    qd.dataset.lastMailto = href;
    $("#q-ok").textContent = "Your email app should open with the enquiry addressed to " + currentProduct.desk.email + ". Nothing has been sent from this page.";
    window.location.href = href;
  });

  /* ---------- About dialog ---------- */
  $("#about-open").addEventListener("click", function () { showDialog($("#about-dialog")); });

  /* ---------- Timeline ---------- */
  var MILESTONES = [
    ["1947", "The company is established", "The Andhra Sugars Limited is established on 11 August 1947 at Venkatarayapuram, Tanuku, in West Godavari District."],
    ["1952", "Crushing begins at Tanuku", "The plant is commissioned and crushing begins — a 600 TCD sugar factory at Tanuku, the start of operations."],
    ["1960", "Fertilisers at Kovvur", "The Chemicals & Fertilizers division is set up, with a fertiliser plant at Kovvur on the banks of the Godavari."],
    ["1962", "A chemical plant for by-products", "A chemical plant is established to make use of by-products — the beginning of an integrated chemicals business."],
    ["1974", "Silver Jubilee", "The company marks its Silver Jubilee."],
    ["1980", "Indian aspirin, made in-house", "Commercial production of aspirin begins, using indigenous technology developed by the company's own R&D — a first for an Indian company."],
    ["1986", "A big leap", "1986 is recorded in the company's history as a big leap forward."],
    ["2001", "Golden Jubilee for the group", "The group celebrates its Golden Jubilee."],
    ["2017", "Expanded and diversified", "The company has expanded and diversified across sugar, organic and inorganic chemicals and more."]
  ];
  var tlBtns = $$(".tl-track [role=tab]"), tlPanel = $("#tl-panel");
  var tlIdx = 0;
  function showMilestone(i, focus) {
    tlIdx = Math.max(0, Math.min(MILESTONES.length - 1, i));
    var m = MILESTONES[tlIdx];
    tlBtns.forEach(function (b, j) {
      var on = j === tlIdx;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle("past", j < tlIdx);
    });
    tlPanel.setAttribute("aria-labelledby", tlBtns[tlIdx].id);
    $("#tl-year").textContent = m[0];
    $("#tl-title").textContent = m[1];
    $("#tl-text").textContent = m[2];
    $("#tl-count").textContent = (tlIdx + 1) + " / " + MILESTONES.length;
    $('.tl-step[data-step="-1"]').disabled = tlIdx === 0;
    $('.tl-step[data-step="1"]').disabled = tlIdx === MILESTONES.length - 1;
    if (!reduceMotion) {
      tlPanel.classList.remove("tl-anim"); void tlPanel.offsetWidth; tlPanel.classList.add("tl-anim");
    }
    var b = tlBtns[tlIdx];
    if (focus) b.focus({ preventScroll: true });
    var track = b.closest(".tl-track");
    var target = b.parentElement.offsetLeft - (track.clientWidth - b.parentElement.offsetWidth) / 2;
    track.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
  }
  tlBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { showMilestone(i, false); });
    b.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") j = tlIdx + 1;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = tlIdx - 1;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = MILESTONES.length - 1;
      if (j !== null) { e.preventDefault(); showMilestone(j, true); }
    });
  });
  $$(".tl-step").forEach(function (s) {
    s.addEventListener("click", function () { showMilestone(tlIdx + Number(s.dataset.step), false); });
  });
  showMilestone(0, false);

  /* ---------- Copy to clipboard ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  $$(".copy").forEach(function (b) {
    b.setAttribute("aria-label", "Copy " + b.dataset.copy);
    b.addEventListener("click", function () {
      var text = b.dataset.copy;
      var done = function () {
        b.classList.add("done"); b.textContent = "Copied";
        toast("Copied " + text);
        setTimeout(function () { b.classList.remove("done"); b.textContent = "Copy"; }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { if (fallbackCopy(text)) done(); else toast("Copy not available — select the text instead"); });
      } else if (fallbackCopy(text)) done();
      else toast("Copy not available — select the text instead");
    });
  });
})();
