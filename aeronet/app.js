(function () {
  "use strict";

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setNav(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  }
  toggle.addEventListener("click", function () {
    setNav(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setNav(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setNav(false); toggle.focus(); }
  });

  // Catalogue filter
  var chips = document.querySelectorAll(".chip");
  var products = document.querySelectorAll(".product");
  var status = document.getElementById("filter-status");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      var shown = 0;
      products.forEach(function (p) {
        var match = f === "all" || p.dataset.cat === f;
        p.hidden = !match;
        if (match) shown++;
      });
      status.textContent = "Showing " + shown + " item" + (shown === 1 ? "" : "s") + (f === "all" ? "" : " in " + chip.textContent);
    });
  });

  // Prefill product from "Enquire" links
  var productSelect = document.getElementById("f-product");
  document.querySelectorAll("[data-product]").forEach(function (link) {
    link.addEventListener("click", function () {
      productSelect.value = link.dataset.product;
      setTimeout(function () { document.getElementById("f-name").focus({ preventScroll: true }); }, 400);
    });
  });

  // Quote form: client-side validation only, nothing is sent
  var form = document.getElementById("quote-form");
  var success = document.getElementById("form-success");
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Enter your name."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter an email address like name@company.com."; },
    phone: function (v) { var d = v.replace(/[^\d]/g, ""); return d.length >= 10 && d.length <= 13 ? "" : "Enter a phone number with at least 10 digits."; },
    product: function (v) { return v ? "" : "Choose a product."; },
    qty: function (v) { var n = Number(v); return Number.isInteger(n) && n >= 1 ? "" : "Enter a quantity of 1 or more whole pieces."; }
  };

  function check(field) {
    var rule = rules[field.name];
    if (!rule) return true;
    var msg = rule(field.value);
    var err = document.getElementById("e-" + field.name);
    err.textContent = msg;
    if (msg) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
    return !msg;
  }

  form.addEventListener("blur", function (e) {
    if (e.target.name in rules && e.target.value !== "") check(e.target);
  }, true);
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") === "true") check(e.target);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      var field = form.elements[name];
      if (!check(field) && !firstBad) firstBad = field;
    });
    if (firstBad) { success.hidden = true; firstBad.focus(); return; }

    var data = new FormData(form);
    success.innerHTML = "";
    var title = document.createElement("strong");
    title.textContent = "Enquiry checked: " + data.get("qty") + " x " + data.get("product");
    var body = document.createElement("p");
    body.innerHTML = 'This is a design concept, so nothing was sent. To place this enquiry with AIPL, call <a href="tel:+917836026666">+91-78360 26666</a> or email <a href="mailto:info@aiplimited.com">info@aiplimited.com</a>.';
    success.appendChild(title);
    success.appendChild(body);
    success.hidden = false;
    success.focus();
    form.reset();
  });
})();
