/* ==========================================================================
   GlowSkin — Commerce
   One source of truth for shipping, coupons, totals and demo orders.
   No payment data is collected or stored anywhere in this file.
   ========================================================================== */

(function () {
  "use strict";

  const ORDERS_KEY = "glowskin.orders.v1";

  const SHIPPING = {
    standard: {
      id: "standard",
      label: "Standard delivery",
      fee: 6.95,
      minDays: 3,
      maxDays: 5,
      freeThreshold: 50,
      blurb: "Tracked, carbon-neutral delivery."
    },
    express: {
      id: "express",
      label: "Express delivery",
      fee: 14.95,
      minDays: 1,
      maxDays: 2,
      freeThreshold: null,
      blurb: "Priority dispatch, signature on arrival."
    }
  };

  let THRESHOLD = 50;

  const COUPONS = {
    WELCOME10: { code: "WELCOME10", type: "percent", value: 10, label: "10% off formulas" },
    GLOW15: { code: "GLOW15", type: "percent", value: 15, label: "15% off formulas" },
    FREESHIP: { code: "FREESHIP", type: "shipping", value: 0, label: "Complimentary delivery" }
  };

  const PAYMENTS = {
    cod: { id: "cod", label: "Cash on delivery" },
    card: { id: "card", label: "Card payment (demo)" },
    transfer: { id: "transfer", label: "Bank transfer (demo)" }
  };

  const COUNTRIES = [
    { code: "US", name: "United States", postal: /^\d{5}(-\d{4})?$/, example: "10001" },
    { code: "CA", name: "Canada", postal: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, example: "M5V 2T6" },
    { code: "GB", name: "United Kingdom", postal: /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/, example: "SW1A 1AA" },
    { code: "AU", name: "Australia", postal: /^\d{4}$/, example: "2000" },
    { code: "DE", name: "Germany", postal: /^\d{5}$/, example: "10115" },
    { code: "FR", name: "France", postal: /^\d{5}$/, example: "75001" },
    { code: "NL", name: "Netherlands", postal: /^\d{4}\s?[A-Za-z]{2}$/, example: "1012 AB" },
    { code: "SE", name: "Sweden", postal: /^\d{3}\s?\d{2}$/, example: "111 22" }
  ];

  function round2(value) {
    return Math.round((Number(value) || 0) * 100) / 100;
  }

  function money(value) {
    const amount = round2(Math.max(0, Number(value) || 0));
    return "$" + amount.toFixed(amount % 1 === 0 ? 0 : 2);
  }

  function methodFor(id) {
    return SHIPPING[id] || SHIPPING.standard;
  }

  function couponFor(code) {
    const clean = String(code || "").trim().toUpperCase();
    return clean && COUPONS[clean] ? COUPONS[clean] : null;
  }

  function paymentFor(id) {
    return PAYMENTS[id] || PAYMENTS.cod;
  }

  function quote(input) {
    const options = input || {};
    const method = methodFor(options.method);
    const subtotal = round2(Math.max(0, Number(options.subtotal) || 0));
    const coupon = options.coupon ? couponFor(options.coupon.code || options.coupon) : null;

    let discount = 0;
    if (coupon && coupon.type === "percent") {
      discount = round2((subtotal * coupon.value) / 100);
    }

    let shipping = 0;
    if (subtotal > 0) {
      const freeAt = method.freeThreshold;
      shipping = freeAt !== null && freeAt !== undefined && subtotal >= freeAt ? 0 : method.fee;
    }
    if (coupon && coupon.type === "shipping") shipping = 0;

    return {
      subtotal: subtotal,
      discount: discount,
      shipping: shipping,
      total: round2(subtotal - discount + shipping),
      coupon: coupon,
      method: method,
      freeShipping: subtotal > 0 && shipping === 0,
      threshold: THRESHOLD,
      remaining: Math.max(0, round2(THRESHOLD - subtotal))
    };
  }

  function couponMessage(coupon) {
    if (!coupon) return "";
    if (coupon.type === "shipping") {
      return coupon.code + " applied — complimentary delivery.";
    }
    return coupon.code + " applied — " + coupon.value + "% off your formulas.";
  }

  /* Replace the demo shipping/coupon rules with rows loaded from the database. */
  function hydrate(config) {
    const input = config || {};
    const methods = Array.isArray(input.shipping) ? input.shipping : [];

    if (methods.length) {
      const next = {};
      methods.forEach(function (row) {
        const id = String(row.id || "").trim();
        if (!id) return;
        const free = row.free_threshold === null || row.free_threshold === undefined ? null : Number(row.free_threshold);
        next[id] = {
          id: id,
          label: row.label || id,
          fee: round2(row.fee),
          minDays: Number(row.min_days) || 3,
          maxDays: Number(row.max_days) || 5,
          freeThreshold: Number.isFinite(free) ? free : null,
          blurb: row.blurb || ""
        };
      });
      const ids = Object.keys(next);
      if (ids.length) {
        Object.keys(SHIPPING).forEach(function (key) {
          delete SHIPPING[key];
        });
        Object.assign(SHIPPING, next);
        if (!SHIPPING.standard) SHIPPING.standard = SHIPPING[ids[0]];
        const freeAt = SHIPPING.standard.freeThreshold;
        THRESHOLD = freeAt === null || freeAt === undefined ? 0 : freeAt;
      }
    }

    const coupons = Array.isArray(input.coupons) ? input.coupons : [];
    if (coupons.length) {
      const next = {};
      coupons.forEach(function (row) {
        const code = String(row.code || "").trim().toUpperCase();
        if (!code) return;
        next[code] = {
          code: code,
          type: row.type === "shipping" ? "shipping" : "percent",
          value: round2(row.value),
          label: row.label || (row.type === "shipping" ? "Complimentary delivery" : row.value + "% off formulas")
        };
      });
      Object.keys(COUPONS).forEach(function (key) {
        delete COUPONS[key];
      });
      Object.assign(COUPONS, next);
    }
  }

  function countryFor(code) {
    const clean = String(code || "").toUpperCase();
    return (
      COUNTRIES.find(function (country) {
        return country.code === clean;
      }) || COUNTRIES[0]
    );
  }

  function postalOk(countryCode, value) {
    const clean = String(value || "").trim();
    if (!clean) return false;
    return countryFor(countryCode).postal.test(clean);
  }

  const DATE_FMT = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });

  function addBusinessDays(date, days) {
    const next = new Date(date.getTime());
    let left = Math.max(0, days);
    while (left > 0) {
      next.setDate(next.getDate() + 1);
      const day = next.getDay();
      if (day !== 0 && day !== 6) left -= 1;
    }
    return next;
  }

  function deliveryEstimate(methodId, from) {
    const method = methodFor(methodId);
    const start = from ? new Date(from) : new Date();
    return {
      min: addBusinessDays(start, method.minDays).toISOString(),
      max: addBusinessDays(start, method.maxDays).toISOString(),
      label:
        DATE_FMT.format(addBusinessDays(start, method.minDays)) +
        " – " +
        DATE_FMT.format(addBusinessDays(start, method.maxDays)),
      days: method.minDays + "–" + method.maxDays + " business days"
    };
  }

  /* ---------------- Orders (local demo storage) ---------------- */

  function readOrders() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ORDERS_KEY));
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (order) {
        return order && typeof order.id === "string" && Array.isArray(order.items);
      });
    } catch (error) {
      return [];
    }
  }

  function persistOrders(orders) {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      return true;
    } catch (error) {
      return false;
    }
  }

  function orderById(id) {
    return (
      readOrders().find(function (order) {
        return order.id === id;
      }) || null
    );
  }

  function createOrderId() {
    const stamp = new Date();
    const date =
      String(stamp.getFullYear()).slice(2) +
      String(stamp.getMonth() + 1).padStart(2, "0") +
      String(stamp.getDate()).padStart(2, "0");
    const taken = readOrders().map(function (order) {
      return order.id;
    });

    for (let attempt = 0; attempt < 20; attempt += 1) {
      let tail = "";
      for (let i = 0; i < 4; i += 1) {
        tail += Math.floor(Math.random() * 36)
          .toString(36)
          .toUpperCase();
      }
      const id = "GS-" + date + "-" + tail;
      if (taken.indexOf(id) === -1) return id;
    }
    return "GS-" + date + "-" + Date.now().toString(36).toUpperCase();
  }

  function saveOrder(order) {
    if (!order || !order.id) return false;
    const orders = readOrders().filter(function (item) {
      return item.id !== order.id;
    });
    orders.unshift(order);
    if (!persistOrders(orders.slice(0, 40))) return false;
    return !!orderById(order.id);
  }

  /* Illustrative only — statuses advance in demo time, never real fulfillment. */
  function demoStatus(order) {
    const created = Date.parse(order && order.createdAt ? order.createdAt : "");
    const elapsed = Number.isFinite(created) ? (Date.now() - created) / 60000 : 0;
    if (elapsed < 1) return { key: "processing", label: "Processing", step: 0 };
    if (elapsed < 3) return { key: "confirmed", label: "Confirmed", step: 1 };
    if (elapsed < 6) return { key: "shipped", label: "Shipped", step: 2 };
    return { key: "delivered", label: "Delivered", step: 3 };
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  function addressLines(address) {
    if (!address) return [];
    const lines = [address.street];
    if (address.apt) lines.push(address.apt);
    lines.push([address.city, address.state, address.postal].filter(Boolean).join(", "));
    lines.push(countryFor(address.country).name);
    return lines.filter(Boolean);
  }

  /* Footer discovery link keeps order history reachable from every page. */
  document.querySelectorAll(".site-footer__links").forEach(function (list) {
    if (!/Bestsellers/i.test(list.textContent)) return;
    if (list.querySelector('a[href="orders.html"]')) return;
    const item = document.createElement("li");
    item.innerHTML = '<a href="orders.html">Order history</a>';
    list.appendChild(item);
  });

  window.GlowCommerce = {
    shipping: SHIPPING,
    get threshold() {
      return THRESHOLD;
    },
    coupons: COUPONS,
    payments: PAYMENTS,
    countries: COUNTRIES,
    ordersKey: ORDERS_KEY,
    round2: round2,
    money: money,
    methodFor: methodFor,
    couponFor: couponFor,
    couponMessage: couponMessage,
    paymentFor: paymentFor,
    quote: quote,
    hydrate: hydrate,
    countryFor: countryFor,
    postalOk: postalOk,
    deliveryEstimate: deliveryEstimate,
    readOrders: readOrders,
    orderById: orderById,
    createOrderId: createOrderId,
    saveOrder: saveOrder,
    demoStatus: demoStatus,
    formatDate: formatDate,
    addressLines: addressLines
  };
})();
