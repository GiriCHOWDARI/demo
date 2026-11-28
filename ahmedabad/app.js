/* ASPL concept: menu, steel-product selector, enquiry basket, brochure placeholder, export-ready enquiry form (client-side only). */
(function () {
  "use strict";

  /* Menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  var mLabel = btn.querySelector(".menu-label");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mLabel.textContent = open ? "Close" : "Menu";
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 960px)").addEventListener("change", function () { setMenu(false); });

  /* Product selector */
  var cards = Array.prototype.slice.call(document.querySelectorAll("#pr-list li"));
  var famBtns = document.querySelectorAll(".products .seg button");
  var q = document.getElementById("pr-q");
  var status = document.getElementById("pr-status");
  var empty = document.getElementById("pr-empty");
  var fam = "all";
  var famName = { all: "all families", hr: "hot rolled", cr: "cold rolled", spring: "spring steel", carbon: "carbon steel" };
  function filter() {
    var s = q.value.trim().toLowerCase(), n = 0;
    cards.forEach(function (li) {
      var ok = (fam === "all" || li.dataset.fam === fam) && (!s || (li.textContent + " " + li.dataset.key).toLowerCase().indexOf(s) !== -1);
      li.hidden = !ok; if (ok) n++;
    });
    status.textContent = n + " of " + cards.length + " products · " + famName[fam];
    empty.hidden = n > 0;
  }
  famBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      fam = b.dataset.fam;
      famBtns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      filter();
    });
  });
  q.addEventListener("input", filter);
  document.getElementById("pr-clear").addEventListener("click", function () {
    q.value = ""; fam = "all";
    famBtns.forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.fam === "all")); });
    filter(); q.focus();
  });

  /* Enquiry basket */
  var picked = [];
  var product = document.getElementById("eq-product");
  var selBox = document.getElementById("eq-selected");
  var selList = document.getElementById("eq-sel-list");
  function syncBasket() {
    cards.forEach(function (li) {
      var on = picked.indexOf(li.dataset.key) !== -1;
      var p = li.querySelector(".pick");
      p.setAttribute("aria-pressed", String(on));
      p.textContent = on ? "Added ✓" : "Add to enquiry";
      li.classList.toggle("added", on);
    });
    selList.innerHTML = "";
    picked.forEach(function (k) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button"; b.textContent = k + " ×"; b.setAttribute("aria-label", "Remove " + k + " from enquiry");
      b.addEventListener("click", function () {
        toggle(k);
        var nextBtn = selList.querySelector("button");
        (nextBtn || product).focus();
      });
      li.appendChild(b); selList.appendChild(li);
    });
    selBox.hidden = picked.length === 0;
    if (picked.length === 1) product.value = picked[0];
    else if (picked.length > 1) product.value = "Multiple products";
  }
  function toggle(k) {
    var i = picked.indexOf(k);
    if (i === -1) picked.push(k); else picked.splice(i, 1);
    syncBasket();
  }
  cards.forEach(function (li) {
    li.querySelector(".pick").addEventListener("click", function () {
      toggle(li.dataset.key);
      status.textContent = (picked.indexOf(li.dataset.key) !== -1 ? "Added to" : "Removed from") + " enquiry: " + li.dataset.key + " (" + picked.length + " in enquiry)";
    });
  });

  /* Brochure placeholder */
  var bBtn = document.getElementById("brochure-btn");
  var bNote = document.getElementById("brochure-note");
  bBtn.addEventListener("click", function () {
    var open = bNote.hidden;
    bNote.hidden = !open;
    bBtn.setAttribute("aria-expanded", String(open));
  });

  /* Enquiry form */
  var form = document.getElementById("eq-form");
  var exportOnly = form.querySelectorAll(".export-only");
  var country = form.elements.country;
  function syncMarket() {
    var exp = form.querySelector('input[name="market"]:checked').value === "Export";
    exportOnly.forEach(function (el) { el.hidden = !exp; });
    country.required = exp;
    if (!exp) { country.removeAttribute("aria-invalid"); document.getElementById("e-country").hidden = true; }
  }
  form.querySelectorAll('input[name="market"]').forEach(function (r) { r.addEventListener("change", syncMarket); });

  var msg = form.querySelector(".form-msg");
  var done = form.querySelector(".done");
  var doneDetail = document.getElementById("done-detail");
  function check(el) {
    var text = "";
    if (el.type === "checkbox") { if (!el.checked) text = "Please tick to confirm."; }
    else if (!el.value.trim()) text = "This field is required.";
    else if (el.type === "email" && !el.checkValidity()) text = "Enter a valid email address.";
    else if (el.type === "number" && (!el.checkValidity() || Number(el.value) <= 0)) text = "Enter a quantity greater than zero.";
    el.setAttribute("aria-invalid", String(!!text));
    var e = document.getElementById(el.getAttribute("aria-describedby"));
    if (e) { e.textContent = text; e.hidden = !text; }
    return !text;
  }
  function required() { return Array.prototype.filter.call(form.querySelectorAll("input, select, textarea"), function (el) { return el.required; }); }
  form.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true") check(e.target); });
  form.addEventListener("change", function (e) { if (e.target.getAttribute("aria-invalid") === "true") check(e.target); });

  var sending = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = required().filter(function (el) { return !check(el); });
    if (bad.length) {
      msg.hidden = false;
      msg.textContent = "Please fix " + bad.length + (bad.length === 1 ? " field" : " fields") + " before sending.";
      done.hidden = true;
      bad[0].focus();
      return;
    }
    var f = form.elements;
    var what = picked.length > 1 ? picked.join(", ") : f.product.value;
    doneDetail.textContent = "Summary: " + f.qty.value + " " + f.unit.value + " of " + what + (f.grade.value.trim() ? " (" + f.grade.value.trim() + ")" : "") + ", " + form.querySelector('input[name="market"]:checked').value + (f.country.value.trim() && country.required ? " to " + f.country.value.trim() : "") + ".";
    sending = true; form.reset(); sending = false;
    resetState();
    done.hidden = false;
    done.focus();
  });
  function resetState() {
    picked = []; syncBasket();
    msg.hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    form.querySelectorAll(".err").forEach(function (el) { el.hidden = true; el.textContent = ""; });
    syncMarket();
  }
  form.addEventListener("reset", function () {
    if (sending) return;
    setTimeout(function () { resetState(); done.hidden = true; }, 0);
  });

  filter();
  syncMarket();
})();
