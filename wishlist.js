(() => {
  const storageKey = "lunaraWishlist";
  const products = {
    "after-dark": { name: "After Dark", audience: "Men", image: "assets/lunara-p1.jpg" },
    stargazer: { name: "Stargazer", audience: "Women", image: "assets/lunara-p3.jpg" }
  };
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(value) ? value.filter((id) => id in products) : [];
    } catch (error) { return []; }
  };
  let saved = read();
  const dialog = document.querySelector("[data-wishlist-dialog]");
  const items = document.querySelector("[data-wishlist-items]");
  const empty = document.querySelector("[data-wishlist-empty]");

  const persist = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch (error) { /* keep current page state */ }
  };
  const toggle = (id) => {
    if (!(id in products)) return;
    saved = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    persist();
    render();
  };
  const render = () => {
    document.querySelectorAll("[data-favorite-id]").forEach((button) => {
      const id = button.dataset.favoriteId;
      const product = products[id];
      if (!product) return;
      const active = saved.includes(id);
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", `${active ? "Remove" : "Add"} ${product.name} ${active ? "from" : "to"} wishlist`);
      const label = button.querySelector("[data-favorite-label]");
      if (label) label.textContent = active ? "Saved to wishlist" : "Add to wishlist";
    });

    document.querySelectorAll("[data-wishlist-count]").forEach((count) => {
      count.textContent = String(saved.length);
      count.hidden = saved.length === 0;
    });
    document.querySelectorAll("[data-wishlist-open]").forEach((button) => {
      button.setAttribute("aria-label", `Wishlist, ${saved.length} ${saved.length === 1 ? "item" : "items"}`);
    });

    if (!items || !empty) return;
    items.replaceChildren();
    empty.hidden = saved.length > 0;
    saved.forEach((id) => {
      const product = products[id];
      const row = document.createElement("div");
      row.className = "wishlist-dialog__item";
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
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "wishlist-dialog__remove";
      remove.dataset.wishlistRemove = id;
      remove.setAttribute("aria-label", `Remove ${product.name} from wishlist`);
      remove.textContent = "×";
      row.append(link, remove);
      items.append(row);
    });
  };

  document.querySelectorAll("[data-favorite-id]").forEach((button) => {
    button.addEventListener("click", () => toggle(button.dataset.favoriteId));
  });
  document.querySelectorAll("[data-wishlist-open]").forEach((button) => {
    button.addEventListener("click", () => dialog?.showModal());
  });
  document.querySelector("[data-wishlist-close]")?.addEventListener("click", () => dialog?.close());
  dialog?.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  items?.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-wishlist-remove]");
    if (remove) toggle(remove.dataset.wishlistRemove);
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) { saved = read(); render(); }
  });
  render();
})();
