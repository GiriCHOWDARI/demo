/* Lewis & Sons concept: menu, kit builder, catalog filter/search, order-request cart with email preview, sample-only form. */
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

  /* Money helpers (cents, Canadian funds) */
  function cad(cents) { return "CA$" + (cents / 100).toFixed(2); }

  /* Cart state */
  var cart = []; // {id, name, price (cents or null), qty}
  var cartEl = document.getElementById("cart");
  var cartEmpty = document.getElementById("cart-empty");
  var cartTotal = document.getElementById("cart-total");
  var navCount = document.getElementById("nav-count");
  var preview = document.getElementById("email-preview");
  var form = document.getElementById("order-form");

  function addItem(id, name, price, qty) {
    var found = cart.filter(function (i) { return i.id === id; })[0];
    if (found) found.qty = Math.min(99, found.qty + qty);
    else cart.push({ id: id, name: name, price: price, qty: qty });
    render();
  }
  function changeQty(id, d) {
    cart = cart.map(function (i) { if (i.id === id) i.qty += d; return i; }).filter(function (i) { return i.qty > 0; });
    render();
  }
  function removeItem(id) { cart = cart.filter(function (i) { return i.id !== id; }); render(); }

  function render() {
    cartEl.innerHTML = "";
    var count = 0, priced = 0, unpriced = 0;
    cart.forEach(function (i) {
      count += i.qty;
      if (i.price != null) priced += i.price * i.qty; else unpriced++;
      var li = document.createElement("li");
      var nm = document.createElement("span"); nm.className = "nm"; nm.textContent = i.name;
      var pr = document.createElement("span"); pr.className = "pr";
      pr.textContent = i.price != null ? "from " + cad(i.price) + " each" : "Price to be confirmed";
      var ctl = document.createElement("span"); ctl.className = "ctl";
      ctl.innerHTML = '<button type="button" data-a="dec">&minus;</button><span class="q"></span><button type="button" data-a="inc">+</button><button type="button" data-a="rm">&times;</button>';
      ctl.querySelector(".q").textContent = i.qty;
      ctl.querySelector('[data-a="dec"]').setAttribute("aria-label", "Decrease " + i.name);
      ctl.querySelector('[data-a="inc"]').setAttribute("aria-label", "Increase " + i.name);
      ctl.querySelector('[data-a="rm"]').setAttribute("aria-label", "Remove " + i.name);
      ctl.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.a === "dec") changeQty(i.id, -1);
        else if (b.dataset.a === "inc") changeQty(i.id, 1);
        else removeItem(i.id);
      });
      li.appendChild(nm); li.appendChild(pr); li.appendChild(ctl);
      cartEl.appendChild(li);
    });
    cartEmpty.hidden = cart.length > 0;
    cartTotal.hidden = cart.length === 0;
    cartTotal.textContent = "Estimate for priced items: " + cad(priced) + (unpriced ? " + " + unpriced + " item(s) priced on confirmation" : "") + ". Canadian funds; shipping to be confirmed.";
    navCount.textContent = count;
    document.querySelectorAll("#cards li").forEach(function (li) {
      var inCart = cart.some(function (i) { return i.id === li.dataset.id; });
      var b = li.querySelector(".add");
      b.classList.toggle("added", inCart);
      b.textContent = inCart ? "Added — add another" : "Add to order";
    });
    updatePreview();
  }

  function updatePreview() {
    var f = form.elements;
    var name = f.name.value.trim() || "[your name]";
    var lines = [
      "To: Lewis & Sons Enterprises (order email to be confirmed)",
      "Subject: Order request from " + name,
      "",
      "Hello Lewis & Sons,",
      "",
      "I would like to request the following:"
    ];
    if (!cart.length) lines.push("  (no items yet)");
    cart.forEach(function (i) {
      lines.push("  - " + i.qty + " x " + i.name + (i.price != null ? " (from " + cad(i.price) + " each)" : " (price to be confirmed)"));
    });
    lines.push("");
    lines.push("Province / territory: " + (f.province.value || "[choose]"));
    lines.push("Pickup or shipping: " + f.delivery.value);
    if (f.notes.value.trim()) { lines.push(""); lines.push("Notes: " + f.notes.value.trim()); }
    lines.push("");
    lines.push("Please confirm availability, final prices in Canadian funds and shipping.");
    lines.push("");
    lines.push("Thanks,");
    lines.push(name + (f.email.value.trim() ? " <" + f.email.value.trim() + ">" : ""));
    preview.textContent = lines.join("\n");
  }
  form.addEventListener("input", updatePreview);
  form.addEventListener("change", updatePreview);

  /* Kit builder */
  var builder = document.getElementById("builder");
  var qty = document.getElementById("kit-qty");
  var est = document.getElementById("builder-est");
  var KITS = {
    startup: { name: "Startup Kit (assembled and dipped)", price: 13133 },
    producer: { name: "Producer Kit (assembled and dipped)", price: null }
  };
  function clampQty() {
    var n = parseInt(qty.value, 10);
    if (isNaN(n) || n < 1) n = 1;
    if (n > 99) n = 99;
    qty.value = n;
    return n;
  }
  function updateEst() {
    var k = KITS[builder.elements.kit.value];
    var n = parseInt(qty.value, 10) || 1;
    est.textContent = k.price != null ? "Estimate: " + cad(k.price * n) + " (from price, Canadian funds)" : "Estimate: price to be confirmed by Lewis & Sons";
  }
  builder.querySelectorAll("[data-step]").forEach(function (b) {
    b.addEventListener("click", function () { qty.value = (parseInt(qty.value, 10) || 1) + Number(b.dataset.step); clampQty(); updateEst(); });
  });
  qty.addEventListener("change", function () { clampQty(); updateEst(); });
  builder.addEventListener("change", updateEst);
  builder.addEventListener("submit", function (e) {
    e.preventDefault();
    var id = builder.elements.kit.value;
    var n = clampQty();
    addItem(id, KITS[id].name, KITS[id].price, n);
    est.textContent = n + " x " + KITS[id].name.split(" (")[0] + " added to your order request.";
  });

  /* Catalog filter + search */
  var cards = Array.prototype.slice.call(document.querySelectorAll("#cards li"));
  var tabs = document.querySelectorAll(".tabs button");
  var search = document.getElementById("cat-search");
  var status = document.getElementById("cat-status");
  var empty = document.getElementById("cat-empty");
  var cat = "all";
  function filter() {
    var q = search.value.trim().toLowerCase(), n = 0;
    cards.forEach(function (li) {
      var ok = (cat === "all" || li.dataset.cat === cat) && (!q || li.textContent.toLowerCase().indexOf(q) !== -1);
      li.hidden = !ok; if (ok) n++;
    });
    status.textContent = n + (n === 1 ? " item shown" : " items shown");
    empty.hidden = n > 0;
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      cat = t.dataset.cat;
      tabs.forEach(function (x) { x.setAttribute("aria-pressed", String(x === t)); });
      filter();
    });
  });
  search.addEventListener("input", filter);
  cards.forEach(function (li) {
    li.querySelector(".add").addEventListener("click", function () {
      var id = li.dataset.id;
      var price = li.dataset.price ? Number(li.dataset.price) : null;
      var name = KITS[id] ? KITS[id].name : li.dataset.name;
      addItem(id, name, price, 1);
      status.textContent = name + " added to your order request";
    });
  });

  /* Copy email text */
  var copyBtn = document.getElementById("copy-btn");
  copyBtn.addEventListener("click", function () {
    var done = function (t) { copyBtn.textContent = t; setTimeout(function () { copyBtn.textContent = "Copy text"; }, 1800); };
    try {
      navigator.clipboard.writeText(preview.textContent).then(function () { done("Copied"); }, function () { done("Select & copy"); });
    } catch (err) { done("Select & copy"); }
  });

  /* Sample-only submit */
  var msg = form.querySelector(".form-msg");
  var doneBox = form.querySelector(".done");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = [];
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      var invalid = !el.checkValidity();
      el.setAttribute("aria-invalid", String(invalid));
      if (invalid) bad.push(el);
    });
    if (!cart.length) {
      doneBox.hidden = true; msg.hidden = false;
      msg.textContent = "Add at least one kit or catalog item first.";
      return;
    }
    if (bad.length) {
      doneBox.hidden = true; msg.hidden = false;
      msg.textContent = "Please complete the highlighted fields (" + bad.length + ").";
      bad[0].focus();
      return;
    }
    msg.hidden = true;
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    cart = [];
    render();
    doneBox.hidden = false;
    doneBox.focus();
  });

  filter();
  render();
  updateEst();
})();
