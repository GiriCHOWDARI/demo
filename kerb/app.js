/* Kerb Machinery concept: menu, parts filter + add-to-request, demo placeholder, state picker, sample-only forms. */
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
  window.matchMedia("(min-width: 880px)").addEventListener("change", function () { setMenu(false); });

  /* Parts filter */
  var filter = document.getElementById("part-filter");
  var parts = Array.prototype.slice.call(document.querySelectorAll("#part-list li"));
  var status = document.getElementById("parts-status");
  filter.addEventListener("change", function () {
    var v = filter.value, n = 0;
    parts.forEach(function (li) {
      var ok = v === "all" || li.dataset.cat === v;
      li.hidden = !ok;
      if (ok) n++;
    });
    status.textContent = n + " sample parts shown";
  });

  /* Add to request */
  var partsField = document.getElementById("parts-field");
  parts.forEach(function (li) {
    var b = li.querySelector(".add");
    b.addEventListener("click", function () {
      var name = li.querySelector("h3").textContent;
      var lines = partsField.value.split("\n").filter(Boolean);
      if (lines.indexOf(name) === -1) lines.push(name);
      partsField.value = lines.join("\n");
      partsField.removeAttribute("aria-invalid");
      b.classList.add("added");
      b.textContent = "Added";
      status.textContent = name + " added to the request form";
    });
  });

  /* Demo placeholder */
  var play = document.getElementById("play-btn");
  var demoMsg = document.getElementById("demo-msg");
  play.addEventListener("click", function () {
    demoMsg.textContent = "Sample placeholder: a real K40 demo video would play here.";
  });

  /* State picker syncs with enquiry form */
  var stateBtns = document.querySelectorAll(".states button");
  var stateSelect = document.getElementById("state-select");
  function setState(s) {
    stateBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.state === s)); });
    stateSelect.value = s;
    if (s) stateSelect.removeAttribute("aria-invalid");
  }
  stateBtns.forEach(function (b) { b.addEventListener("click", function () { setState(b.dataset.state); }); });
  stateSelect.addEventListener("change", function () { setState(stateSelect.value); });

  /* Sample-only forms */
  function wire(form, onReset) {
    var msg = form.querySelector(".form-msg");
    var done = form.querySelector(".done");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = [];
      form.querySelectorAll("input, select, textarea").forEach(function (el) {
        var invalid = !el.checkValidity();
        el.setAttribute("aria-invalid", String(invalid));
        if (invalid) bad.push(el);
      });
      if (bad.length) {
        done.hidden = true;
        msg.hidden = false;
        msg.textContent = "Please complete the highlighted fields (" + bad.length + ").";
        bad[0].focus();
        return;
      }
      msg.hidden = true;
      form.reset();
      form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
      if (onReset) onReset();
      done.hidden = false;
      done.focus();
    });
  }
  wire(document.getElementById("parts-form"), function () {
    document.querySelectorAll(".add.added").forEach(function (b) { b.classList.remove("added"); b.textContent = "Add to request"; });
  });
  wire(document.getElementById("enq-form"), function () { setState(""); });
})();
