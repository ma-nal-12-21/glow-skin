/* ==========================================================================
   GlowSkin — Boot loader
   Hydrates products, shipping and coupons from Supabase (when configured)
   before starting the existing storefront modules in their original order.
   With no configuration the site starts immediately in local demo mode.
   ========================================================================== */

(function () {
  "use strict";

  const backend = window.GlowBackend;
  const PAGE_SCRIPTS = {
    "page-home": "Assets/js/collection.js",
    "page-skincare": "Assets/js/collection.js",
    "page-serums": "Assets/js/collection.js",
    "page-daily": "Assets/js/collection.js",
    "page-lip": "Assets/js/collection.js",
    "page-hair": "Assets/js/collection.js",
    "page-bundles": "Assets/js/collection.js",
    "page-product": "Assets/js/product.js",
    "page-cart": "Assets/js/cart-page.js",
    "page-wishlist": "Assets/js/wishlist-page.js",
    "page-checkout": "Assets/js/checkout.js",
    "page-order-success": "Assets/js/order-success.js",
    "page-orders": "Assets/js/orders.js",
    "page-account": "Assets/js/account.js",
    "page-admin": "Assets/js/admin.js"
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error("Could not load " + src));
      };
      document.body.appendChild(script);
    });
  }

  function pageScript() {
    const explicit = document.body.getAttribute("data-page-script");
    if (explicit) return "Assets/js/" + explicit;
    const classes = document.body.className.split(/\s+/);
    for (let i = 0; i < classes.length; i += 1) {
      if (PAGE_SCRIPTS[classes[i]]) return PAGE_SCRIPTS[classes[i]];
    }
    return null;
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise(function (resolve, reject) {
        window.setTimeout(function () {
          reject(new Error("timeout"));
        }, ms);
      })
    ]);
  }

  async function hydrateCatalog() {
    if (!backend || !backend.configured || !backend.client) return;
    try {
      const rows = await withTimeout(backend.fetchProducts(), 6000);
      if (rows && rows.length) {
        window.GlowCatalog.hydrate(rows);
        backend.productSource = "database";
      } else {
        backend.productSource = "seed";
      }
    } catch (error) {
      backend.productSource = "seed";
      backend.productError = error;
      if (window.console) console.warn("[GlowSkin] Product sync unavailable, using bundled catalogue.", error);
    }
  }

  async function hydrateCommerce() {
    if (!backend || !backend.configured || !backend.client) return;
    try {
      const config = await withTimeout(backend.fetchCommerceConfig(), 5000);
      if (window.GlowCommerce && window.GlowCommerce.hydrate) {
        window.GlowCommerce.hydrate(config);
      }
    } catch (error) {
      if (window.console) console.warn("[GlowSkin] Shipping/coupon sync unavailable, using bundled rules.", error);
    }
  }

  async function start() {
    if (backend && backend.ready) {
      try {
        await withTimeout(backend.ready, 5000);
      } catch (error) {
        /* Session restore must never block the storefront. */
      }
    }

    await loadScript("Assets/js/products.js");
    await hydrateCatalog();
    await loadScript("Assets/js/commerce.js");
    await hydrateCommerce();
    await loadScript("Assets/js/cart.js");
    await loadScript("Assets/js/wishlist.js");
    await loadScript("Assets/js/main.js");
    await loadScript("Assets/js/sync.js");
    await loadScript("Assets/js/order-model.js");

    const page = pageScript();
    if (page) await loadScript(page);

    document.documentElement.classList.add("is-hydrated");
    document.dispatchEvent(new CustomEvent("glowskin:ready"));
  }

  window.GlowBoot = { start: start, loadScript: loadScript };

  start().catch(function (error) {
    if (window.console) console.error("[GlowSkin] Boot failed", error);
    document.documentElement.classList.add("is-hydrated");
  });
})();
