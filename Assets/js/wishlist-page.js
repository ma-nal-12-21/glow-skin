/* ==========================================================================
   GlowSkin — Wishlist page
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  const wishlist = window.GlowWishlist;
  if (!catalog || !wishlist) return;

  const grid = document.querySelector("[data-wishlist-grid]");
  const empty = document.querySelector("[data-wishlist-empty]");
  const count = document.querySelector("[data-wish-page-count]");
  if (!grid) return;

  function markSaved() {
    grid.querySelectorAll("[data-wish]").forEach(function (button) {
      const product = catalog.byId(button.dataset.wish);
      if (!product) return;
      const saved = wishlist.has(product.id);
      button.classList.toggle("is-saved", saved);
      button.setAttribute("aria-pressed", saved ? "true" : "false");
      button.setAttribute(
        "aria-label",
        (saved ? "Remove " : "Save ") + product.name + (saved ? " from wishlist" : " to wishlist")
      );
    });
  }

  function render() {
    const products = wishlist.products();

    grid.innerHTML = products.map(catalog.cardHTML).join("");
    grid.hidden = products.length === 0;
    if (empty) empty.hidden = products.length > 0;
    if (count) count.textContent = products.length ? "(" + products.length + ")" : "";

    markSaved();
  }

  document.addEventListener("glowskin:wish-change", render);
  render();
})();
