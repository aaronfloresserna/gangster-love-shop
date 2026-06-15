/* ============================================================
   GANGSTER LOVE — store logic
   Product rendering · slide-out cart · localStorage persistence
   Vanilla JS, no dependencies. Works over file:// or any static host.
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- Catalog ---------------- */
  const PRODUCTS = [
    {
      id: "gl-white",
      name: "Gangster Love Tee",
      colorway: "White",
      price: 39.99,
      tag: "Bestseller",
      desc: "Off-white heavyweight. Embroidered crest, red hearts.",
      img: "assets/products/tee-white-flat.jpeg",
      imgAlt: "assets/products/tee-white-model.jpeg", // hover swap to model
      sizes: ["S", "M", "L", "XL"],
    },
    {
      id: "gl-pink",
      name: "Gangster Love Tee",
      colorway: "Pink",
      price: 39.99,
      tag: "Limited",
      desc: "Soft pink, hard message. The sweetest in the drop.",
      img: "assets/products/tee-pink-flat.jpeg",
      imgAlt: null, // no model shot — no hover swap
      sizes: ["S", "M", "L", "XL"],
    },
    {
      id: "gl-black",
      name: "Gangster Love Tee",
      colorway: "Black",
      price: 44.99,
      tag: "Core",
      desc: "Near-black staple. Embroidery pops, attitude included.",
      img: "assets/products/tee-black-flat.jpeg",
      imgAlt: "assets/products/tee-black-model.jpeg", // hover swap to model
      sizes: ["S", "M", "L", "XL"],
    },
  ];

  const DEFAULT_SIZE = "M";
  const STORAGE_KEY = "gangsterlove.cart.v1";

  /* ---------------- State ---------------- */
  /** cart = array of { id, size, qty } line items */
  let cart = loadCart();

  /* ---------------- DOM refs ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const grid = $("#productGrid");
  const cartEl = $("#cart");
  const overlay = $("#cartOverlay");
  const cartBody = $("#cartBody");
  const cartFoot = $("#cartFoot");
  const cartBadge = $("#cartBadge");
  const cartCount = $("#cartCount");
  const cartSubtotal = $("#cartSubtotal");
  const toast = $("#toast");

  /* ---------------- Helpers ---------------- */
  const money = (n) => "$" + n.toFixed(2);
  const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      // keep only valid line items that map to real products
      return Array.isArray(parsed)
        ? parsed.filter((it) => it && findProduct(it.id) && Number(it.qty) > 0)
        : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      /* storage may be unavailable (private mode / file://) — fail quietly */
    }
  }

  const totalItems = () => cart.reduce((s, it) => s + it.qty, 0);
  const subtotal = () =>
    cart.reduce((s, it) => s + (findProduct(it.id)?.price || 0) * it.qty, 0);

  /* ---------------- Product grid ---------------- */
  function renderProducts() {
    grid.innerHTML = PRODUCTS.map((p) => {
      const sizeBtns = p.sizes
        .map(
          (s) =>
            `<button class="size${s === DEFAULT_SIZE ? " is-active" : ""}" data-size="${s}" type="button" aria-pressed="${s === DEFAULT_SIZE}">${s}</button>`
        )
        .join("");

      const altImg = p.imgAlt
        ? `<img class="is-alt" src="${p.imgAlt}" alt="${p.colorway} Gangster Love tee on model" loading="lazy" />`
        : "";

      return `
        <article class="card" data-id="${p.id}">
          <div class="card__media">
            <span class="card__tag">${p.tag}</span>
            <img class="is-base" src="${p.img}" alt="${p.colorway} Gangster Love tee, flat lay" loading="lazy" />
            ${altImg}
          </div>
          <div class="card__body">
            <div class="card__row">
              <h3 class="card__name">${p.name} &mdash; ${p.colorway}</h3>
              <span class="card__price">${money(p.price)}</span>
            </div>
            <p class="card__desc">${p.desc}</p>
            <div class="sizes" role="group" aria-label="Choose size for ${p.colorway} tee">${sizeBtns}</div>
            <button class="btn btn--primary card__add" type="button" data-id="${p.id}">Add to cart</button>
          </div>
        </article>`;
    }).join("");
  }

  /* size selection + add-to-cart (event delegation) */
  grid.addEventListener("click", (e) => {
    const sizeBtn = e.target.closest(".size");
    if (sizeBtn) {
      const group = sizeBtn.parentElement;
      group.querySelectorAll(".size").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      sizeBtn.classList.add("is-active");
      sizeBtn.setAttribute("aria-pressed", "true");
      return;
    }

    const addBtn = e.target.closest(".card__add");
    if (addBtn) {
      const card = addBtn.closest(".card");
      const id = addBtn.dataset.id;
      const activeSize = card.querySelector(".size.is-active");
      const size = activeSize ? activeSize.dataset.size : DEFAULT_SIZE;
      addToCart(id, size);
    }
  });

  /* ---------------- Cart mutations ---------------- */
  function addToCart(id, size) {
    const product = findProduct(id);
    if (!product) return;
    const existing = cart.find((it) => it.id === id && it.size === size);
    if (existing) existing.qty += 1;
    else cart.push({ id, size, qty: 1 });

    saveCart();
    renderCart();
    bumpBadge();
    showToast(`${product.colorway} tee (${size}) added`);
  }

  function changeQty(id, size, delta) {
    const item = cart.find((it) => it.id === id && it.size === size);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((it) => it !== item);
    saveCart();
    renderCart();
    updateBadge();
  }

  function removeItem(id, size) {
    cart = cart.filter((it) => !(it.id === id && it.size === size));
    saveCart();
    renderCart();
    updateBadge();
  }

  /* ---------------- Cart rendering ---------------- */
  function renderCart() {
    if (cart.length === 0) {
      cartBody.innerHTML = `
        <div class="cart__empty">
          <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>
          <strong>Your cart is empty</strong>
          <p>No love in the bag yet. Go grab a tee.</p>
          <button class="btn btn--ghost" type="button" id="emptyShop">Shop the drop</button>
        </div>`;
      cartFoot.classList.add("is-hidden");
      const shopBtn = $("#emptyShop");
      if (shopBtn) shopBtn.addEventListener("click", () => { closeCart(); document.getElementById("shop").scrollIntoView(); });
    } else {
      cartBody.innerHTML = cart
        .map((it) => {
          const p = findProduct(it.id);
          return `
            <div class="cart-item">
              <img class="cart-item__img" src="${p.img}" alt="${p.colorway} tee" />
              <div class="cart-item__info">
                <span class="cart-item__name">${p.name} &mdash; ${p.colorway}</span>
                <span class="cart-item__meta">Size ${it.size}</span>
                <span class="cart-item__price">${money(p.price)}</span>
                <div class="cart-item__qty">
                  <button type="button" aria-label="Decrease quantity" data-act="dec" data-id="${it.id}" data-size="${it.size}">&minus;</button>
                  <span>${it.qty}</span>
                  <button type="button" aria-label="Increase quantity" data-act="inc" data-id="${it.id}" data-size="${it.size}">+</button>
                </div>
              </div>
              <button class="cart-item__remove" type="button" data-act="rm" data-id="${it.id}" data-size="${it.size}">Remove</button>
            </div>`;
        })
        .join("");
      cartFoot.classList.remove("is-hidden");
    }

    cartSubtotal.textContent = money(subtotal());
    cartCount.textContent = `(${totalItems()})`;
  }

  /* cart line-item controls (delegation) */
  cartBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const { act, id, size } = btn.dataset;
    if (act === "inc") changeQty(id, size, 1);
    else if (act === "dec") changeQty(id, size, -1);
    else if (act === "rm") removeItem(id, size);
  });

  /* ---------------- Badge ---------------- */
  function updateBadge() {
    const n = totalItems();
    cartBadge.textContent = n;
    cartBadge.setAttribute("data-count", n);
  }
  function bumpBadge() {
    updateBadge();
    cartBadge.classList.remove("pop");
    void cartBadge.offsetWidth; // reflow to restart animation
    cartBadge.classList.add("pop");
  }

  /* ---------------- Drawer open/close ---------------- */
  function openCart() {
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("is-open"));
    cartEl.classList.add("is-open");
    cartEl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    overlay.classList.remove("is-open");
    cartEl.classList.remove("is-open");
    cartEl.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => { overlay.hidden = true; }, 380);
  }

  $("#cartOpen").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cartEl.classList.contains("is-open")) closeCart();
  });

  /* ---------------- Checkout (demo) ---------------- */
  $("#checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) return;
    showToast("Demo checkout — order placed!");
    cart = [];
    saveCart();
    renderCart();
    updateBadge();
    setTimeout(closeCart, 900);
  });

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function showToast(msg) {
    toast.innerHTML = `<span class="toast__heart">&#10084;</span><span>${msg}</span>`;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2400);
  }

  /* ---------------- Newsletter (demo) ---------------- */
  const newsForm = $("#newsForm");
  if (newsForm) {
    newsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("#newsEmail").value.trim();
      const note = $("#newsNote");
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!ok) {
        note.style.color = "var(--red)";
        note.textContent = "Drop a real email — we promise it's worth it.";
        return;
      }
      note.style.color = "var(--paper-dim)";
      note.textContent = "You're on the list. Welcome to the family. ❤";
      newsForm.reset();
    });
  }

  /* ---------------- Sticky nav state + smooth scroll ---------------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-stuck", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll("[data-scroll]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
    });
  });

  /* ---------------- Footer year ---------------- */
  const yr = $("#year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- Boot ---------------- */
  renderProducts();
  renderCart();
  updateBadge();
})();
