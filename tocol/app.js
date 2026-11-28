(function () {
  "use strict";
  var SVGNS = "http://www.w3.org/2000/svg";

  // Hero rotor: draw blades and bolt circle, then run one spin-down on load
  var blades = document.getElementById("blades");
  var bolts = document.getElementById("bolts");
  if (blades && bolts) {
    for (var i = 0; i < 24; i++) {
      var u = document.createElementNS(SVGNS, "use");
      u.setAttribute("href", "#blade");
      u.setAttribute("transform", "rotate(" + (i * 15) + " 240 240)");
      blades.appendChild(u);
    }
    for (var j = 0; j < 8; j++) {
      var a = (j * 45) * Math.PI / 180;
      var c = document.createElementNS(SVGNS, "circle");
      c.setAttribute("cx", (240 + 62 * Math.cos(a)).toFixed(2));
      c.setAttribute("cy", (240 + 62 * Math.sin(a)).toFixed(2));
      c.setAttribute("r", "5");
      bolts.appendChild(c);
    }
    document.documentElement.classList.add("js");
  }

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
  window.matchMedia("(min-width: 900px)").addEventListener("change", function (m) { if (m.matches) setNav(false); });

  // Prefill the RFQ from links and matrix buttons
  var form = document.getElementById("rfq-form");
  var verticalSel = document.getElementById("f-vertical");
  var materialSel = document.getElementById("f-material");
  function goToForm() {
    document.getElementById("rfq").scrollIntoView({ block: "start" });
    setTimeout(function () { document.getElementById("f-name").focus({ preventScroll: true }); }, 350);
  }
  document.querySelectorAll("[data-vertical]").forEach(function (link) {
    link.addEventListener("click", function () {
      verticalSel.value = link.dataset.vertical;
      setTimeout(function () { document.getElementById("f-name").focus({ preventScroll: true }); }, 350);
    });
  });
  document.querySelectorAll(".pick").forEach(function (btn) {
    btn.addEventListener("click", function () {
      materialSel.value = btn.dataset.material;
      if (!verticalSel.value) verticalSel.value = "Aerospace";
      goToForm();
    });
  });

  // Drawing picker: show the chosen file name only. Nothing is read or uploaded.
  var fileInput = document.getElementById("f-drawing");
  var fileName = document.getElementById("file-name");
  function showFile() {
    var f = fileInput.files && fileInput.files[0];
    fileName.textContent = f ? f.name + " (selected, not uploaded)" : "No file chosen";
    fileName.classList.toggle("has-file", !!f);
  }
  fileInput.addEventListener("change", showFile);

  // Validation: client-side only, nothing is sent
  var success = document.getElementById("form-success");
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Enter your name."; },
    company: function (v) { return v.trim().length >= 2 ? "" : "Enter your organisation's name."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter an email address like name@company.com."; },
    phone: function (v) { var d = v.replace(/\D/g, ""); return d.length >= 10 && d.length <= 13 ? "" : "Enter a phone number with 10 to 13 digits."; },
    vertical: function (v) { return v ? "" : "Choose a line of work, or Not sure."; },
    qty: function (v) { var n = Number(v); return v !== "" && Number.isInteger(n) && n >= 1 ? "" : "Enter a quantity of 1 or more."; }
  };

  function check(field) {
    var rule = rules[field.name];
    if (!rule) return true;
    var msg = rule(field.value);
    document.getElementById("e-" + field.name).textContent = msg;
    if (msg) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
    return !msg;
  }

  form.addEventListener("blur", function (e) {
    if (e.target.name in rules && e.target.value !== "") check(e.target);
  }, true);
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") === "true") check(e.target);
  });
  form.addEventListener("change", function (e) {
    if (e.target.tagName === "SELECT" && e.target.getAttribute("aria-invalid") === "true") check(e.target);
  });

  function el(tag, text) { var n = document.createElement(tag); if (text) n.textContent = text; return n; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      var field = form.elements[name];
      if (!check(field) && !firstBad) firstBad = field;
    });
    if (firstBad) { success.hidden = true; firstBad.focus(); return; }

    var d = new FormData(form);
    var f = fileInput.files && fileInput.files[0];
    success.innerHTML = "";
    success.appendChild(el("strong", "Request checked. Nothing was sent."));
    var list = el("ul");
    list.appendChild(el("li", d.get("qty") + " x " + d.get("vertical") + (d.get("material") ? ", " + d.get("material") : "")));
    list.appendChild(el("li", f ? "Drawing chosen: " + f.name + " (not uploaded)" : "No drawing chosen"));
    list.appendChild(el("li", d.get("nda") ? "NDA requested before drawings are shared" : "No NDA requested"));
    success.appendChild(list);
    var p = el("p");
    p.appendChild(document.createTextNode("This is a design concept. To send this request to Tocol, call "));
    var tel = el("a", "080-2836 1018"); tel.href = "tel:+918028361018"; p.appendChild(tel);
    p.appendChild(document.createTextNode(" or email "));
    var mail = el("a", "contact@tmtpl.com"); mail.href = "mailto:contact@tmtpl.com"; p.appendChild(mail);
    p.appendChild(document.createTextNode("."));
    success.appendChild(p);
    success.hidden = false;
    success.focus();
    form.reset();
    showFile();
  });
})();
