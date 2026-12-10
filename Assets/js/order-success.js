/* ==========================================================================
   GlowSkin — Order confirmation
   Renders a receipt from the store database for signed-in customers.
   Local demo orders keep working when Supabase is not configured.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  const commerce = window.GlowCommerce;
  const backend = window.GlowBackend;
  const model = window.GlowOrderModel;
  if (!catalog || !commerce) return;

  const params = new URLSearchParams(window.location.search);
  const orderId = params.get("order") || "";
  const receipt = document.querySelector("[data-success-receipt]");
  const missing = document.querySelector("[data-success-missing]");

  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value;
    });
  }

  function applyCopy(serverMode) {
    setText("[data-success-kicker]", serverMode ? "Order confirmed" : "Demo order placed");
    setText(
      "[data-success-lede]",
      serverMode
        ? "Your order has been placed. A receipt is saved to your account and available in your order history."
        : "Your demo order has been saved to this device. No payment has been taken and no shipment will be arranged."
    );
    setText("[data-success-total-label]", serverMode ? "Total" : "Demo total");
    setText(
      "[data-success-note]",
      serverMode
        ? "Totals were verified by the store when this order was placed. No payment was taken in this demo."
        : "No payment was processed. This receipt is a local demo record only."
    );
    setText("[data-success-eta-note]", serverMode ? "business-day estimate" : "demo estimate only");
    setText("[data-success-orders-link]", serverMode ? "All orders" : "All demo orders");

    const demoTag = document.querySelector("[data-success-demo-tag]");
    if (demoTag) demoTag.hidden = serverMode;

    const ordersLink = document.querySelector("[data-success-orders-link]");
    if (ordersLink) ordersLink.href = "orders.html";
  }

  function showMissing(copy, href, label) {
    if (receipt) receipt.hidden = true;
    if (!missing) return;
    missing.hidden = false;
    if (copy) setText("[data-success-missing-copy]", copy);
    const link = document.querySelector("[data-success-missing-link]");
    if (link) {
      if (href) link.href = href;
      if (label) link.textContent = label;
    }
  }

  function itemHTML(item) {
    const product = catalog.byId(item.id);
    const href = product ? product.url : "skincare.html";
    const media = item.image
      ? '<img src="' + esc(item.image) + '" alt="' + esc(item.name) + '" loading="lazy">'
      : "";
    return (
      '<article class="order-item">' +
        '<div class="order-item__media">' +
          media +
          '<span class="order-item__qty">' + esc(item.qty) + "</span>" +
        "</div>" +
        '<div class="order-item__body">' +
          '<a class="order-item__name" href="' + esc(href) + '">' + esc(item.name) + "</a>" +
          '<p class="order-item__meta">' + esc(item.size || "") + " · " + esc(item.qty) + " × " + commerce.money(item.price) + "</p>" +
        "</div>" +
        '<span class="order-item__price">' + commerce.money(item.lineTotal) + "</span>" +
      "</article>"
    );
  }

  function render(order) {
    if (!order) {
      showMissing("We couldn't find that order in this account.", "orders.html", "View my orders");
      return;
    }

    applyCopy(!order.demo);

    if (receipt) receipt.hidden = false;
    if (missing) missing.hidden = true;

    const status = model ? model.status(order) : commerce.demoStatus(order);
    const itemCount = order.items.reduce(function (total, item) {
      return total + Number(item.qty || 0);
    }, 0);

    const firstName = (order.customer.name || "").split(" ")[0];
    setText("[data-success-greeting]", firstName ? "Thank you, " + firstName + "." : "Thank you.");
    setText("[data-success-id]", order.id);
    setText("[data-success-date]", commerce.formatDate(order.createdAt));
    setText("[data-success-email]", order.customer.email);
    setText("[data-success-phone]", order.customer.phone);
    setText("[data-success-status]", status.label);
    setText("[data-success-eta]", order.delivery.etaLabel);
    setText("[data-success-delivery]", order.delivery.label);
    setText("[data-success-payment]", order.payment.label);
    setText("[data-success-count]", itemCount + (itemCount === 1 ? " item" : " items"));

    const statusNode = document.querySelector("[data-success-status]");
    if (statusNode) {
      statusNode.className = "order-status is-" + status.key;
      statusNode.dataset.status = status.key;
    }

    const customer = document.querySelector("[data-success-customer]");
    if (customer) {
      const name = document.createElement("strong");
      name.textContent = order.customer.name;
      const email = document.createElement("span");
      email.textContent = order.customer.email;
      const phone = document.createElement("span");
      phone.textContent = order.customer.phone;
      customer.innerHTML = "";
      customer.append(name, email, phone);
    }

    const address = document.querySelector("[data-success-address]");
    if (address) {
      address.innerHTML = "";
      commerce.addressLines(order.address).forEach(function (line) {
        const node = document.createElement("span");
        node.textContent = line;
        address.appendChild(node);
      });
    }

    const itemsNode = document.querySelector("[data-success-items]");
    if (itemsNode) itemsNode.innerHTML = order.items.map(itemHTML).join("");

    setText("[data-success-subtotal]", commerce.money(order.totals.subtotal));
    setText(
      "[data-success-shipping]",
      order.totals.shipping === 0 ? "Complimentary" : commerce.money(order.totals.shipping)
    );
    setText("[data-success-total]", commerce.money(order.totals.total));

    const couponRow = document.querySelector("[data-success-coupon-row]");
    if (couponRow) {
      couponRow.hidden = !order.totals.coupon;
      if (order.totals.coupon) {
        setText("[data-success-coupon-code]", order.totals.coupon);
        setText(
          "[data-success-discount]",
          order.totals.discount > 0 ? "−" + commerce.money(order.totals.discount) : "Free delivery"
        );
      }
    }
  }

  function localOrder() {
    return commerce.orderById(orderId);
  }

  async function start() {
    if (!backend || !backend.configured) {
      render(localOrder());
      return;
    }

    if (!backend.userId()) {
      const local = localOrder();
      if (local) {
        render(local);
        return;
      }
      applyCopy(true);
      showMissing(
        "Please sign in with the account that placed this order to view the receipt.",
        "account.html",
        "Sign in"
      );
      return;
    }

    if (!orderId) {
      showMissing("No order reference was provided.", "orders.html", "View my orders");
      return;
    }

    try {
      const row = await backend.fetchOrder(orderId);
      if (row && model) {
        render(model.fromRow(row));
        return;
      }
      const local = localOrder();
      if (local) {
        render(local);
        return;
      }
      showMissing("We couldn't find that order in this account.", "orders.html", "View my orders");
    } catch (error) {
      applyCopy(true);
      showMissing(
        backend.friendlyError(error),
        "orders.html",
        "View my orders"
      );
    }
  }

  start();
})();
