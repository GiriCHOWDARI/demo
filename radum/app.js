/* Radum concept: menu, category grid + product filter/search, cable-type finder, quote basket, sample-only form. */
(function () {
  "use strict";

  /* Menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 880px)").addEventListener("change", function () { setMenu(false); });

  /* Product filter */
  var items = Array.prototype.slice.call(document.querySelectorAll("#p-grid li"));
  var pSearch = document.getElementById("p-search");
  var pCat = document.getElementById("p-cat");
  var pClear = document.getElementById("p-clear");
  var pStatus = document.getElementById("p-status");
  var pNone = document.getElementById("p-none");
  var catBtns = document.querySelectorAll(".cat-grid button");
  var typeFilter = "";

  function applyFilter() {
    var q = pSearch.value.trim().toLowerCase(), c = pCat.value, n = 0;
    items.forEach(function (li) {
      var ok = (c === "all" || li.dataset.cat === c) &&
        (!pClear.checked || li.dataset.clear === "1") &&
        (!typeFilter || li.dataset.type === typeFilter) &&
        (!q || (li.textContent + " " + (li.dataset.type || "") + " " + li.dataset.cat).toLowerCase().indexOf(q) !== -1);
      li.hidden = !ok; if (ok) n++;
    });
    pStatus.textContent = n + (n === 1 ? " sample listing" : " sample listings") + (typeFilter ? " · " + typeFilter + " cable" : "");
    pNone.hidden = n > 0;
    catBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === c)); });
    return n;
  }
  pSearch.addEventListener("input", applyFilter);
  pCat.addEventListener("change", function () { typeFilter = ""; syncChips(""); applyFilter(); });
  pClear.addEventListener("change", applyFilter);
  document.getElementById("p-reset").addEventListener("click", function () {
    pSearch.value = ""; pCat.value = "all"; pClear.checked = false; typeFilter = ""; syncChips(""); applyFilter();
  });
  catBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      pCat.value = pCat.value === b.dataset.cat ? "all" : b.dataset.cat;
      typeFilter = ""; syncChips("");
      applyFilter();
      document.getElementById("products").scrollIntoView();
    });
  });

  /* Hero search feeds product search */
  document.getElementById("hero-search").addEventListener("submit", function (e) {
    e.preventDefault();
    pSearch.value = document.getElementById("hero-q").value;
    pCat.value = "all"; typeFilter = ""; syncChips("");
    applyFilter();
    document.getElementById("products").scrollIntoView();
    pSearch.focus({ preventScroll: true });
  });

  /* Cable-type finder */
  var chips = document.querySelectorAll(".chips button");
  var result = document.getElementById("finder-result");
  function syncChips(t) { chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.type === t)); }); }
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var t = c.dataset.type;
      syncChips(t);
      var matches = items.filter(function (li) { return li.dataset.type === t; });
      result.innerHTML = "";
      var h = document.createElement("h3"); h.textContent = t + " cable";
      var p = document.createElement("p");
      p.textContent = matches.length
        ? matches.length + " sample listing" + (matches.length > 1 ? "s" : "") + " match. The live catalogue would show Radum's full range."
        : "No sample listing for this type yet. Add a general enquiry and Radum can advise on stock.";
      var acts = document.createElement("div"); acts.className = "finder-actions";
      if (matches.length) {
        var show = document.createElement("button"); show.type = "button"; show.className = "primary"; show.textContent = "Show matching listings";
        show.addEventListener("click", function () {
          typeFilter = t; pCat.value = "all"; pSearch.value = ""; pClear.checked = false;
          applyFilter(); document.getElementById("products").scrollIntoView();
        });
        acts.appendChild(show);
      }
      var ask = document.createElement("button"); ask.type = "button"; ask.textContent = "Add “" + t + " cable” enquiry to quote";
      ask.addEventListener("click", function () { addToBasket("enq-" + t, t + " cable (general enquiry)", "Cable enquiry"); ask.textContent = "Added to quote basket"; });
      acts.appendChild(ask);
      result.appendChild(h); result.appendChild(p); result.appendChild(acts);
    });
  });

  /* Quote basket */
  var basket = [];
  var bList = document.getElementById("b-list");
  var bEmpty = document.getElementById("b-empty");
  var bCount = document.getElementById("basket-count");
  function addToBasket(id, name, sub) {
    var f = basket.filter(function (x) { return x.id === id; })[0];
    if (f) f.qty++; else basket.push({ id: id, name: name, sub: sub, qty: 1 });
    renderBasket();
  }
  function renderBasket() {
    bList.innerHTML = "";
    var total = 0;
    basket.forEach(function (x) {
      total += x.qty;
      var li = document.createElement("li");
      var n = document.createElement("span"); n.className = "n"; n.textContent = x.name;
      var s = document.createElement("small"); s.textContent = x.sub + " · POA"; n.appendChild(s);
      var q = document.createElement("input"); q.type = "number"; q.min = "1"; q.max = "9999"; q.value = x.qty; q.setAttribute("aria-label", "Quantity for " + x.name);
      q.addEventListener("change", function () { var v = parseInt(q.value, 10); x.qty = isNaN(v) || v < 1 ? 1 : Math.min(v, 9999); q.value = x.qty; countOnly(); });
      var r = document.createElement("button"); r.type = "button"; r.innerHTML = "&times;"; r.setAttribute("aria-label", "Remove " + x.name);
      r.addEventListener("click", function () { basket = basket.filter(function (y) { return y !== x; }); renderBasket(); });
      li.appendChild(n); li.appendChild(q); li.appendChild(r);
      bList.appendChild(li);
    });
    bEmpty.hidden = basket.length > 0;
    bCount.textContent = total;
    items.forEach(function (li) {
      var inB = basket.some(function (x) { return x.id === li.dataset.id; });
      var b = li.querySelector(".add");
      b.classList.toggle("added", inB);
      b.textContent = inB ? "In quote — add 1 more" : "Add to quote";
    });
  }
  function countOnly() { bCount.textContent = basket.reduce(function (a, x) { return a + x.qty; }, 0); }
  items.forEach(function (li) {
    li.querySelector(".add").addEventListener("click", function () {
      addToBasket(li.dataset.id, li.querySelector("h3").textContent, li.querySelector(".sku").textContent);
      pStatus.textContent = li.querySelector("h3").textContent + " added to quote basket";
    });
  });
  document.getElementById("p-ask").addEventListener("click", function () {
    var q = pSearch.value.trim() || (pCat.value !== "all" ? pCat.value : "Product");
    addToBasket("enq-" + q.toLowerCase(), q + " (general enquiry)", "Enquiry");
    pStatus.textContent = "Enquiry added to quote basket";
  });

  /* Sample-only quote form */
  var form = document.getElementById("q-form");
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
    if (!basket.length) { done.hidden = true; msg.hidden = false; msg.textContent = "Add at least one item to the quote basket first."; return; }
    if (bad.length) { done.hidden = true; msg.hidden = false; msg.textContent = "Please complete the highlighted fields (" + bad.length + ")."; bad[0].focus(); return; }
    msg.hidden = true;
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    basket = []; renderBasket();
    done.hidden = false; done.focus();
  });

  applyFilter();
  renderBasket();
})();
