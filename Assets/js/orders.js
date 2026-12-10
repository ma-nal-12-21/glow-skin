/* ==========================================================================
   GlowSkin — Order history
   Database-backed orders for signed-in customers; local demo history when
   Supabase is not configured.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  const commerce = window.GlowCommerce;
  const backend = window.GlowBackend;
  const model = window.GlowOrderModel;
  if (!catalog || !commerce) return;

  const list = document.querySelector("[data-orders-list]");
  const empty = document.querySelector("[data-orders-empty]");
  const countNode = document.querySelector("[data-orders-count]");
  const gate = document.querySelector("[data-orders-gate]");
  if (!list) return;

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

  function applyServerCopy() {
    setText("[data-orders-lede]", "Orders placed with your account, verified by the store.");
    setText("[data-orders-banner-title]", "Account order history");
    setText(
      "[data-orders-banner-copy]",
      "Orders and statuses are stored in the store database. Statuses update as the atelier prepares your ritual."
    );
    setText("[data-orders-empty-copy]", "Place your first order and it will appear here.");
  }

  function showGate(title, copy, href, label) {
    if (!gate) return;
    gate.hidden = false;
    const titleNode = gate.querySelector("[data-orders-gate-title]");
    if (titleNode) titleNode.textContent = title;
    const copyNode = gate.querySelector("[data-orders-gate-copy]");
    if (copyNode) {
      copyNode.textContent = copy + " ";
      const link = document.createElement("a");
      link.href = href || "account.html";
      link.textContent = label || "Sign in or create an account";
      copyNode.appendChild(link);
    }
  }

  function statusBadge(order, server) {
    const status = model ? model.status(order) : commerce.demoStatus(order);
    return (
      '<span class="order-status is-' + esc(status.key) + '">' + esc(status.label) + "</span>" +
      (server ? "" : '<span class="order-status__demo">Demo status</span>')
    );
  }

  function itemCount(order) {
    return order.items.reduce(function (total, item) {
      return total + Number(item.qty || 0);
    }, 0);
  }

  function thumbsHTML(order) {
    const shown = order.items.slice(0, 4);
    const more = order.items.length - shown.length;
    return (
      shown
        .map(function (item) {
          return (
            '<span class="orders-thumb">' +
              (item.image
                ? '<img src="' + esc(item.image) + '" alt="' + esc(item.name) + '" loading="lazy">'
                : "") +
              '<span class="orders-thumb__qty">' + esc(item.qty) + "</span>" +
            "</span>"
          );
        })
        .join("") +
      (more > 0 ? '<span class="orders-thumb orders-thumb--more">+' + more + "</span>" : "")
    );
  }

  function render(orders, server) {
    if (countNode) {
      countNode.textContent = orders.length
        ? "(" + orders.length + (orders.length === 1 ? " order" : " orders") + ")"
        : "";
    }

    if (!orders.length) {
      list.hidden = true;
      list.innerHTML = "";
      if (empty) empty.hidden = false;
      return;
    }

    if (empty) empty.hidden = true;
    if (gate) gate.hidden = true;

    list.hidden = false;
    list.innerHTML = orders
      .map(function (order) {
        const count = itemCount(order);
        return (
          '<article class="order-card">' +
            '<header class="order-card__head">' +
              "<div>" +
                '<p class="eyebrow eyebrow--plain">Order</p>' +
                '<h2 class="order-card__id">' + esc(order.id) + "</h2>" +
                '<p class="order-card__date">' + esc(commerce.formatDate(order.createdAt)) + " · " + count + (count === 1 ? " item" : " items") + "</p>" +
              "</div>" +
              '<div class="order-card__state">' + statusBadge(order, server) + "</div>" +
            "</header>" +
            '<div class="order-card__body">' +
              '<div class="orders-thumbs" aria-label="Ordered products">' + thumbsHTML(order) + "</div>" +
              '<dl class="order-card__facts">' +
                "<div><dt>Total</dt><dd>" + commerce.money(order.totals.total) + "</dd></div>" +
                "<div><dt>Payment</dt><dd>" + esc(order.payment.label) + "</dd></div>" +
                "<div><dt>Delivery</dt><dd>" + esc(order.delivery.label) + "</dd></div>" +
                "<div><dt>Est. arrival</dt><dd>" + esc(order.delivery.etaLabel) + "</dd></div>" +
              "</dl>" +
              '<a class="btn btn--ghost btn--small order-card__link" href="order-success.html?order=' + encodeURIComponent(order.id) + '">View details</a>' +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function demoOrders() {
    return commerce.readOrders().slice().sort(function (a, b) {
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }

  async function start() {
    if (!backend || !backend.configured) {
      render(demoOrders(), false);
      return;
    }

    applyServerCopy();

    if (!backend.userId()) {
      list.hidden = true;
      if (empty) empty.hidden = true;
      if (countNode) countNode.textContent = "";
      showGate(
        "Sign in to see your orders",
        "Your order history lives with your account.",
        "account.html",
        "Sign in or create an account"
      );
      return;
    }

    if (gate) gate.hidden = true;

    try {
      const rows = await backend.fetchOrders();
      const orders = (rows || [])
        .map(function (row) {
          return model ? model.fromRow(row) : null;
        })
        .filter(Boolean);
      render(orders, true);
    } catch (error) {
      list.hidden = true;
      if (empty) empty.hidden = true;
      if (countNode) countNode.textContent = "";
      showGate("Orders unavailable", backend.friendlyError(error), "account.html", "View account");
    }
  }

  start();
})();
