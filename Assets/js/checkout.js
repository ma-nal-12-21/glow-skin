/* ==========================================================================
   GlowSkin — Checkout (demo)
   Validates details, prices delivery and coupons, and stores a demo order.
   No payment data is collected, stored or processed.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  const cart = window.GlowCart;
  const commerce = window.GlowCommerce;
  const backend = window.GlowBackend;
  if (!catalog || !cart || !commerce) return;

  const form = document.querySelector("[data-checkout-form]");
  if (!form) return;

  const layout = document.querySelector("[data-checkout]");
  const emptyState = document.querySelector("[data-checkout-empty]");
  const alertBox = document.querySelector("[data-checkout-alert]");
  const authNotice = document.querySelector("[data-checkout-auth]");
  const itemsNode = document.querySelector("[data-checkout-items]");
  const summary = document.querySelector("[data-checkout-summary]");
  const summaryToggle = document.querySelector("[data-summary-toggle]");
  const promoForm = document.querySelector("[data-checkout-promo]");
  const promoInput = document.querySelector("[data-checkout-promo-input]");
  const promoMsg = document.querySelector("[data-checkout-promo-msg]");
  const submitButton = document.querySelector("[data-place-order]");

  const DRAFT_KEY = "glowskin.checkout.v1";
  const REQUEST_KEY = "glowskin.checkout.request.v1";
  const FIELDS = ["fullName", "email", "phone", "street", "apt", "city", "state", "postal"];

  let method = "standard";
  let payment = "cod";
  let attempted = false;
  let placing = false;

  function money(value) {
    return commerce.money(value);
  }

  function field(name) {
    return form.elements[name];
  }

  /* ---------------- Draft (session storage, no payment data) ---------------- */

  function readDraft() {
    try {
      const parsed = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  function writeDraft() {
    const values = {};
    FIELDS.forEach(function (name) {
      const input = field(name);
      if (input) values[name] = input.value;
    });
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ values: values, method: method, payment: payment })
      );
    } catch (error) {
      /* Session storage unavailable — checkout still works without drafts. */
    }
  }

  function restoreDraft() {
    const draft = readDraft();
    if (!draft) return;
    if (draft.values) {
      FIELDS.forEach(function (name) {
        const input = field(name);
        if (input && typeof draft.values[name] === "string") {
          input.value = draft.values[name];
        }
      });
    }
    if (draft.method && commerce.shipping[draft.method]) method = draft.method;
    if (draft.payment && commerce.payments[draft.payment]) payment = draft.payment;

    const methodRadio = form.querySelector('input[name="delivery"][value="' + method + '"]');
    if (methodRadio) methodRadio.checked = true;
    const paymentRadio = form.querySelector('input[name="payment"][value="' + payment + '"]');
    if (paymentRadio) paymentRadio.checked = true;

    const country = field("country");
    if (country) {
      updatePostalHint();
      const postal = field("postal");
      if (postal) postal.placeholder = commerce.countryFor(country.value).example;
    }
  }

  /* ---------------- Render ---------------- */

  function itemHTML(line) {
    const product = catalog.byId(line.id);
    if (!product) return "";
    const qty = line.qty;
    return (
      '<div class="checkout-item">' +
        '<a class="checkout-item__media" href="' + product.url + '" aria-label="View ' + product.name + '">' +
          '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy">' +
          '<span class="checkout-item__qty" aria-label="Quantity ' + qty + '">' + qty + "</span>" +
        "</a>" +
        '<div class="checkout-item__body">' +
          '<a class="checkout-item__name" href="' + product.url + '">' + product.name + "</a>" +
          '<p class="checkout-item__meta">' + product.categoryLabel + " · " + product.size + "</p>" +
          '<p class="checkout-item__unit">' + qty + " × " + money(product.price) + "</p>" +
        "</div>" +
        '<span class="checkout-item__price">' + money(commerce.round2(product.price * qty)) + "</span>" +
      "</div>"
    );
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value;
    });
  }

  function syncPaymentPanels() {
    document.querySelectorAll("[data-payment-panel]").forEach(function (panel) {
      panel.hidden = panel.dataset.paymentPanel !== payment;
    });
  }

  function syncDeliveryCopy(totals) {
    const standardNote = document.querySelector("[data-standard-note]");
    const standardPrice = document.querySelector("[data-standard-price]");
    if (standardPrice) {
      standardPrice.textContent =
        totals.subtotal >= commerce.threshold ? "Complimentary" : money(commerce.shipping.standard.fee);
    }
    if (standardNote) {
      standardNote.textContent =
        totals.subtotal >= commerce.threshold
          ? "Complimentary on this order"
          : money(commerce.round2(commerce.threshold - totals.subtotal)) + " more for complimentary delivery";
    }

    const standardEta = document.querySelector("[data-standard-eta]");
    const expressEta = document.querySelector("[data-express-eta]");
    if (standardEta) {
      standardEta.textContent =
        commerce.deliveryEstimate("standard").label + " · 3–5 business days";
    }
    if (expressEta) {
      expressEta.textContent =
        commerce.deliveryEstimate("express").label + " · 1–2 business days";
    }
  }

  function render() {
    const totals = cart.totals(method);
    const lines = cart.lines();
    const empty = lines.length === 0;

    if (emptyState) emptyState.hidden = !empty;
    if (layout) layout.hidden = empty;
    if (summary) summary.hidden = empty;
    if (empty) return;

    if (itemsNode) itemsNode.innerHTML = lines.map(itemHTML).join("");
    setText("[data-summary-count-label]", "(" + totals.count + (totals.count === 1 ? " item" : " items") + ")");
    setText("[data-summary-toggle-total]", money(totals.total));

    const discountRow = document.querySelector("[data-checkout-discount-row]");
    const coupon = totals.coupon;
    if (discountRow) {
      discountRow.hidden = !coupon;
      if (coupon) {
        setText("[data-checkout-coupon-code]", coupon.code);
        const amount = discountRow.querySelector("[data-checkout-discount]");
        if (amount) {
          amount.textContent =
            coupon.type === "percent" ? "−" + money(totals.discount) : "Free delivery";
        }
      }
    }

    setText("[data-checkout-ship-label]", totals.method.label);
    const shippingNode = document.querySelector("[data-checkout-shipping]");
    if (shippingNode) {
      shippingNode.textContent = totals.shipping === 0 ? "Complimentary" : money(totals.shipping);
      shippingNode.classList.toggle("is-free", totals.shipping === 0);
    }

    setText("[data-checkout-total]", money(totals.total));
    setText("[data-order-button-total]", "— " + money(totals.total));

    const note = document.querySelector("[data-checkout-ship-note]");
    if (note) {
      if (coupon && coupon.type === "shipping") {
        note.textContent = coupon.code + " applied — delivery is complimentary.";
      } else if (method === "express") {
        note.textContent = "Express delivery — " + money(commerce.shipping.express.fee) + ". Arrives in 1–2 business days.";
      } else if (totals.subtotal >= commerce.threshold) {
        note.textContent = "Complimentary standard delivery applied (orders over " + money(commerce.threshold) + ").";
      } else {
        note.textContent =
          money(commerce.round2(commerce.threshold - totals.subtotal)) +
          " more unlocks complimentary standard delivery.";
      }
    }

    syncDeliveryCopy(totals);
    syncPaymentPanels();

    if (promoInput) {
      if (!document.activeElement || document.activeElement !== promoInput) {
        promoInput.value = coupon ? coupon.code : "";
      }
    }
    if (promoMsg) {
      if (coupon) {
        promoMsg.dataset.state = "success";
        promoMsg.textContent = commerce.couponMessage(coupon);
      } else if (promoMsg.dataset.state !== "error") {
        promoMsg.dataset.state = "";
        promoMsg.textContent = "";
      }
    }

    if (summaryToggle) {
      summaryToggle.setAttribute(
        "aria-label",
        "Toggle order summary, " + totals.count + " items, total " + money(totals.total)
      );
    }
  }

  /* ---------------- Validation ---------------- */

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE = /^[+\d][\d\s().-]{6,}$/;

  function updatePostalHint() {
    const country = field("country");
    const postal = field("postal");
    if (!country || !postal) return;
    const info = commerce.countryFor(country.value);
    postal.placeholder = info.example;
    const hint = document.querySelector("[data-postal-hint]");
    if (hint) hint.textContent = "Example: " + info.example;
  }

  function validateField(name) {
    const input = field(name);
    if (!input) return "";
    const value = String(input.value || "").trim();

    if (name === "apt") return "";

    if (!value) {
      if (name === "phone") return "Enter your phone number.";
      return "This field is required.";
    }

    if (name === "fullName" && value.length < 2) return "Enter your full name.";
    if (name === "email" && !EMAIL.test(value)) return "Enter a valid email address, like ava@example.com.";
    if (name === "phone") {
      const digits = value.replace(/\D/g, "");
      if (!PHONE.test(value) || digits.length < 7 || digits.length > 15) {
        return "Enter a valid phone number (7–15 digits).";
      }
    }
    if (name === "street" && value.length < 4) return "Enter your street and number.";
    if (name === "city" && value.length < 2) return "Enter your city.";
    if (name === "state" && value.length < 2) return "Enter your state or province.";
    if (name === "postal") {
      const country = field("country");
      const info = commerce.countryFor(country ? country.value : "US");
      if (!commerce.postalOk(info.code, value)) {
        return "Enter a valid postal code for " + info.name + " (e.g. " + info.example + ").";
      }
    }
    return "";
  }

  function showError(name, message) {
    const input = field(name);
    if (!input) return;
    const wrap = input.closest(".field");
    if (wrap) wrap.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    const node = form.querySelector('[data-error-for="' + name + '"]');
    if (node) node.textContent = message;
  }

  function clearError(name) {
    const input = field(name);
    if (!input) return;
    const wrap = input.closest(".field");
    if (wrap) wrap.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    const node = form.querySelector('[data-error-for="' + name + '"]');
    if (node) node.textContent = "";
  }

  function validateAll() {
    let firstBad = null;
    ["fullName", "email", "phone", "street", "apt", "city", "state", "postal"].forEach(function (name) {
      const message = validateField(name);
      if (message) {
        showError(name, message);
        if (!firstBad) firstBad = field(name);
      } else {
        clearError(name);
      }
    });
    return firstBad;
  }

  function showAlert(message) {
    if (!alertBox) return;
    alertBox.hidden = false;
    alertBox.textContent = message;
    alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function hideAlert() {
    if (!alertBox) return;
    alertBox.hidden = true;
    alertBox.textContent = "";
  }

  /* ---------------- Account & secure order ---------------- */

  function syncAuthNotice() {
    if (!authNotice) return;
    authNotice.hidden = !(backend && backend.configured && !backend.userId());
  }

  function prefillProfile() {
    if (!backend || !backend.configured || !backend.userId()) return;
    const profile = backend.profile() || {};
    const values = {
      fullName: profile.full_name,
      email: profile.email || backend.userEmail(),
      phone: profile.phone
    };
    let filled = false;
    Object.keys(values).forEach(function (name) {
      const input = field(name);
      if (input && !String(input.value || "").trim() && values[name]) {
        input.value = values[name];
        filled = true;
      }
    });
    if (filled) writeDraft();
  }

  /* One id per checkout attempt: a retry returns the first order instead of duplicating it. */
  function requestId() {
    try {
      const existing = sessionStorage.getItem(REQUEST_KEY);
      if (existing) return existing;
    } catch (error) {
      /* Session storage unavailable. */
    }
    const id =
      window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : "req-" + Date.now() + "-" + Math.random().toString(16).slice(2);
    try {
      sessionStorage.setItem(REQUEST_KEY, id);
    } catch (error) {
      /* Session storage unavailable. */
    }
    return id;
  }

  function clearRequestId() {
    try {
      sessionStorage.removeItem(REQUEST_KEY);
    } catch (error) {
      /* Best effort. */
    }
  }

  function setSubmitting(on, label) {
    if (!submitButton) return;
    if (on) {
      submitButton.dataset.label = submitButton.innerHTML;
      submitButton.disabled = true;
      submitButton.textContent = label || "Placing order…";
    } else {
      submitButton.disabled = false;
      if (submitButton.dataset.label) {
        submitButton.innerHTML = submitButton.dataset.label;
        delete submitButton.dataset.label;
      }
    }
  }

  function orderPayload(countryInfo, totals) {
    const lines = cart.lines();
    return {
      requestId: requestId(),
      items: lines.map(function (line) {
        return { product_id: line.id, quantity: line.qty };
      }),
      paymentMethod: payment,
      deliveryMethod: method,
      coupon: totals.coupon ? totals.coupon.code : null,
      address: {
        street: field("street").value.trim(),
        apt: field("apt").value.trim(),
        city: field("city").value.trim(),
        state: field("state").value.trim(),
        postal: field("postal").value.trim(),
        country: countryInfo.code
      },
      customer: {
        name: field("fullName").value.trim(),
        email: field("email").value.trim(),
        phone: field("phone").value.trim()
      }
    };
  }

  async function placeServerOrder(countryInfo, totals) {
    setSubmitting(true, "Placing order…");
    placing = true;
    try {
      const result = await backend.placeOrder(orderPayload(countryInfo, totals));
      const id = result && (result.id || result.order_id || result.orderId);
      if (!id) throw new Error("ORDER_FAILED");

      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch (error) {
        /* Best effort. */
      }
      clearRequestId();
      cart.clear();
      window.location.href = "order-success.html?order=" + encodeURIComponent(id);
    } catch (error) {
      placing = false;
      setSubmitting(false);
      showAlert(backend.friendlyError(error));
      syncAuthNotice();
    }
  }

  /* ---------------- Events ---------------- */

  form.addEventListener("input", function (event) {
    const input = event.target;
    if (!input.name || FIELDS.indexOf(input.name) === -1) return;
    writeDraft();
    if (attempted && validateField(input.name) === "") clearError(input.name);
    if (attempted && validateField(input.name) !== "") showError(input.name, validateField(input.name));
    hideAlert();
  });

  form.addEventListener("change", function (event) {
    const input = event.target;

    if (input.name === "delivery") {
      method = commerce.shipping[input.value] ? input.value : "standard";
      writeDraft();
      render();
      return;
    }

    if (input.name === "payment") {
      payment = commerce.payments[input.value] ? input.value : "cod";
      writeDraft();
      syncPaymentPanels();
      return;
    }

    if (input.name === "country") {
      updatePostalHint();
      writeDraft();
      if (attempted) {
        const message = validateField("postal");
        message ? showError("postal", message) : clearError("postal");
      }
      return;
    }

    if (input.name && FIELDS.indexOf(input.name) !== -1) {
      writeDraft();
      if (attempted) {
        const message = validateField(input.name);
        message ? showError(input.name, message) : clearError(input.name);
      }
    }
  });

  form.addEventListener("blur", function (event) {
    const input = event.target;
    if (!input.name || FIELDS.indexOf(input.name) === -1) return;
    if (!String(input.value || "").trim()) return;
    const message = validateField(input.name);
    if (message) showError(input.name, message);
    else clearError(input.name);
  }, true);

  if (promoForm && promoInput) {
    promoForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const result = cart.applyPromo(promoInput.value);
      if (result.ok) {
        promoInput.value = cart.promo() ? cart.promo().code : promoInput.value.trim().toUpperCase();
        promoInput.blur();
      }
      if (promoMsg) {
        promoMsg.dataset.state = result.ok ? "success" : result.already ? "info" : "error";
        promoMsg.textContent = result.message;
      }
    });
  }

  document.querySelectorAll("[data-checkout-clear-coupon]").forEach(function (button) {
    button.addEventListener("click", function () {
      cart.clearPromo();
    });
  });

  if (summaryToggle && summary) {
    summaryToggle.addEventListener("click", function () {
      const open = summary.classList.toggle("is-open");
      summaryToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    hideAlert();
    if (placing) return;

    if (backend && backend.configured && !backend.userId()) {
      syncAuthNotice();
      showAlert("Please sign in or create an account to place your order. Your bag stays exactly as it is.");
      return;
    }

    if (cart.count() === 0) {
      render();
      return;
    }

    attempted = true;
    const firstBad = validateAll();
    if (firstBad) {
      showAlert("Please review the highlighted fields before placing your order.");
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const country = field("country");
    const countryInfo = commerce.countryFor(country ? country.value : "US");
    const totals = cart.totals(method);

    if (backend && backend.configured) {
      await placeServerOrder(countryInfo, totals);
      return;
    }

    const createdAt = new Date();
    const eta = commerce.deliveryEstimate(method, createdAt);
    const paymentInfo = commerce.paymentFor(payment);

    const order = {
      id: commerce.createOrderId(),
      createdAt: createdAt.toISOString(),
      status: "processing",
      demo: true,
      customer: {
        name: field("fullName").value.trim(),
        email: field("email").value.trim(),
        phone: field("phone").value.trim()
      },
      address: {
        street: field("street").value.trim(),
        apt: field("apt").value.trim(),
        city: field("city").value.trim(),
        state: field("state").value.trim(),
        postal: field("postal").value.trim(),
        country: countryInfo.code,
        countryName: countryInfo.name
      },
      delivery: {
        method: totals.method.id,
        label: totals.method.label,
        fee: totals.method.fee,
        etaLabel: eta.label,
        etaDays: eta.days
      },
      payment: { method: paymentInfo.id, label: paymentInfo.label },
      items: cart.lines().map(function (line) {
        const product = catalog.byId(line.id);
        return {
          id: product.id,
          name: product.name,
          image: product.image,
          size: product.size,
          qty: line.qty,
          price: product.price,
          lineTotal: commerce.round2(product.price * line.qty)
        };
      }),
      totals: {
        subtotal: totals.subtotal,
        discount: totals.discount,
        coupon: totals.coupon ? totals.coupon.code : null,
        shipping: totals.shipping,
        total: totals.total
      }
    };

    setSubmitting(true, "Placing demo order…");
    placing = true;

    const saved = commerce.saveOrder(order);
    if (!saved) {
      placing = false;
      setSubmitting(false);
      showAlert("Your demo order could not be saved on this device. Check browser storage and try again.");
      return;
    }

    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch (error) {
      /* Draft cleanup is best-effort. */
    }

    cart.clear();
    window.location.href = "order-success.html?order=" + encodeURIComponent(order.id);
  });

  /* ---------------- Boot ---------------- */

  restoreDraft();
  prefillProfile();
  updatePostalHint();
  render();
  syncPaymentPanels();
  syncAuthNotice();

  if (backend && backend.onAuth) {
    backend.onAuth(function () {
      syncAuthNotice();
      prefillProfile();
    });
  }

  if (backend && backend.ready) {
    Promise.resolve(backend.ready).then(function () {
      prefillProfile();
      syncAuthNotice();
    });
  }

  document.addEventListener("glowskin:bag-change", render);
})();
