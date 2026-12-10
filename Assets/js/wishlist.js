/* ==========================================================================
   GlowSkin — Wishlist (localStorage)
   Keeps every heart in sync, powers the header counter and wishlist page.
   ========================================================================== */

(function () {
  "use strict";

  const KEY = "glowskin.wish.v1";
  const catalog = window.GlowCatalog;

  if (!catalog) return;

  const HEART =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2C5 7.7 7 6 9.2 6c1.2 0 2.2.5 2.8 1.4C12.6 6.5 13.6 6 14.8 6 17 6 19 7.7 19 10.8 19 15.6 12 20 12 20Z"/></svg>';

  function read() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY));
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (id) {
        return typeof id === "string" && catalog.byId(id);
      });
    } catch (error) {
      return [];
    }
  }

  let ids = read();

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch (error) {
      /* Storage unavailable — the wishlist still works for this session. */
    }
  }

  function has(id) {
    return ids.indexOf(id) !== -1;
  }

  function count() {
    return ids.length;
  }

  function sync() {
    document.querySelectorAll("[data-wish]").forEach(function (button) {
      const product = catalog.byId(button.dataset.wish);
      if (!product) return;
      const saved = has(product.id);
      button.classList.toggle("is-saved", saved);
      button.setAttribute("aria-pressed", saved ? "true" : "false");
      button.setAttribute(
        "aria-label",
        (saved ? "Remove " : "Save ") + product.name + (saved ? " from wishlist" : " to wishlist")
      );
      button.setAttribute("title", saved ? "Saved to wishlist" : "Save to wishlist");
    });

    const total = count();
    document.querySelectorAll("[data-wish-count]").forEach(function (node) {
      node.textContent = total;
      node.dataset.empty = total === 0 ? "true" : "false";
    });

    document.dispatchEvent(
      new CustomEvent("glowskin:wish-change", {
        detail: { ids: ids.slice(), count: total }
      })
    );
  }

  function save(next) {
    ids = next.filter(function (id, index) {
      return next.indexOf(id) === index && catalog.byId(id);
    });
    persist();
    sync();
    return ids;
  }

  function add(id) {
    if (!catalog.byId(id) || has(id)) return false;
    save(ids.concat(id));
    return true;
  }

  function remove(id) {
    if (!has(id)) return false;
    save(
      ids.filter(function (item) {
        return item !== id;
      })
    );
    return true;
  }

  function toggle(id) {
    if (!catalog.byId(id)) return false;
    if (has(id)) {
      remove(id);
      return false;
    }
    add(id);
    return true;
  }

  /* Header heart — injected on every page so the shared markup stays shared. */
  const headerActions = document.querySelector(".header-actions");
  if (headerActions && !headerActions.querySelector("[data-wish-link]")) {
    const bagButton = headerActions.querySelector("[data-open-bag]");
    const link = document.createElement("a");
    link.className = "icon-btn header-wish";
    link.href = "wishlist.html";
    link.setAttribute("aria-label", "View wishlist");
    link.setAttribute("data-wish-link", "");
    link.innerHTML = HEART + '<span class="bag-count" data-wish-count data-empty="true">0</span>';
    if (bagButton) {
      headerActions.insertBefore(link, bagButton);
    } else {
      headerActions.appendChild(link);
    }
  }

  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-wish]");
    if (!button) return;

    event.preventDefault();
    event.stopPropagation();

    const product = catalog.byId(button.dataset.wish);
    if (!product) return;

    const saved = toggle(product.id);
    if (window.GlowUI) {
      window.GlowUI.toast(
        saved
          ? product.name + " saved to your wishlist"
          : product.name + " removed from your wishlist"
      );
    }
  });

  window.addEventListener("storage", function (event) {
    if (event.key !== KEY) return;
    ids = read();
    sync();
  });

  window.GlowWishlist = {
    ids: function () {
      return ids.slice();
    },
    products: function () {
      return ids.map(catalog.byId).filter(Boolean);
    },
    has: has,
    add: add,
    remove: remove,
    toggle: toggle,
    replace: save,
    count: count,
    sync: sync
  };

  sync();
})();
