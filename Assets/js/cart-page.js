/* ==========================================================================
   GlowSkin — Cart page
   Renders lines, totals, shipping, promo code and the empty state.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  const cart = window.GlowCart;
  if (!catalog || !cart) return;

  const linesNode = document.querySelector("[data-cart-lines]");
  const emptyNode = document.querySelector("[data-cart-empty]");
  const summary = document.querySelector("[data-cart-summary]");
  const pageCount = document.querySelector("[data-cart-page-count]");
  const promoForm = document.querySelector("[data-promo-form]");
  const promoInput = document.querySelector("[data-promo-input]");
  const promoMsg = document.querySelector("[data-promo-msg]");

  function money(value) {
    return catalog.money(value);
  }

  function lineHTML(line) {
    const product = catalog.byId(line.id);
    if (!product) return "";
    const lineTotal = product.price * line.qty;
    const atLimit = line.qty >= product.maxQty;

    return (
      '<article class="cart-line" data-cart-line="' + product.id + '">' +
        '<a class="cart-line__media" href="' + product.url + '" aria-label="View ' + product.name + '">' +
          '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy">' +
        "</a>" +
        '<div class="cart-line__info">' +
          '<p class="cart-line__eyebrow">' + product.categoryLabel + " · " + product.size + "</p>" +
          '<a class="cart-line__name" href="' + product.url + '">' + product.name + "</a>" +
          (product.stock <= 8
            ? '<p class="cart-line__stock">Only ' + product.stock + " left in stock</p>"
            : "") +
          '<div class="cart-line__controls">' +
            '<div class="qty qty--small">' +
              '<button type="button" data-cart-step="-1" data-line="' + product.id + '" aria-label="Decrease quantity of ' + product.name + '"' + (line.qty <= 1 ? " disabled" : "") + ">−</button>" +
              "<output>" + line.qty + "</output>" +
              '<button type="button" data-cart-step="1" data-line="' + product.id + '" aria-label="Increase quantity of ' + product.name + '"' + (atLimit ? " disabled" : "") + ">+</button>" +
            "</div>" +
            '<button type="button" class="cart-line__remove" data-cart-remove="' + product.id + '">Remove</button>' +
          "</div>" +
          (atLimit ? '<p class="cart-line__limit">Maximum available quantity</p>' : "") +
        "</div>" +
        '<div class="cart-line__price">' +
          '<strong>' + money(lineTotal) + "</strong>" +
          '<span class="cart-line__each">' + money(product.price) + " each</span>" +
          (product.compareAt
            ? '<span class="cart-line__save">Save ' + catalog.discountFor(product) + "%</span>"
            : "") +
        "</div>" +
      "</article>"
    );
  }

  function render() {
    const lines = cart.lines();
    const totals = cart.totals();
    const empty = lines.length === 0;

    if (linesNode) {
      linesNode.innerHTML = lines.map(lineHTML).join("");
      linesNode.hidden = empty;
    }
    if (emptyNode) emptyNode.hidden = !empty;
    if (summary) summary.hidden = empty;
    if (pageCount) pageCount.textContent = empty ? "" : "(" + totals.count + " " + (totals.count === 1 ? "item" : "items") + ")";

    document.querySelectorAll("[data-cart-subtotal]").forEach(function (node) {
      node.textContent = money(totals.subtotal);
    });

    document.querySelectorAll("[data-cart-shipping]").forEach(function (node) {
      node.textContent = totals.freeShipping ? "Complimentary" : money(totals.shipping);
      node.classList.toggle("is-free", totals.freeShipping);
    });

    document.querySelectorAll("[data-cart-total]").forEach(function (node) {
      node.textContent = money(totals.total);
    });

    const discountRow = document.querySelector("[data-cart-discount-row]");
    if (discountRow) {
      discountRow.hidden = totals.discount <= 0;
      const value = discountRow.querySelector("[data-cart-discount]");
      if (value) value.textContent = "−" + money(totals.discount);
      const code = discountRow.querySelector("[data-cart-promo-code]");
      const active = cart.promo();
      if (code) code.textContent = active ? active.code : "";
    }

    const savingsRow = document.querySelector("[data-cart-savings-row]");
    if (savingsRow) {
      savingsRow.hidden = totals.savings <= 0;
      const value = savingsRow.querySelector("[data-cart-savings]");
      if (value) value.textContent = "−" + money(totals.savings);
    }

    if (promoInput) {
      const active = cart.promo();
      promoInput.value = active ? active.code : "";
    }

    if (promoMsg) {
      const active = cart.promo();
      if (active) {
        promoMsg.dataset.state = "success";
        promoMsg.textContent = window.GlowCommerce.couponMessage(active);
      } else {
        promoMsg.dataset.state = "";
        promoMsg.textContent = "";
      }
    }
  }

  if (linesNode) {
    linesNode.addEventListener("click", function (event) {
      const step = event.target.closest("[data-cart-step]");
      if (step) {
        cart.setQty(step.dataset.line, cart.qtyOf(step.dataset.line) + Number(step.dataset.cartStep));
        return;
      }

      const remove = event.target.closest("[data-cart-remove]");
      if (remove) {
        const product = catalog.byId(remove.dataset.cartRemove);
        cart.remove(remove.dataset.cartRemove);
        if (window.GlowUI && product) {
          window.GlowUI.toast(product.name + " removed from your bag");
        }
      }
    });
  }

  document.querySelectorAll("[data-cart-clear-promo]").forEach(function (button) {
    button.addEventListener("click", function () {
      cart.clearPromo();
      if (window.GlowUI) window.GlowUI.toast("Promo code removed");
    });
  });

  if (promoForm && promoInput) {
    promoForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const result = cart.applyPromo(promoInput.value);
      if (promoMsg) {
        promoMsg.dataset.state = result.ok ? "success" : result.already ? "info" : "error";
        promoMsg.textContent = result.message;
      }
      if (result.ok && window.GlowUI) {
        window.GlowUI.toast(result.message);
      }
    });
  }

  document.addEventListener("glowskin:bag-change", render);
  render();
})();
