/* ==========================================================================
   GlowSkin — Order model
   Normalises database orders into the shape used by the existing receipt
   and order-history renderers. Demo orders keep their local shape.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  const commerce = window.GlowCommerce;
  if (!catalog || !commerce) return;

  const STATUS = {
    processing: { key: "processing", label: "Processing" },
    confirmed: { key: "confirmed", label: "Confirmed" },
    packed: { key: "confirmed", label: "Packed" },
    shipped: { key: "shipped", label: "Shipped" },
    delivered: { key: "delivered", label: "Delivered" },
    cancelled: { key: "cancelled", label: "Cancelled" }
  };

  function status(order) {
    if (order && order.demo) return commerce.demoStatus(order);
    const raw = String((order && order.status) || "").toLowerCase();
    if (STATUS[raw]) return STATUS[raw];
    return {
      key: raw || "processing",
      label: raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "Processing"
    };
  }

  function number(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function fromRow(row) {
    if (!row) return null;

    const address = Object.assign({}, row.shipping_address || {});
    const customer = Object.assign({}, row.customer || {});
    const delivery = commerce.methodFor(row.delivery_method);
    const payment = commerce.paymentFor(row.payment_method);
    const createdAt = row.created_at || new Date().toISOString();
    const country = commerce.countryFor(address.country);
    address.country = country.code;
    address.countryName = country.name;

    let etaLabel = row.eta_label || "";
    let etaDays = delivery.minDays === delivery.maxDays
      ? delivery.minDays + " business days"
      : delivery.minDays + "–" + delivery.maxDays + " business days";
    if (!etaLabel) {
      const eta = commerce.deliveryEstimate(delivery.id, new Date(createdAt));
      etaLabel = eta.label;
      etaDays = eta.days;
    }

    const items = (row.order_items || []).map(function (item) {
      const product = catalog.byId(item.product_id);
      const qty = Math.max(0, Math.round(number(item.quantity)));
      const price = number(item.unit_price);
      return {
        id: item.product_id,
        name: item.product_name || (product ? product.name : "Formula"),
        image: item.image_url || (product ? product.image : ""),
        size: item.size || (product ? product.size : ""),
        qty: qty,
        price: price,
        lineTotal: item.line_total === null || item.line_total === undefined
          ? commerce.round2(price * qty)
          : number(item.line_total)
      };
    });

    return {
      id: row.id,
      createdAt: createdAt,
      status: row.order_status || "processing",
      demo: false,
      customer: {
        name: customer.name || "",
        email: customer.email || "",
        phone: customer.phone || ""
      },
      address: address,
      delivery: {
        method: delivery.id,
        label: row.delivery_label || delivery.label,
        fee: number(row.shipping_fee),
        etaLabel: etaLabel,
        etaDays: etaDays
      },
      payment: { method: payment.id, label: payment.label },
      items: items,
      totals: {
        subtotal: number(row.subtotal),
        discount: number(row.discount),
        coupon: row.coupon_code || null,
        shipping: number(row.shipping_fee),
        total: number(row.total_amount)
      }
    };
  }

  window.GlowOrderModel = { fromRow: fromRow, status: status };
})();
