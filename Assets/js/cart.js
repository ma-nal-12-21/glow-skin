/* ==========================================================================
   GlowSkin — Bag engine (localStorage)
   Line items, stock limits, subtotal, promo discount, shipping, totals.
   ========================================================================== */

(function () {
  "use strict";

  const KEY = "glowskin.bag.v1";
  const PROMO_KEY = "glowskin.promo.v1";
  const MAX_QTY = 99;

  const catalog = window.GlowCatalog;
  const commerce = window.GlowCommerce;

  function round2(value) {
    return Math.round(value * 100) / 100;
  }

  function read() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY));
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (line) {
          return line && typeof line.id === "string" && Number(line.qty) > 0;
        })
        .map(function (line) {
          return {
            id: line.id,
            qty: Math.min(MAX_QTY, Math.max(1, Math.round(Number(line.qty))))
          };
        })
        .filter(function (line) {
          const product = catalog.byId(line.id);
          if (!product) return false;
          line.qty = Math.min(line.qty, product.maxQty);
          return line.qty > 0;
        });
    } catch (error) {
      return [];
    }
  }

  function readPromo() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PROMO_KEY));
      if (!parsed || !parsed.code) return null;
      const coupon = commerce.couponFor(parsed.code);
      if (!coupon) return null;
      return { code: coupon.code, type: coupon.type, value: coupon.value };
    } catch (error) {
      return null;
    }
  }

  let lines = read();
  let promo = readPromo();

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch (error) {
      /* Storage unavailable — the bag still works for this session. */
    }
  }

  function persistPromo() {
    try {
      if (promo) {
        localStorage.setItem(PROMO_KEY, JSON.stringify(promo));
      } else {
        localStorage.removeItem(PROMO_KEY);
      }
    } catch (error) {
      /* Storage unavailable. */
    }
  }

  function count() {
    return lines.reduce(function (total, line) {
      return total + line.qty;
    }, 0);
  }

  function subtotal() {
    return round2(
      lines.reduce(function (total, line) {
        const product = catalog.byId(line.id);
        return total + (product ? product.price * line.qty : 0);
      }, 0)
    );
  }

  function savings() {
    return round2(
      lines.reduce(function (total, line) {
        const product = catalog.byId(line.id);
        if (!product || !product.compareAt) return total;
        return total + (product.compareAt - product.price) * line.qty;
      }, 0)
    );
  }

  function totals(methodId) {
    const items = subtotal();
    const quote = commerce.quote({
      subtotal: items,
      coupon: promo,
      method: methodId || "standard"
    });
    return {
      count: count(),
      subtotal: items,
      discount: quote.discount,
      shipping: quote.shipping,
      total: quote.total,
      savings: savings(),
      freeShipping: quote.freeShipping,
      threshold: quote.threshold,
      remaining: quote.remaining,
      method: quote.method,
      coupon: quote.coupon
    };
  }

  function commit() {
    persist();
    render();
    document.dispatchEvent(
      new CustomEvent("glowskin:bag-change", {
        detail: totals()
      })
    );
  }

  function maxFor(id) {
    const product = catalog.byId(id);
    return product ? product.maxQty : 0;
  }

  function add(id, qty) {
    const product = catalog.byId(id);
    if (!product || product.stock < 1) return 0;

    const amount = Math.max(1, Math.round(Number(qty) || 1));
    const line = lines.find(function (item) {
      return item.id === id;
    });

    let added;
    if (line) {
      const next = Math.min(maxFor(id), line.qty + amount);
      added = next - line.qty;
      line.qty = next;
    } else {
      added = Math.min(maxFor(id), amount);
      lines.unshift({ id: id, qty: added });
    }

    if (added > 0) commit();
    return added;
  }

  function setQty(id, qty) {
    const line = lines.find(function (item) {
      return item.id === id;
    });
    if (!line) return;

    const next = Math.round(Number(qty));
    if (!Number.isFinite(next) || next < 1) {
      remove(id);
      return;
    }
    line.qty = Math.min(maxFor(id), next);
    commit();
  }

  function remove(id) {
    lines = lines.filter(function (item) {
      return item.id !== id;
    });
    commit();
  }

  function qtyOf(id) {
    const line = lines.find(function (item) {
      return item.id === id;
    });
    return line ? line.qty : 0;
  }

  function applyPromo(code) {
    const clean = String(code || "").trim().toUpperCase();
    if (!clean) {
      return { ok: false, message: "Enter a code to apply." };
    }
    const coupon = commerce.couponFor(clean);
    if (!coupon) {
      return {
        ok: false,
        message: "That code isn't recognised. Try WELCOME10, GLOW15 or FREESHIP."
      };
    }
    if (promo && promo.code === coupon.code) {
      return {
        ok: false,
        already: true,
        message: coupon.code + " is already applied."
      };
    }
    promo = { code: coupon.code, type: coupon.type, value: coupon.value };
    persistPromo();
    commit();
    return { ok: true, message: commerce.couponMessage(coupon) };
  }

  function clearPromo() {
    promo = null;
    persistPromo();
    commit();
  }

  function clear() {
    lines = [];
    promo = null;
    persist();
    persistPromo();
    commit();
  }

  /* Replace all lines at once (server sync / account merge). */
  function replace(nextLines) {
    const seen = {};
    lines = (Array.isArray(nextLines) ? nextLines : [])
      .filter(function (line) {
        if (!line || typeof line.id !== "string") return false;
        if (!catalog.byId(line.id) || seen[line.id]) return false;
        seen[line.id] = true;
        return Number(line.qty) > 0;
      })
      .map(function (line) {
        const product = catalog.byId(line.id);
        return {
          id: line.id,
          qty: Math.min(product.maxQty, Math.max(1, Math.round(Number(line.qty))))
        };
      });
    persist();
    commit();
    return lines.slice();
  }

  function itemHTML(line) {
    const product = catalog.byId(line.id);
    if (!product) return "";
    const atLimit = line.qty >= product.maxQty;

    return (
      '<div class="bag-item">' +
        '<a class="bag-item__media" href="' + product.url + '">' +
          '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy">' +
        "</a>" +
        "<div>" +
          '<a class="bag-item__name" href="' + product.url + '">' + product.name + "</a>" +
          '<p class="bag-item__cat">' + product.categoryLabel + " · " + product.size + "</p>" +
          '<div class="bag-item__row">' +
            '<div class="bag-item__qty">' +
              '<button type="button" data-step="-1" data-line="' + product.id + '" aria-label="Decrease quantity of ' + product.name + '">−</button>' +
              "<span>" + line.qty + "</span>" +
              '<button type="button" data-step="1" data-line="' + product.id + '" aria-label="Increase quantity of ' + product.name + '"' + (atLimit ? " disabled" : "") + ">+</button>" +
            "</div>" +
            '<span class="bag-item__price">' + catalog.money(round2(product.price * line.qty)) + "</span>" +
          "</div>" +
          (atLimit ? '<p class="bag-item__limit">Maximum available quantity reached</p>' : "") +
          '<button type="button" class="bag-item__remove" data-remove="' + product.id + '">Remove</button>' +
        "</div>" +
      "</div>"
    );
  }

  function emptyHTML() {
    return (
      '<div class="bag-empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
          '<path d="M6 8h12l1 13H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>' +
        "</svg>" +
        "<h3>Your bag is waiting</h3>" +
        "<p>Discover formulas composed for a quiet, considered daily ritual.</p>" +
        '<a class="btn btn--dark btn--small" href="skincare.html">Explore skincare</a>' +
      "</div>"
    );
  }

  function render() {
    document.querySelectorAll("[data-bag-count]").forEach(function (node) {
      const total = count();
      node.textContent = total;
      node.dataset.empty = total === 0 ? "true" : "false";
    });

    document.querySelectorAll("[data-bag-count-label]").forEach(function (node) {
      node.textContent = count();
    });

    const body = document.querySelector("[data-bag-items]");
    const foot = document.querySelector("[data-bag-foot]");
    if (!body) return;

    if (!lines.length) {
      body.innerHTML = emptyHTML();
      if (foot) foot.hidden = true;
      return;
    }

    body.innerHTML = lines.map(itemHTML).join("");
    if (foot) foot.hidden = false;

    const meta = totals();

    document.querySelectorAll("[data-bag-subtotal]").forEach(function (node) {
      node.textContent = catalog.money(meta.subtotal);
    });

    document.querySelectorAll("[data-ship-text]").forEach(function (node) {
      node.textContent = meta.remaining
        ? catalog.money(meta.remaining) + " away from complimentary shipping."
        : "Complimentary shipping, unlocked.";
    });

    document.querySelectorAll("[data-ship-fill]").forEach(function (node) {
      node.style.width = Math.min(100, (meta.subtotal / meta.threshold) * 100) + "%";
    });
  }

  /* Drawer CTA — one shared cart page, injected into every shared drawer. */
  const drawer = document.querySelector("[data-bag-drawer]");
  if (drawer) {
    const foot = drawer.querySelector("[data-bag-foot]");
    if (foot && !foot.querySelector("[data-cart-link]")) {
      const cta = document.createElement("a");
      cta.className = "btn btn--dark btn--block bag-drawer__cta";
      cta.href = "cart.html";
      cta.setAttribute("data-cart-link", "");
      cta.textContent = "View bag";
      const note = foot.querySelector(".bag-note");
      if (note) {
        foot.insertBefore(cta, note);
        note.textContent = "Complimentary shipping over $50 · 30-day returns";
      } else {
        foot.appendChild(cta);
      }
    }

    drawer.addEventListener("click", function (event) {
      const step = event.target.closest("[data-step]");
      if (step) {
        const line = lines.find(function (item) {
          return item.id === step.dataset.line;
        });
        if (line) setQty(line.id, line.qty + Number(step.dataset.step));
        return;
      }

      const removeBtn = event.target.closest("[data-remove]");
      if (removeBtn) {
        remove(removeBtn.dataset.remove);
      }
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === KEY) {
      lines = read();
      render();
    }
    if (event.key === PROMO_KEY) {
      promo = readPromo();
      commit();
    }
  });

  window.GlowCart = {
    add: add,
    setQty: setQty,
    remove: remove,
    qtyOf: qtyOf,
    lines: function () {
      return lines.slice();
    },
    count: count,
    subtotal: subtotal,
    totals: totals,
    promo: function () {
      return promo ? { code: promo.code, type: promo.type, value: promo.value } : null;
    },
    applyPromo: applyPromo,
    clearPromo: clearPromo,
    clear: clear,
    replace: replace,
    render: render
  };

  render();
})();
