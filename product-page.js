(() => {
  const products = {
    "after-dark": {
      name: "After Dark",
      audience: "For Men",
      image: "assets/lunara-p1.jpg",
      alt: "After Dark fragrance bottle",
      copy: "A deep, magnetic composition for the hour the evening unfolds; an enduring signature for nights that linger."
    },
    stargazer: {
      name: "Stargazer",
      audience: "For Women",
      image: "assets/lunara-p3.jpg",
      alt: "Stargazer fragrance bottle",
      copy: "A luminous, quietly captivating composition; a celestial signature for evenings that feel entirely your own."
    }
  };
  const key = new URLSearchParams(window.location.search).get("item");
  const product = products[key] || products["after-dark"];
  const image = document.querySelector("[data-product-image]");
  const favorite = document.querySelector("[data-favorite-id]");
  image.src = product.image;
  image.alt = product.alt;
  favorite.dataset.favoriteId = key in products ? key : "after-dark";
  document.querySelector("[data-product-title]").textContent = product.name;
  document.querySelector("[data-product-audience]").textContent = product.audience;
  document.querySelector("[data-product-copy]").textContent = product.copy;
  document.title = `${product.name} | Lunara by The Shade House`;
})();
