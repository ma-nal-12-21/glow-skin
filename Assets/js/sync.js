/* ==========================================================================
   GlowSkin — Cart & wishlist sync
   Guests keep using localStorage. On sign-in, local items merge with the
   account's server cart/wishlist, then changes push back (debounced).
   Signing out restores the device's guest snapshot; server data is kept.
   ========================================================================== */

(function () {
  "use strict";

  const backend = window.GlowBackend;
  const cart = window.GlowCart;
  const wishlist = window.GlowWishlist;
  const catalog = window.GlowCatalog;

  if (!backend || !backend.configured || !cart || !wishlist || !catalog) return;

  const GUEST_CART = "glowskin.guest.bag.v1";
  const GUEST_WISH = "glowskin.guest.wish.v1";
  const PUSH_DELAY = 500;

  let applying = false;
  let reconciling = false;
  let syncedUser = null;
  let cartTimer = null;
  let wishTimer = null;

  function readGuest(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key));
      return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  function writeGuest(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Storage unavailable. */
    }
  }

  function snapshotGuest() {
    if (backend.userId()) return;
    writeGuest(GUEST_CART, cart.lines());
    writeGuest(GUEST_WISH, wishlist.ids());
  }

  function applyLocally(callback) {
    applying = true;
    try {
      callback();
    } finally {
      window.setTimeout(function () {
        applying = false;
      }, 0);
    }
  }

  function mergeLines(local, remote) {
    const merged = {};
    function put(line) {
      if (!line || typeof line.id !== "string" || !catalog.byId(line.id)) return;
      const qty = Math.max(0, Math.round(Number(line.qty) || 0));
      if (qty > (merged[line.id] || 0)) merged[line.id] = qty;
    }
    (local || []).forEach(put);
    (remote || []).forEach(put);
    return Object.keys(merged).map(function (id) {
      return { id: id, qty: merged[id] };
    });
  }

  function unionIds(local, remote) {
    const merged = [];
    (local || []).concat(remote || []).forEach(function (id) {
      if (typeof id === "string" && catalog.byId(id) && merged.indexOf(id) === -1) {
        merged.push(id);
      }
    });
    return merged;
  }

  async function reconcile() {
    const uid = backend.userId();
    if (!uid || reconciling) return;
    reconciling = true;

    try {
      const remote = await Promise.all([backend.fetchCart(), backend.fetchWishlist()]);
      const lines = mergeLines(cart.lines(), remote[0]);
      const ids = unionIds(wishlist.ids(), remote[1]);

      applyLocally(function () {
        cart.replace(lines);
        wishlist.replace(ids);
      });

      await Promise.all([backend.replaceCart(lines), backend.replaceWishlist(ids)]);

      /* Guest items have been migrated into the account. */
      writeGuest(GUEST_CART, []);
      writeGuest(GUEST_WISH, []);
      syncedUser = uid;
    } catch (error) {
      if (window.console) console.warn("[GlowSkin] Cart sync unavailable.", error);
    } finally {
      reconciling = false;
    }
  }

  function restoreGuest() {
    const guestCart = readGuest(GUEST_CART);
    const guestWish = readGuest(GUEST_WISH);
    applyLocally(function () {
      cart.replace(guestCart || []);
      wishlist.replace(guestWish || []);
    });
  }

  function pushCart() {
    if (applying || !backend.userId()) return;
    window.clearTimeout(cartTimer);
    cartTimer = window.setTimeout(function () {
      const lines = cart.lines();
      backend.replaceCart(lines).catch(function (error) {
        if (window.console) console.warn("[GlowSkin] Could not save bag.", error);
      });
    }, PUSH_DELAY);
  }

  function pushWishlist() {
    if (applying || !backend.userId()) return;
    window.clearTimeout(wishTimer);
    wishTimer = window.setTimeout(function () {
      const ids = wishlist.ids();
      backend.replaceWishlist(ids).catch(function (error) {
        if (window.console) console.warn("[GlowSkin] Could not save wishlist.", error);
      });
    }, PUSH_DELAY);
  }

  document.addEventListener("glowskin:bag-change", function () {
    snapshotGuest();
    pushCart();
  });

  document.addEventListener("glowskin:wish-change", function () {
    snapshotGuest();
    pushWishlist();
  });

  backend.onAuth(function (event) {
    if (event === "SIGNED_IN") {
      if (backend.userId() && syncedUser !== backend.userId()) reconcile();
      return;
    }
    if (event === "SIGNED_OUT") {
      syncedUser = null;
      window.clearTimeout(cartTimer);
      window.clearTimeout(wishTimer);
      restoreGuest();
    }
  });

  Promise.resolve(backend.ready).then(function () {
    if (backend.userId()) {
      reconcile();
    } else {
      snapshotGuest();
    }
  });
})();
