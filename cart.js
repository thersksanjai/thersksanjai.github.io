(() => {
  const storageKey = "lunaraCart";
  const products = {
    "after-dark": { name: "After Dark", audience: "Men", image: "assets/lunara-p1.jpg" },
    stargazer: { name: "Stargazer", audience: "Women", image: "assets/lunara-p3.jpg" }
  };
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return Object.fromEntries(Object.entries(value).filter(([id, qty]) => id in products && Number.isInteger(qty) && qty > 0));
    } catch (error) { return {}; }
  };
  let cart = read();
  const dialog = document.querySelector("[data-cart-dialog]");
  const items = document.querySelector("[data-cart-items]");
  const empty = document.querySelector("[data-cart-empty]");
  const persist = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch (error) { /* Keep this page's current state. */ }
  };
  const add = (id) => {
    if (!(id in products)) return;
    cart[id] = (cart[id] || 0) + 1;
    persist();
    render();
    dialog?.showModal();
  };
  const render = () => {
    const total = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
      badge.textContent = String(total);
      badge.hidden = total === 0;
    });
    document.querySelectorAll("[data-cart-open]").forEach((button) => {
      button.setAttribute("aria-label", `Shopping bag, ${total} ${total === 1 ? "item" : "items"}`);
    });
    if (!items || !empty) return;
    items.replaceChildren();
    empty.hidden = total > 0;
    Object.entries(cart).forEach(([id, qty]) => {
      const product = products[id];
      const row = document.createElement("div");
      row.className = "cart-dialog__item";
      const link = document.createElement("a");
      link.className = "wishlist-dialog__product";
      link.href = `product.html?item=${id}`;
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = "";
      const title = document.createElement("span");
      title.textContent = product.name;
      const audience = document.createElement("small");
      audience.textContent = `For ${product.audience}`;
      link.append(image, title, audience);
      const controls = document.createElement("div");
      controls.className = "cart-dialog__controls";
      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.dataset.cartChange = `${id}:-1`;
      decrease.setAttribute("aria-label", `Remove one ${product.name}`);
      decrease.textContent = "−";
      const count = document.createElement("span");
      count.textContent = String(qty);
      count.setAttribute("aria-label", `Quantity ${qty}`);
      const increase = document.createElement("button");
      increase.type = "button";
      increase.dataset.cartChange = `${id}:1`;
      increase.setAttribute("aria-label", `Add one ${product.name}`);
      increase.textContent = "+";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.dataset.cartRemove = id;
      remove.setAttribute("aria-label", `Remove ${product.name} from shopping bag`);
      remove.textContent = "Remove";
      controls.append(decrease, count, increase, remove);
      row.append(link, controls);
      items.append(row);
    });
  };
  document.querySelectorAll("[data-cart-add]").forEach((button) => button.addEventListener("click", () => {
    const id = new URLSearchParams(location.search).get("item") || "after-dark";
    add(id);
  }));
  document.querySelectorAll("[data-cart-open]").forEach((button) => button.addEventListener("click", () => dialog?.showModal()));
  document.querySelector("[data-cart-close]")?.addEventListener("click", () => dialog?.close());
  dialog?.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  items?.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-cart-remove]");
    if (remove) delete cart[remove.dataset.cartRemove];
    const change = event.target.closest("[data-cart-change]");
    if (change) {
      const [id, delta] = change.dataset.cartChange.split(":");
      cart[id] = (cart[id] || 0) + Number(delta);
      if (cart[id] <= 0) delete cart[id];
    }
    if (remove || change) { persist(); render(); }
  });
  window.addEventListener("storage", (event) => { if (event.key === storageKey) { cart = read(); render(); } });
  render();
})();
