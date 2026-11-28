/* Jinfuyu concept: menu, model filter/search, catalogue placeholder, factory map + tabs, bulk-quote form (client-side only). */
(function () {
  "use strict";

  /* Menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  var label = btn.querySelector(".menu-label");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Close" : "Menu";
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", function () { setMenu(false); });

  /* Model filter */
  var models = Array.prototype.slice.call(document.querySelectorAll("#models > li"));
  var fValve = document.getElementById("f-valve");
  var fCarbon = document.getElementById("f-carbon");
  var fQ = document.getElementById("f-q");
  var status = document.getElementById("p-status");
  var empty = document.getElementById("p-empty");
  function filter() {
    var q = fQ.value.trim().toLowerCase(), n = 0;
    models.forEach(function (li) {
      var ok = (!fValve.checked || li.dataset.valve === "1") && (!fCarbon.checked || li.dataset.carbon === "1") &&
        (!q || li.textContent.toLowerCase().indexOf(q) !== -1);
      li.hidden = !ok; if (ok) n++;
    });
    status.textContent = n + " of " + models.length + " sample models shown";
    empty.hidden = n > 0;
  }
  [fValve, fCarbon].forEach(function (c) { c.addEventListener("change", filter); });
  fQ.addEventListener("input", filter);

  /* Catalogue placeholder */
  document.getElementById("cat-dl").addEventListener("click", function () {
    document.getElementById("cat-msg").textContent = "Sample placeholder: the catalogue PDF would download here once supplied by Jinfuyu.";
  });

  /* Factory map + tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".site-tabs [role=tab]"));
  var pins = document.querySelectorAll(".pin");
  function selectSite(site, focusTab) {
    tabs.forEach(function (t) {
      var on = t.dataset.site === site;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on && focusTab) t.focus();
    });
    pins.forEach(function (p) { p.classList.toggle("active", p.dataset.site === site); });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectSite(t.dataset.site); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectSite(tabs[(i + d + tabs.length) % tabs.length].dataset.site, true);
    });
  });
  pins.forEach(function (p) {
    p.addEventListener("click", function () { selectSite(p.dataset.site); });
    p.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectSite(p.dataset.site); }
    });
  });

  /* Bulk quote: model rows */
  var form = document.getElementById("q-form");
  var count = document.getElementById("q-count");
  var boxes = Array.prototype.slice.call(form.querySelectorAll('input[name="model"]'));
  function qtyFor(code) { return form.querySelector('input[name="qty-' + code + '"]'); }
  function syncModels() {
    var n = 0;
    boxes.forEach(function (b) {
      var q = qtyFor(b.value);
      q.disabled = !b.checked;
      q.required = b.checked;
      if (!b.checked) { q.value = ""; q.removeAttribute("aria-invalid"); }
      if (b.checked) n++;
      var add = document.querySelector('.add[data-code="' + b.value + '"]');
      add.classList.toggle("added", b.checked);
      add.textContent = b.checked ? "In bulk quote ✓" : "Add to bulk quote";
    });
    count.textContent = n;
  }
  boxes.forEach(function (b) { b.addEventListener("change", syncModels); });
  document.querySelectorAll(".add").forEach(function (a) {
    a.addEventListener("click", function () {
      var b = form.querySelector('input[name="model"][value="' + a.dataset.code + '"]');
      b.checked = !b.checked;
      syncModels();
      status.textContent = a.dataset.code + (b.checked ? " added to" : " removed from") + " bulk quote";
    });
  });

  /* Sample-only submit */
  var msg = form.querySelector(".form-msg");
  var done = form.querySelector(".done");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = [];
    form.querySelectorAll("input:not([type=checkbox]), select, textarea").forEach(function (el) {
      if (el.disabled) return;
      var invalid = !el.checkValidity();
      el.setAttribute("aria-invalid", String(invalid));
      if (invalid) bad.push(el);
    });
    if (!boxes.some(function (b) { return b.checked; })) {
      done.hidden = true; msg.hidden = false;
      msg.textContent = "Choose at least one model and enter a quantity.";
      boxes[0].focus();
      return;
    }
    if (bad.length) {
      done.hidden = true; msg.hidden = false;
      msg.textContent = "Please complete the highlighted fields (" + bad.length + ").";
      bad[0].focus();
      return;
    }
    msg.hidden = true;
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    syncModels();
    done.hidden = false;
    done.focus();
  });

  filter();
  syncModels();
  selectSite("hq");
})();
