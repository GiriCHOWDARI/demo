/* Cargo Restraint Systems concept: menu, ARIA tabs, product filter, sample-only demo booking. */
(function () {
  "use strict";

  /* Menu */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); burger.focus(); }
  });
  window.matchMedia("(min-width: 860px)").addEventListener("change", function () { setMenu(false); });

  /* Tabs (roving tabindex, arrow keys) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") n = tabs[0];
      if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });

  /* Product filter */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var count = document.getElementById("prod-count");
  var radios = document.querySelectorAll('input[name="ind"]');
  function filter(v) {
    var n = 0;
    cards.forEach(function (c) {
      var ok = v === "all" || c.dataset.ind.split(" ").indexOf(v) !== -1;
      c.hidden = !ok;
      if (ok) n++;
    });
    count.textContent = n + " of " + cards.length + " sample products";
  }
  radios.forEach(function (r) { r.addEventListener("change", function () { if (r.checked) filter(r.value); }); });
  filter("all");

  /* Finder links pre-filter the catalog */
  document.querySelectorAll("[data-jump]").forEach(function (a) {
    a.addEventListener("click", function () {
      var v = a.dataset.jump;
      radios.forEach(function (r) { r.checked = r.value === v; });
      filter(v);
    });
  });

  /* Demo booking: earliest date is tomorrow */
  var date = document.getElementById("b-date");
  var t = new Date(); t.setDate(t.getDate() + 1);
  date.min = t.toISOString().slice(0, 10);

  var form = document.getElementById("book-form");
  var err = document.getElementById("book-err");
  var ok = document.getElementById("book-ok");
  var summary = document.getElementById("book-summary");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = [];
    form.querySelectorAll("input:not([type=radio]), select, textarea").forEach(function (el) {
      var invalid = !el.checkValidity();
      el.setAttribute("aria-invalid", String(invalid));
      if (invalid) bad.push(el);
    });
    if (bad.length) {
      ok.hidden = true;
      err.hidden = false;
      err.textContent = "Please check " + bad.length + " highlighted field" + (bad.length > 1 ? "s" : "") + ".";
      bad[0].focus();
      return;
    }
    var fmt = form.querySelector('input[name="format"]:checked').parentElement.querySelector("b").textContent;
    var slot = form.slot.value, day = form.date.value;
    summary.textContent = fmt + ", " + day + ", " + slot.toLowerCase() + ". Nothing was sent or booked: this concept has no back end.";
    err.hidden = true;
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    ok.hidden = false;
    ok.focus();
  });
})();
