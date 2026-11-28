(function () {
  "use strict";
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(name, attrs, parent) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- Folded bellow drawing ----------
     Each pleat face keeps a constant fabric length, so as the cover
     extends the folds get flatter and wider (illustrative only). */
  function drawBellow(g, x0, x1, yTop, yBot, folds, faceLen, gradA, gradB) {
    while (g.firstChild) g.removeChild(g.firstChild);
    var halves = folds * 2;
    var pitch = (x1 - x0) / halves;
    var depth = Math.sqrt(Math.max(faceLen * faceLen - pitch * pitch, 0));
    var lift = depth * 0.42;
    for (var i = 0; i < halves; i++) {
      var a = x0 + i * pitch, b = a + pitch;
      var aPeak = i % 2 === 0;
      var ta = aPeak ? yTop : yTop + lift, tb = aPeak ? yTop + lift : yTop;
      var ba = aPeak ? yBot : yBot - lift * 0.5, bb = aPeak ? yBot - lift * 0.5 : yBot;
      el("polygon", {
        points: a + "," + ta + " " + b + "," + tb + " " + b + "," + bb + " " + a + "," + ba,
        fill: "url(#" + (aPeak ? gradA : gradB) + ")"
      }, g);
    }
    for (var j = 0; j <= halves; j += 2) {
      var x = x0 + j * pitch;
      el("line", { x1: x, y1: yTop, x2: x, y2: yBot, style: "stroke:var(--fold-lo)", "stroke-width": 1.2, opacity: 0.6 }, g);
    }
  }

  function defs(svg, idA, idB) {
    var d = el("defs", {}, svg);
    var a = el("linearGradient", { id: idA, x1: 0, x2: 0, y1: 0, y2: 1 }, d);
    el("stop", { offset: 0, style: "stop-color:var(--fold-hi)" }, a);
    el("stop", { offset: 1, style: "stop-color:var(--fold-mid)" }, a);
    var b = el("linearGradient", { id: idB, x1: 0, x2: 0, y1: 0, y2: 1 }, d);
    el("stop", { offset: 0, style: "stop-color:var(--fold-mid)" }, b);
    el("stop", { offset: 1, style: "stop-color:var(--fold-lo)" }, b);
  }

  /* ---------- Hero rig ---------- */
  var rig = document.getElementById("rig");
  var slider = document.getElementById("stroke");
  if (rig && slider) {
    defs(rig, "rigA", "rigB");
    var scene = el("g", {}, rig);
    var bellowG, table, dimLine, dimText, minX, maxX, W, TW, folds;
    function buildRig() {
      while (scene.firstChild) scene.removeChild(scene.firstChild);
      var narrow = rig.getBoundingClientRect().width < 700;
      W = narrow ? 620 : 1200; TW = narrow ? 170 : 280; folds = narrow ? 8 : 13;
      rig.setAttribute("viewBox", "0 0 " + W + " 260");
      el("rect", { x: 10, y: 200, width: W - 20, height: 26, rx: 3, "class": "bed" }, scene);
      el("rect", { x: 10, y: 222, width: W - 20, height: 8, rx: 2, "class": "bed-edge" }, scene);
      el("rect", { x: 20, y: 30, width: 76, height: 170, rx: 4, "class": "column" }, scene);
      el("rect", { x: 84, y: 62, width: 14, height: 140, rx: 2, "class": "plate" }, scene);
      bellowG = el("g", {}, scene);
      table = el("g", {}, scene);
      el("rect", { x: 0, y: 92, width: TW, height: 108, rx: 4, "class": "table" }, table);
      el("rect", { x: 0, y: 80, width: TW, height: 16, rx: 3, "class": "table-top" }, table);
      for (var s = 0; s < Math.floor(TW / 80); s++) el("rect", { x: 25 + s * 80, y: 84, width: 40, height: 6, rx: 2, "class": "slot" }, table);
      el("rect", { x: -12, y: 62, width: 14, height: 140, rx: 2, "class": "plate" }, table);
      el("circle", { cx: -5, cy: 76, r: 3.2, "class": "bolt" }, table);
      el("circle", { cx: -5, cy: 188, r: 3.2, "class": "bolt" }, table);
      dimLine = el("path", { "class": "dim" }, scene);
      dimText = el("text", { "class": "dim-text", y: 22, "text-anchor": "middle" }, scene);
      dimText.textContent = "stroke";
      minX = 98 + (narrow ? 80 : 120); maxX = W - 10 - TW;
    }
    function renderRig() {
      var t = Number(slider.value) / 100;
      var tx = minX + (maxX - minX) * t;
      table.setAttribute("transform", "translate(" + tx + ",0)");
      drawBellow(bellowG, 98, tx - 12, 66, 198, folds, 34, "rigA", "rigB");
      var y = 40, xa = 98, xb = tx - 12;
      dimLine.setAttribute("d", "M" + xa + " " + (y - 8) + "v16M" + xb + " " + (y - 8) + "v16M" + xa + " " + y + "H" + xb);
      dimText.setAttribute("x", (xa + xb) / 2);
      slider.setAttribute("aria-valuetext", Math.round(t * 100) + "% extended");
    }
    buildRig();
    var lastW = W, rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { buildRig(); if (W !== lastW) { lastW = W; } renderRig(); }, 120);
    });
    slider.addEventListener("input", renderRig);
    renderRig();

    // One orchestrated moment on load: the table travels out once.
    if (!reduceMotion) {
      var start = null, from = 8, to = 62, dur = 1600;
      slider.value = from; renderRig();
      var touched = false;
      slider.addEventListener("pointerdown", function () { touched = true; }, { once: true });
      slider.addEventListener("keydown", function () { touched = true; }, { once: true });
      var step = function (ts) {
        if (touched) return;
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        slider.value = from + (to - from) * e;
        renderRig();
        if (p < 1) requestAnimationFrame(step);
      };
      setTimeout(function () { requestAnimationFrame(step); }, 350);
    }
  }

  /* ---------- Product mini bellow ---------- */
  var mini = document.getElementById("mini-bellow");
  if (mini) drawBellow(mini, 36, 364, 58, 168, 11, 22, "pleatA", "pleatB");

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    };
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); toggle.focus(); }
    });
  }

  /* ---------- Field helpers ---------- */
  function setErr(input, msg) {
    var err = document.getElementById(input.id + "-err");
    if (err) err.textContent = msg || "";
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    return !msg;
  }

  /* ---------- Custom size configurator ---------- */
  var cfg = document.getElementById("config-form");
  var list = document.getElementById("summary-list");
  var empty = document.getElementById("summary-empty");
  var actions = document.getElementById("summary-actions");
  var copyStatus = document.getElementById("copy-status");
  var summaryText = "";

  document.querySelectorAll("[data-preset]").forEach(function (a) {
    a.addEventListener("click", function () {
      var r = cfg.querySelector('input[name="coverType"][value="' + a.getAttribute("data-preset") + '"]');
      if (r) r.checked = true;
    });
  });

  function dimCheck(input, label) {
    var v = input.value.trim();
    if (v === "") return setErr(input, "");
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return setErr(input, label + " should be a number above 0, in mm.");
    return setErr(input, "");
  }

  if (cfg) {
    var dimsDef = [["stroke-len", "Stroke length"], ["closed-len", "Closed length"], ["width", "Width"]];
    dimsDef.forEach(function (d) {
      var i = document.getElementById(d[0]);
      i.addEventListener("blur", function () { dimCheck(i, d[1]); });
    });

    cfg.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, firstBad = null;
      dimsDef.forEach(function (d) {
        var i = document.getElementById(d[0]);
        if (!dimCheck(i, d[1])) { ok = false; firstBad = firstBad || i; }
      });
      if (!ok) { firstBad.focus(); return; }

      var fd = new FormData(cfg);
      var mm = function (v) { return v ? v + " mm" : ""; };
      var rows = [
        ["Cover type", fd.get("coverType")],
        ["Machine type", fd.get("machineType")],
        ["Stroke length", mm(fd.get("stroke"))],
        ["Closed length", mm(fd.get("closed"))],
        ["Width", mm(fd.get("width"))],
        ["Material", fd.get("material") || "No preference, please advise"],
        ["Notes", (fd.get("notes") || "").trim()]
      ];
      list.innerHTML = "";
      var lines = ["Custom size request"];
      rows.forEach(function (r) {
        var wrap = document.createElement("div");
        var dt = document.createElement("dt"); dt.textContent = r[0];
        var dd = document.createElement("dd");
        if (r[1]) dd.textContent = r[1]; else { dd.textContent = "Not given"; dd.className = "blank"; }
        wrap.appendChild(dt); wrap.appendChild(dd); list.appendChild(wrap);
        lines.push(r[0] + ": " + (r[1] || "not given"));
      });
      summaryText = lines.join("\n");
      list.hidden = false; actions.hidden = false; empty.hidden = true;
      copyStatus.textContent = "";
      if (window.innerWidth < 960) document.getElementById("summary-title").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });

    document.getElementById("use-summary").addEventListener("click", function () {
      var msg = document.getElementById("e-msg");
      msg.value = summaryText + (msg.value.trim() ? "\n\n" + msg.value : "");
      setErr(msg, "");
      document.getElementById("contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(function () { document.getElementById("e-name").focus({ preventScroll: true }); }, reduceMotion ? 0 : 500);
    });

    document.getElementById("copy-summary").addEventListener("click", function () {
      var done = function () { copyStatus.textContent = "Summary copied."; };
      var fail = function () { copyStatus.textContent = "Couldn't copy here. Use Add to enquiry instead."; };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(summaryText).then(done, fail);
        else fail();
      } catch (err) { fail(); }
    });
  }

  /* ---------- Enquiry form ---------- */
  var form = document.getElementById("enquiry");
  if (form) {
    var okBox = document.getElementById("enquiry-ok");
    var checks = {
      "e-name": function (v) { return v.trim().length < 2 ? "Enter your name." : ""; },
      "e-email": function (v) {
        if (!v.trim()) return "Enter an email address so the team can reply.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Check the email address, for example name@company.com.";
      },
      "e-phone": function (v) {
        if (!v.trim()) return "";
        var digits = v.replace(/[^\d]/g, "");
        return /^[\d\s+()-]+$/.test(v) && digits.length >= 7 && digits.length <= 15 ? "" : "Use digits only, 7 to 15 of them, with + or spaces if needed.";
      },
      "e-msg": function (v) { return v.trim().length < 10 ? "Describe the machine or cover you need, in at least 10 characters." : ""; }
    };
    Object.keys(checks).forEach(function (id) {
      var i = document.getElementById(id);
      i.addEventListener("blur", function () { if (i.value) setErr(i, checks[id](i.value)); });
      i.addEventListener("input", function () { if (i.getAttribute("aria-invalid")) setErr(i, checks[id](i.value)); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(checks).forEach(function (id) {
        var i = document.getElementById(id);
        if (!setErr(i, checks[id](i.value)) && !first) first = i;
      });
      if (first) { okBox.hidden = true; first.focus(); return; }
      document.getElementById("ok-name").textContent = document.getElementById("e-name").value.trim();
      form.reset();
      okBox.hidden = false;
      okBox.focus();
    });
  }
})();
