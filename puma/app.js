/* Puma concept: menu, capability matrix filter, materials explorer, drag-and-drop RFQ (client-side only, nothing uploaded). */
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
  window.matchMedia("(min-width: 880px)").addEventListener("change", function () { setMenu(false); });

  var rfqMat = document.getElementById("rfq-mat");

  /* Capability matrix */
  var rows = Array.prototype.slice.call(document.querySelectorAll("#pl-body tr"));
  var procBtns = document.querySelectorAll(".plant .seg button");
  var plMat = document.getElementById("pl-mat");
  var plStatus = document.getElementById("pl-status");
  var plNote = document.getElementById("pl-matnote");
  var proc = "all";
  function filterPlant() {
    var n = 0;
    rows.forEach(function (tr) {
      var ok = proc === "all" || tr.dataset.proc.split(" ").indexOf(proc) !== -1;
      tr.hidden = !ok; if (ok) n++;
    });
    plStatus.textContent = n + " of " + rows.length + " plant items" + (proc === "all" ? "" : " · " + proc);
    var m = plMat.value;
    plNote.hidden = !m;
    if (m) {
      plNote.textContent = m + " is on Puma’s materials list. Which machine suits a given part in " + m.toLowerCase() + " is not published, so Puma would confirm it per job (placeholder). ";
      var b = document.createElement("button");
      b.type = "button"; b.textContent = "Use " + m + " in my RFQ";
      b.addEventListener("click", function () { useMaterial(m); });
      plNote.appendChild(b);
    }
  }
  procBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      proc = b.dataset.proc;
      procBtns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      filterPlant();
    });
  });
  plMat.addEventListener("change", function () { filterPlant(); selectMat(plMat.value, false); });

  /* Materials explorer */
  var matItems = Array.prototype.slice.call(document.querySelectorAll("#mat-list li"));
  var matBtns = document.querySelectorAll(".mat");
  var grpBtns = document.querySelectorAll(".materials .seg button");
  var mpGroup = document.getElementById("mp-group");
  var mpName = document.getElementById("mp-name");
  var mpListed = document.getElementById("mp-listed");
  var mpUse = document.getElementById("mp-use");
  var chosen = "";
  grpBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      grpBtns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      matItems.forEach(function (li) { li.hidden = !(b.dataset.mgrp === "all" || li.dataset.mgrp === b.dataset.mgrp); });
    });
  });
  function selectMat(m, syncMatrix) {
    chosen = m;
    var el = null;
    matBtns.forEach(function (x) { var on = x.dataset.mat === m; x.setAttribute("aria-pressed", String(on)); if (on) el = x; });
    if (!el) {
      mpGroup.textContent = "Select a material";
      mpName.textContent = "Choose a material to see what Puma states about it";
      mpListed.textContent = "—";
      mpUse.disabled = true;
      return;
    }
    var complex = el.parentNode.dataset.mgrp === "complex";
    mpGroup.textContent = complex ? "Complex material" : "Everyday metal";
    mpName.textContent = m;
    mpListed.textContent = complex ? "Yes, among the complex materials Puma machines" : "Yes, among Puma’s standard materials";
    mpUse.disabled = false;
    if (syncMatrix) { plMat.value = m; filterPlant(); }
  }
  matBtns.forEach(function (b) {
    b.addEventListener("click", function () { selectMat(b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.mat, true); if (!chosen) { plMat.value = ""; filterPlant(); } });
  });
  function useMaterial(m) {
    rfqMat.value = m;
    document.getElementById("rfq").scrollIntoView();
    rfqMat.focus({ preventScroll: true });
  }
  mpUse.addEventListener("click", function () { if (chosen) useMaterial(chosen); });

  /* RFQ: files (preview only) */
  var form = document.getElementById("rfq-form");
  var drop = document.getElementById("drop");
  var input = document.getElementById("files");
  var list = document.getElementById("file-list");
  var files = [];
  function fmt(n) { return n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : (n / 1048576).toFixed(1) + " MB"; }
  function renderFiles() {
    list.innerHTML = "";
    files.forEach(function (f, i) {
      var li = document.createElement("li");
      var nm = document.createElement("span"); nm.className = "fname"; nm.textContent = f.name; nm.title = f.name;
      var sz = document.createElement("span"); sz.className = "fsize"; sz.textContent = fmt(f.size);
      var rm = document.createElement("button"); rm.type = "button"; rm.textContent = "Remove"; rm.setAttribute("aria-label", "Remove " + f.name);
      rm.addEventListener("click", function () {
        files.splice(i, 1); renderFiles();
        (list.querySelector("button") || document.querySelector('label[for="files"]')).focus();
      });
      li.appendChild(nm); li.appendChild(sz); li.appendChild(rm);
      list.appendChild(li);
    });
  }
  function addFiles(fl) {
    Array.prototype.forEach.call(fl, function (f) {
      if (!files.some(function (x) { return x.name === f.name && x.size === f.size; })) files.push({ name: f.name, size: f.size });
    });
    renderFiles();
  }
  input.addEventListener("change", function () { addFiles(input.files); input.value = ""; });
  ["dragenter", "dragover"].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); });
  });
  ["dragleave", "dragend"].forEach(function (ev) {
    drop.addEventListener(ev, function () { drop.classList.remove("over"); });
  });
  drop.addEventListener("drop", function (e) {
    e.preventDefault(); drop.classList.remove("over");
    if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });
  /* Stop a missed drop from navigating away to the file */
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("drop", function (e) { e.preventDefault(); });

  /* RFQ: validation */
  var msg = form.querySelector(".form-msg");
  var done = form.querySelector(".done");
  var doneDetail = document.getElementById("done-detail");
  function errFor(el) { return document.getElementById(el.getAttribute("aria-describedby")); }
  function check(el) {
    var text = "";
    if (el.type === "checkbox") { if (!el.checked) text = "Please tick to confirm."; }
    else if (!el.value.trim()) text = "This field is required.";
    else if (el.type === "email" && !el.checkValidity()) text = "Enter a valid email address.";
    else if (el.type === "number" && !el.checkValidity()) text = "Enter a whole number of 1 or more.";
    el.setAttribute("aria-invalid", String(!!text));
    var e = errFor(el);
    if (e) { e.textContent = text; e.hidden = !text; }
    return !text;
  }
  var req = Array.prototype.slice.call(form.querySelectorAll("[required]"));
  req.forEach(function (el) {
    el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", function () {
      if (el.getAttribute("aria-invalid") === "true") check(el);
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = req.filter(function (el) { return !check(el); });
    if (bad.length) {
      msg.hidden = false;
      msg.textContent = "Please fix " + bad.length + (bad.length === 1 ? " field" : " fields") + " before sending.";
      done.hidden = true;
      bad[0].focus();
      return;
    }
    var n = files.length;
    doneDetail.textContent = "Nothing left your browser" + (n ? ", and your " + n + (n === 1 ? " file was" : " files were") + " not uploaded." : ".");
    sending = true;
    form.reset();
    sending = false;
    resetState();
    done.hidden = false;
    done.focus();
  });
  function resetState() {
    files = []; renderFiles();
    msg.hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    form.querySelectorAll(".err").forEach(function (el) { el.hidden = true; el.textContent = ""; });
  }
  var sending = false;
  form.addEventListener("reset", function () {
    if (sending) return;
    setTimeout(function () { resetState(); done.hidden = true; }, 0);
  });

  filterPlant();
})();
