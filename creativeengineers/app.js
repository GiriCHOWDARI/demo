/* Creative Engineers — concept interactions (plain JS, progressive enhancement) */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- toast + copy ---------- */
  var toast = $("#toast"), toastT;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return fallback(text); });
    }
    return Promise.resolve(fallback(text));
  }
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }
  $$(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-copy");
      copyText(t).then(function () {
        var orig = b.textContent;
        b.classList.add("done"); b.textContent = "Copied";
        say("Copied: " + t);
        setTimeout(function () { b.classList.remove("done"); b.textContent = orig; }, 1600);
      });
    });
  });

  /* ---------- header: compact + mobile nav ---------- */
  var header = $("#header"), toggle = $(".nav-toggle"), nav = $("#nav");
  function onScroll() { header.classList.toggle("is-compact", window.scrollY > 12); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function setNav(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () { setNav(toggle.getAttribute("aria-expanded") !== "true"); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setNav(false); toggle.focus(); }
  });

  /* ---------- scroll-spy ---------- */
  var links = $$('.nav a[href^="#"]');
  var map = {};
  links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
  var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function spy() {
    var y = window.scrollY + window.innerHeight * 0.35, current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
    links.forEach(function (a) {
      var on = a.getAttribute("href").slice(1) === current;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", spy, { passive: true }); window.addEventListener("resize", spy); spy();

  /* ---------- generic accessible tabs ---------- */
  function tabs(list, onChange) {
    var btns = $$('[role="tab"]', list);
    function select(btn, focus) {
      btns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        var p = document.getElementById(b.getAttribute("aria-controls"));
        if (p) p.classList.toggle("is-active", on);
      });
      if (focus) btn.focus();
      if (onChange) onChange(btn);
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { select(b); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight" || k === "ArrowDown") n = btns[(i + 1) % btns.length];
        else if (k === "ArrowLeft" || k === "ArrowUp") n = btns[(i - 1 + btns.length) % btns.length];
        else if (k === "Home") n = btns[0];
        else if (k === "End") n = btns[btns.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    return { select: select, btns: btns };
  }

  /* ---------- process diagram ---------- */
  var svg = $(".pd-svg");
  var stations = $$(".st", svg);
  var cards = $$(".eq");
  function highlight(stage) {
    svg.classList.add("has-active");
    stations.forEach(function (g) { g.classList.toggle("is-active", g.getAttribute("data-stage") === stage); });
    var sc = $(".pd-scroll"), g = $('.st[data-stage="' + stage + '"]', svg);
    if (sc && g && sc.scrollWidth > sc.clientWidth + 2) {
      var sr = sc.getBoundingClientRect(), gr = g.getBoundingClientRect();
      var target = sc.scrollLeft + (gr.left - sr.left) - (sr.width - gr.width) / 2;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      sc.scrollTo({ left: Math.max(0, target), behavior: reduce || !highlight.ready ? "auto" : "smooth" });
    }
    cards.forEach(function (c) {
      var list = (c.getAttribute("data-stages") || "").split(" ");
      c.classList.toggle("is-match", list.indexOf(stage) > -1);
    });
  }
  var pdTabs = tabs($(".pd-tabs"), function (btn) { highlight(btn.getAttribute("data-stage")); });
  stations.forEach(function (g) {
    g.addEventListener("click", function () {
      var stage = g.getAttribute("data-stage");
      var btn = pdTabs.btns.filter(function (b) { return b.getAttribute("data-stage") === stage; })[0];
      if (btn) pdTabs.select(btn);
    });
  });
  highlight("crushing");
  highlight.ready = true;

  /* ---------- why tabs ---------- */
  tabs($(".why-tabs"));

  /* ---------- facility link hover ---------- */
  var fac = $(".fac");
  $$(".fac-card").forEach(function (c) {
    c.addEventListener("mouseenter", function () { fac.classList.add("hl"); });
    c.addEventListener("mouseleave", function () { fac.classList.remove("hl"); });
  });

  /* ---------- RFQ form ---------- */
  var form = $("#rfq");
  var TO = "marketing@creativeslurrypumps.com", CC = "info@creativeslurrypumps.com";
  var fields = {
    name: { el: $("#f-name"), err: $("#e-name"), msg: "Please enter your name." },
    email: { el: $("#f-email"), err: $("#e-email"), msg: "Please enter a valid email address." },
    cat: { el: $("#f-cat"), err: $("#e-cat"), msg: "Choose an equipment category." },
    app: { el: $("#f-app"), err: $("#e-app"), msg: "Choose the application." },
    msg: { el: $("#f-msg"), err: $("#e-msg"), msg: "Add a short description (at least 10 characters)." }
  };
  function valid(key) {
    var f = fields[key], v = f.el.value.trim(), ok;
    if (key === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    else if (key === "msg") ok = v.length >= 10;
    else ok = v.length > 0;
    f.el.closest(".field").classList.toggle("invalid", !ok);
    f.el.setAttribute("aria-invalid", String(!ok));
    f.err.textContent = ok ? "" : f.msg;
    return ok;
  }
  Object.keys(fields).forEach(function (k) {
    var el = fields[k].el;
    el.addEventListener("blur", function () { if (el.value.trim()) valid(k); });
    el.addEventListener("input", function () { if (el.closest(".field").classList.contains("invalid")) valid(k); });
    el.addEventListener("change", function () { if (el.closest(".field").classList.contains("invalid")) valid(k); });
  });
  var lastBody = "", lastHref = "";
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = Object.keys(fields).filter(function (k) { return !valid(k); });
    if (bad.length) { fields[bad[0]].el.focus(); return; }
    var v = function (id) { return $(id).value.trim(); };
    var subject = "RFQ: " + v("#f-cat") + " — " + v("#f-app");
    lastBody = [
      "Equipment category: " + v("#f-cat"),
      "Application: " + v("#f-app"),
      "",
      v("#f-msg"),
      "",
      "Name: " + v("#f-name"),
      v("#f-company") ? "Company: " + v("#f-company") : null,
      "Email: " + v("#f-email"),
      v("#f-phone") ? "Phone: " + v("#f-phone") : null
    ].filter(function (l) { return l !== null; }).join("\n");
    lastHref = "mailto:" + TO + "?cc=" + encodeURIComponent(CC) +
      "&subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lastBody);
    var conf = $("#rfq-confirm");
    $("#rfq-mailto").setAttribute("href", lastHref);
    conf.hidden = false;
    conf.focus();
    window.location.href = lastHref;
  });
  $("#rfq-copy").addEventListener("click", function () {
    copyText("To: " + TO + "\nCc: " + CC + "\n\n" + lastBody).then(function () { say("Enquiry text copied"); });
  });

  /* ---------- "Enquire" buttons prefill category ---------- */
  $$(".eq-enq").forEach(function (a) {
    a.addEventListener("click", function () {
      var cat = a.getAttribute("data-category"), sel = $("#f-cat");
      sel.value = cat;
      if (sel.closest(".field").classList.contains("invalid")) valid("cat");
      setTimeout(function () { sel.focus({ preventScroll: true }); }, 450);
    });
  });

  /* ---------- about dialog ---------- */
  var dlg = $("#about");
  $("#about-open").addEventListener("click", function () {
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
})();
