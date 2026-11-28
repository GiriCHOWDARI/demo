/* Hotel PR Grand — redesign concept. Front-end only: nothing is sent to a server. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var PHONE = "919666639360";
  var EMAIL = "info@hotelprgrand.com";
  var FEATURES = ["Air conditioner", "Big TV", "WiFi", "Door key", "Coffee maker", "Tissue box", "Hairdryer", "Free parking"];
  var ROOMS = {
    single:   { name: "Single Room",       rate: 1600, beds: 1, bedsLabel: "1 bed",        size: 30, parking: "Car parking",        note: "" },
    double:   { name: "Double Room",       rate: 2000, beds: 3, bedsLabel: "Up to 3 beds", size: 50, parking: "Car parking",        note: "Big windows with a cityscape and nature view." },
    family:   { name: "Family Suite Room", rate: 2500, beds: 2, bedsLabel: "2 beds",       size: 50, parking: "Motorcycle parking", note: "" },
    standard: { name: "Standard Room",     rate: 3000, beds: 2, bedsLabel: "2 beds",       size: 48, parking: "Car parking",        note: "" }
  };
  var ORDER = ["single", "double", "family", "standard"];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inr = function (n) { return "₹" + n.toLocaleString("en-IN"); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Toast ---------- */
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  /* ---------- Header: menu, compact, scroll-spy ---------- */
  var header = $("#header"), menuBtn = $(".menu-btn"), nav = $("#nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    $(".menu-txt", menuBtn).textContent = open ? "Close" : "Menu";
  }
  menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
  });
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 12); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var navLinks = $$('.nav a[href^="#"]');
  var spyTargets = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  function spy() {
    var y = window.scrollY + window.innerHeight * 0.35, current = null;
    spyTargets.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = spyTargets[spyTargets.length - 1].id;
    navLinks.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + current;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  window.addEventListener("resize", spy);
  spy();

  /* ---------- Booking request ---------- */
  var form = $("#booking"), cin = $("#checkin"), cout = $("#checkout"), guests = $("#guests"),
      roomSel = $("#roomtype"), roomsN = $("#roomcount"), err = $("#date-err"),
      waBtn = $("#wa-btn"), mailBtn = $("#mail-btn"), barWa = $("#bar-wa");

  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function parse(v) { if (!v) return null; var p = v.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function nice(v) { var d = parse(v); return d ? d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : ""; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }

  var today = new Date(); today.setHours(0, 0, 0, 0);
  cin.min = iso(today);
  cout.min = iso(addDays(today, 1));

  function state() {
    var a = parse(cin.value), b = parse(cout.value), r = ROOMS[roomSel.value], n = +roomsN.value;
    var s = { room: r, rooms: n, guests: guests.value, nights: 0, total: 0, error: "" };
    if (a && a < today) s.error = "Check-in can’t be in the past.";
    else if (a && b && b <= a) s.error = "Check-out must be after check-in.";
    else if (a && b) { s.nights = Math.round((b - a) / 864e5); s.total = s.nights * r.rate * n; }
    return s;
  }

  function message(s) {
    var lines = [
      "Hello Hotel PR Grand, I’d like to request a booking.",
      "",
      "Room: " + s.room.name + (s.rooms > 1 ? " × " + s.rooms : ""),
      "Check-in: " + nice(cin.value),
      "Check-out: " + nice(cout.value) + " (" + s.nights + " night" + (s.nights === 1 ? "" : "s") + ")",
      "Guests: " + s.guests,
      "Indicative total: " + inr(s.total) + " (from listed rates — please confirm the final rate)",
      "",
      "Name: ",
      "Please confirm availability. Thank you."
    ];
    return lines.join("\n");
  }

  function update() {
    var s = state();
    cout.min = cin.value ? iso(addDays(parse(cin.value), 1)) : iso(addDays(today, 1));
    err.hidden = !s.error;
    err.textContent = s.error;
    cout.setAttribute("aria-invalid", s.error && s.error.indexOf("Check-out") === 0 ? "true" : "false");
    cin.setAttribute("aria-invalid", s.error && s.error.indexOf("Check-in") === 0 ? "true" : "false");
    $("#q-nights").textContent = s.nights ? s.nights : "–";
    $("#q-nights-l").textContent = s.nights === 1 ? "night" : "nights";
    $("#q-total").textContent = s.nights ? inr(s.total) : (s.error ? "—" : "Choose dates");
    var ok = s.nights > 0;
    var msg = ok ? message(s) : "Hello Hotel PR Grand, I’d like to enquire about a room booking.";
    waBtn.href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg);
    barWa.href = waBtn.href;
    mailBtn.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Booking request – " + s.room.name + (ok ? " – " + nice(cin.value) : "")) + "&body=" + encodeURIComponent(msg);
    waBtn.setAttribute("aria-disabled", ok ? "false" : "true");
    return s;
  }

  function guard(e) {
    var s = update();
    if (s.nights > 0) return;
    e.preventDefault();
    if (!s.error) { err.textContent = !cin.value ? "Please choose a check-in date." : "Please choose a check-out date."; err.hidden = false; }
    (!cin.value || s.error.indexOf("Check-in") === 0 ? cin : cout).focus();
  }
  waBtn.addEventListener("click", guard);
  mailBtn.addEventListener("click", guard);

  cin.addEventListener("change", function () {
    var a = parse(cin.value), b = parse(cout.value);
    if (a && (!b || b <= a)) cout.value = iso(addDays(a, 1));
    update();
  });
  [cout, guests, roomSel, roomsN].forEach(function (el) { el.addEventListener("change", update); el.addEventListener("input", update); });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  update();

  function requestRoom(id) {
    roomSel.value = id;
    update();
    form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    setTimeout(function () { (cin.value ? waBtn : cin).focus({ preventScroll: true }); }, reduce ? 0 : 450);
    toast(ROOMS[id].name + " selected — choose your dates");
  }

  /* ---------- Rooms: filter & sort ---------- */
  var list = $("#room-list"), cards = $$(".room", list), sortSel = $("#sort"), countEl = $("#room-count");
  function applyRooms() {
    var f = ($('input[name="bedfilter"]:checked') || {}).value || "all";
    var by = sortSel.value;
    var sorted = cards.slice().sort(function (a, b) {
      var A = ROOMS[a.dataset.id], B = ROOMS[b.dataset.id];
      if (by === "price-asc") return A.rate - B.rate;
      if (by === "price-desc") return B.rate - A.rate;
      if (by === "beds-desc") return B.beds - A.beds || A.rate - B.rate;
      if (by === "size-desc") return B.size - A.size || A.rate - B.rate;
      return ORDER.indexOf(a.dataset.id) - ORDER.indexOf(b.dataset.id);
    });
    var shown = 0;
    sorted.forEach(function (c) {
      var beds = ROOMS[c.dataset.id].beds;
      var show = f === "all" || (f === "1" && beds === 1) || (f === "2" && beds >= 2) || (f === "3" && beds >= 3);
      c.hidden = !show;
      if (show) shown++;
      list.appendChild(c);
    });
    countEl.textContent = shown + (shown === 1 ? " room shown" : " rooms shown");
  }
  $$('input[name="bedfilter"]').forEach(function (r) { r.addEventListener("change", applyRooms); });
  sortSel.addEventListener("change", applyRooms);

  /* ---------- Dialogs ---------- */
  function openDlg(d) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); }
  $$("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.closest("[data-close]")) d.close();
    });
  });

  var roomDlg = $("#room-dlg"), dlgBody = $("#dlg-body");
  function showDetail(id) {
    var r = ROOMS[id], card = $('.room[data-id="' + id + '"]');
    var art = $(".room-art", card).cloneNode(true);
    art.className = "dlg-art";
    dlgBody.innerHTML =
      '<h2 id="dlg-title">' + r.name + "</h2>" +
      '<ul class="specs"><li><span>Beds</span>' + r.bedsLabel + "</li><li><span>Size</span>" + r.size + " sqm</li><li><span>Parking</span>" + r.parking.replace(" parking", "") + "</li></ul>" +
      (r.note ? "<p>" + r.note + "</p>" : "") +
      "<h3>Room features listed by the hotel</h3>" +
      '<ul class="feat-list">' + FEATURES.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
      '<p class="price"><small>from</small> ' + inr(r.rate) + ' <small>/ night · indicative, confirm with hotel</small></p>' +
      '<div class="dlg-actions"><button type="button" class="btn btn-solid" data-request-dlg="' + id + '">Request this room</button>' +
      '<a class="btn btn-ghost" href="tel:+919666639360">Call 96666 39360</a></div>';
    dlgBody.insertBefore(art, dlgBody.children[1]);
    openDlg(roomDlg);
    $(".dlg-x", roomDlg).focus();
  }
  dlgBody.addEventListener("click", function (e) {
    var b = e.target.closest("[data-request-dlg]");
    if (b) { roomDlg.close(); requestRoom(b.getAttribute("data-request-dlg")); }
  });

  list.addEventListener("click", function (e) {
    var req = e.target.closest("[data-request]"), det = e.target.closest("[data-detail]");
    if (req) requestRoom(req.getAttribute("data-request"));
    if (det) showDetail(det.getAttribute("data-detail"));
  });

  /* ---------- Compare (max 2) ---------- */
  var boxes = $$("[data-compare]"), drawer = $("#cmp-drawer"), cmpNames = $("#cmp-names"), cmpGo = $("#cmp-go");
  function picked() { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.getAttribute("data-compare"); }); }
  function syncCompare() {
    var p = picked();
    boxes.forEach(function (b) { b.disabled = !b.checked && p.length >= 2; });
    drawer.hidden = p.length === 0;
    cmpGo.disabled = p.length < 2;
    cmpNames.innerHTML = p.length === 1
      ? "<b>" + ROOMS[p[0]].name + "</b> — pick one more to compare"
      : p.length === 2 ? "<b>" + ROOMS[p[0]].name + "</b> vs <b>" + ROOMS[p[1]].name + "</b>" : "";
  }
  boxes.forEach(function (b) { b.addEventListener("change", syncCompare); });
  $("#cmp-clear").addEventListener("click", function () { boxes.forEach(function (b) { b.checked = false; }); syncCompare(); });
  cmpGo.addEventListener("click", function () {
    var p = picked(); if (p.length < 2) return;
    var a = ROOMS[p[0]], b = ROOMS[p[1]];
    function cell(va, vb, better) {
      var ca = better === "low" ? va < vb : better === "high" ? va > vb : false;
      var cb = better === "low" ? vb < va : better === "high" ? vb > va : false;
      return [ca ? ' class="best"' : "", cb ? ' class="best"' : ""];
    }
    var pr = cell(a.rate, b.rate, "low"), bd = cell(a.beds, b.beds, "high"), sz = cell(a.size, b.size, "high");
    $("#cmp-body").innerHTML =
      '<div class="cmp-table-wrap"><table class="cmp-table"><thead><tr><td></td><th scope="col">' + a.name + '</th><th scope="col">' + b.name + "</th></tr></thead><tbody>" +
      '<tr><th scope="row">From / night</th><td' + pr[0] + ">" + inr(a.rate) + "</td><td" + pr[1] + ">" + inr(b.rate) + "</td></tr>" +
      '<tr><th scope="row">Beds</th><td' + bd[0] + ">" + a.bedsLabel + "</td><td" + bd[1] + ">" + b.bedsLabel + "</td></tr>" +
      '<tr><th scope="row">Size</th><td' + sz[0] + ">" + a.size + " sqm</td><td" + sz[1] + ">" + b.size + " sqm</td></tr>" +
      '<tr><th scope="row">Parking</th><td>' + a.parking + "</td><td>" + b.parking + "</td></tr>" +
      '<tr><th scope="row">View</th><td>' + (a.note ? "Big windows, cityscape &amp; nature" : "—") + "</td><td>" + (b.note ? "Big windows, cityscape &amp; nature" : "—") + "</td></tr>" +
      '<tr><th scope="row">Features</th><td colspan="2">Both: ' + FEATURES.join(", ") + "</td></tr>" +
      "</tbody></table></div>" +
      '<p class="muted">Rates indicative — confirm with the hotel. Highlighted values are lower price, more beds or more space.</p>' +
      '<div class="dlg-actions"><button type="button" class="btn btn-solid" data-request-dlg="' + p[0] + '">Request ' + a.name + '</button><button type="button" class="btn btn-ghost" data-request-dlg="' + p[1] + '">Request ' + b.name + "</button></div>";
    openDlg($("#cmp-dlg"));
    $("#cmp-dlg .dlg-x").focus();
  });
  $("#cmp-body").addEventListener("click", function (e) {
    var b = e.target.closest("[data-request-dlg]");
    if (b) { $("#cmp-dlg").close(); requestRoom(b.getAttribute("data-request-dlg")); }
  });
  syncCompare();

  /* ---------- Reviews carousel ---------- */
  var track = $("#car-track"), slides = $$(".quote-card", track), prev = $("#car-prev"), next = $("#car-next"), pos = $("#car-pos"), carousel = $("#carousel");
  $("#car-ctrl").hidden = false;
  $("#car-hint").hidden = false;
  function perView() { var w = slides[0].getBoundingClientRect().width; return Math.max(1, Math.round(track.clientWidth / (w + 16))); }
  function index() {
    var left = track.scrollLeft, best = 0, d = Infinity;
    slides.forEach(function (s, i) { var dd = Math.abs(s.offsetLeft - slides[0].offsetLeft - left); if (dd < d) { d = dd; best = i; } });
    return best;
  }
  function maxIndex() { return Math.max(0, slides.length - perView()); }
  function go(i) {
    i = Math.max(0, Math.min(maxIndex(), i));
    track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
  }
  function syncCar() {
    var i = Math.min(index(), maxIndex()), pv = perView();
    prev.disabled = i <= 0;
    next.disabled = i >= maxIndex();
    pos.textContent = pv > 1 ? (i + 1) + "–" + Math.min(slides.length, i + pv) + " / " + slides.length : (i + 1) + " / " + slides.length;
    slides.forEach(function (s, k) { s.setAttribute("aria-hidden", k >= i && k < i + pv ? "false" : "true"); });
  }
  prev.addEventListener("click", function () { go(index() - 1); });
  next.addEventListener("click", function () { go(index() + 1); });
  carousel.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index() - 1); }
    if (e.key === "Home") { e.preventDefault(); go(0); }
    if (e.key === "End") { e.preventDefault(); go(slides.length); }
  });
  var st;
  track.addEventListener("scroll", function () { clearTimeout(st); st = setTimeout(syncCar, 60); }, { passive: true });
  window.addEventListener("resize", syncCar);
  syncCar();

  /* ---------- FAQ accordion ---------- */
  var accBtns = $$("#acc button");
  accBtns.forEach(function (b, i) {
    var panel = document.getElementById(b.getAttribute("aria-controls"));
    panel.hidden = true;
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
    b.addEventListener("keydown", function (e) {
      var t = null;
      if (e.key === "ArrowDown") t = accBtns[(i + 1) % accBtns.length];
      if (e.key === "ArrowUp") t = accBtns[(i - 1 + accBtns.length) % accBtns.length];
      if (e.key === "Home") t = accBtns[0];
      if (e.key === "End") t = accBtns[accBtns.length - 1];
      if (t) { e.preventDefault(); t.focus(); }
    });
  });
  /* open first by default */
  if (accBtns[0]) accBtns[0].click();

  /* ---------- Copy address ---------- */
  var copyBtn = $("#copy-addr");
  copyBtn.hidden = false;
  copyBtn.addEventListener("click", function () {
    var text = $("#addr").textContent.trim();
    function done() { copyBtn.textContent = "Copied ✓"; toast("Address copied"); setTimeout(function () { copyBtn.textContent = "Copy address"; }, 2200); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("Select the address to copy it"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });

  /* ---------- About dialog ---------- */
  $("#about-open").addEventListener("click", function () { openDlg($("#about-dlg")); $("#about-dlg .dlg-x").focus(); });

  /* Book button in action bar focuses the form */
  $(".bar-book").addEventListener("click", function (e) {
    e.preventDefault();
    form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    setTimeout(function () { cin.focus({ preventScroll: true }); }, reduce ? 0 : 450);
  });
})();
