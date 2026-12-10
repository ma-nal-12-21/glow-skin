/* ==========================================================================
   GlowSkin — Atelier dashboard
   Product, order and customer management. The UI gate is convenience only:
   every read and write is authorised by Row Level Security in Postgres.
   ========================================================================== */

(function () {
  "use strict";

  const backend = window.GlowBackend;
  const commerce = window.GlowCommerce;
  const catalog = window.GlowCatalog;
  if (!backend || !commerce) return;

  const demo = document.querySelector("[data-admin-demo]");
  const gate = document.querySelector("[data-admin-gate]");
  const app = document.querySelector("[data-admin-app]");
  const flash = document.querySelector("[data-admin-flash]");
  const search = document.querySelector("[data-admin-product-search]");
  const productsBody = document.querySelector("[data-admin-products]");
  const ordersBody = document.querySelector("[data-admin-orders]");
  const customersBody = document.querySelector("[data-admin-customers]");
  const form = document.querySelector("[data-admin-product-form]");

  const state = { products: [], orders: [], profiles: [], filter: "", editingId: null, busy: false };

  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function setFlash(message, status) {
    if (!flash) return;
    flash.hidden = !message;
    flash.dataset.state = status || "";
    flash.textContent = message || "";
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value;
    });
  }

  function money(value) {
    return commerce.money(value);
  }

  function splitLines(value) {
    return String(value || "")
      .split(/\r?\n/)
      .map(function (item) {
        return item.trim();
      })
      .filter(Boolean);
  }

  function splitCommas(value) {
    return String(value || "")
      .split(",")
      .map(function (item) {
        return item.trim();
      })
      .filter(Boolean);
  }

  /* ---------------- Gating ---------------- */

  function showGate(title, copy) {
    if (!gate) return;
    gate.hidden = false;
    const titleNode = gate.querySelector("[data-admin-gate-title]");
    if (titleNode) titleNode.textContent = title;
    const copyNode = gate.querySelector("[data-admin-gate-copy]");
    if (copyNode) {
      copyNode.textContent = copy + " ";
      const link = document.createElement("a");
      link.href = "account.html";
      link.textContent = "Go to account";
      copyNode.appendChild(link);
    }
  }

  /* ---------------- Rendering ---------------- */

  function renderStats() {
    const open = state.orders.filter(function (order) {
      return order.order_status !== "delivered" && order.order_status !== "cancelled";
    }).length;
    setText("[data-admin-stat-products]", state.products.length);
    setText("[data-admin-stat-orders]", state.orders.length);
    setText("[data-admin-stat-customers]", state.profiles.length);
    setText("[data-admin-stat-open]", open);
  }

  function renderProducts() {
    if (!productsBody) return;
    const filter = state.filter.toLowerCase();
    const rows = state.products.filter(function (product) {
      if (!filter) return true;
      return (
        String(product.name || "").toLowerCase().indexOf(filter) !== -1 ||
        String(product.id || "").toLowerCase().indexOf(filter) !== -1 ||
        String(product.category || "").toLowerCase().indexOf(filter) !== -1
      );
    });

    if (!rows.length) {
      productsBody.innerHTML = '<tr><td colspan="6" class="admin-empty">No products match.</td></tr>';
      return;
    }

    productsBody.innerHTML = rows
      .map(function (product) {
        const stock = Number(product.stock_quantity) || 0;
        const image = (product.images && product.images[0]) || "";
        return (
          "<tr>" +
            '<td><div class="admin-product">' +
              (image ? '<img src="' + esc(image) + '" alt="" loading="lazy">' : '<span class="admin-product__blank"></span>') +
              "<div><strong>" + esc(product.name) + "</strong>" +
              "<span>" + esc(product.id) + (product.size ? " · " + esc(product.size) : "") + "</span></div>" +
            "</div></td>" +
            "<td>" + esc(product.category) + "</td>" +
            "<td>" + money(product.price) + "</td>" +
            '<td><span class="' + (stock <= 8 ? "admin-low" : "") + '">' + stock + "</span></td>" +
            '<td><span class="admin-pill ' + (product.active ? "is-active" : "is-archived") + '">' +
              (product.active ? "Active" : "Archived") + "</span></td>" +
            '<td class="admin-table__actions">' +
              '<button type="button" class="admin-action" data-admin-edit="' + esc(product.id) + '">Edit</button>' +
              '<button type="button" class="admin-action" data-admin-toggle="' + esc(product.id) + '" data-active="' + (product.active ? "true" : "false") + '">' +
                (product.active ? "Archive" : "Restore") + "</button>" +
              '<button type="button" class="admin-action admin-action--danger" data-admin-delete="' + esc(product.id) + '">Delete</button>' +
            "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function statusOptions(current) {
    return ["processing", "confirmed", "shipped", "delivered", "cancelled"]
      .map(function (value) {
        return (
          '<option value="' + value + '"' + (value === current ? " selected" : "") + ">" +
            value.charAt(0).toUpperCase() + value.slice(1) +
          "</option>"
        );
      })
      .join("");
  }

  function renderOrders() {
    if (!ordersBody) return;
    if (!state.orders.length) {
      ordersBody.innerHTML = '<tr><td colspan="6" class="admin-empty">No orders yet.</td></tr>';
      return;
    }

    ordersBody.innerHTML = state.orders
      .map(function (order) {
        const items = order.order_items || [];
        const count = items.reduce(function (total, item) {
          return total + Number(item.quantity || 0);
        }, 0);
        const customer = order.customer || {};
        return (
          "<tr>" +
            "<td><strong>" + esc(order.id) + "</strong><span>" + count + (count === 1 ? " item" : " items") + "</span></td>" +
            "<td>" + esc(commerce.formatDate(order.created_at)) + "</td>" +
            "<td><strong>" + esc(customer.name || "—") + "</strong><span>" + esc(customer.email || "") + "</span></td>" +
            "<td>" + money(order.total_amount) + "</td>" +
            "<td>" + esc(commerce.paymentFor(order.payment_method).label) + "</td>" +
            '<td><select class="admin-select" data-admin-order="' + esc(order.id) + '" data-current="' + esc(order.order_status) + '">' +
              statusOptions(order.order_status) +
            "</select></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderCustomers() {
    if (!customersBody) return;
    if (!state.profiles.length) {
      customersBody.innerHTML = '<tr><td colspan="5" class="admin-empty">No customers yet.</td></tr>';
      return;
    }
    customersBody.innerHTML = state.profiles
      .map(function (profile) {
        return (
          "<tr>" +
            "<td><strong>" + esc(profile.full_name || "—") + "</strong></td>" +
            "<td>" + esc(profile.email || "—") + "</td>" +
            "<td>" + esc(profile.phone || "—") + "</td>" +
            "<td>" + (profile.is_admin ? "Administrator" : "Customer") + "</td>" +
            "<td>" + esc(commerce.formatDate(profile.created_at)) + "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderAll() {
    renderStats();
    renderProducts();
    renderOrders();
    renderCustomers();
  }

  async function loadAll() {
    setFlash("Loading dashboard…", "info");
    try {
      const result = await Promise.all([
        backend.fetchAllProducts(),
        backend.fetchAllOrders(),
        backend.fetchProfiles()
      ]);
      state.products = result[0] || [];
      state.orders = result[1] || [];
      state.profiles = result[2] || [];
      setFlash("");
      renderAll();
    } catch (error) {
      setFlash(backend.friendlyError(error), "error");
    }
  }

  /* ---------------- Product editor ---------------- */

  function openEditor(product) {
    if (!form) return;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });

    const idInput = form.elements.id;
    const kicker = document.querySelector("[data-admin-editor-kicker]");
    const title = document.querySelector("[data-admin-editor-title]");

    if (product) {
      state.editingId = product.id;
      form.elements.name.value = product.name || "";
      form.elements.id.value = product.id || "";
      form.elements.category.value = product.category || "skincare";
      form.elements.size.value = product.size || "";
      form.elements.price.value = product.price;
      form.elements.original_price.value = product.original_price === null || product.original_price === undefined ? "" : product.original_price;
      form.elements.stock_quantity.value = product.stock_quantity;
      form.elements.rating.value = product.rating === null || product.rating === undefined ? 4.8 : product.rating;
      form.elements.review_count.value = product.review_count || 0;
      form.elements.skin_type.value = product.skin_type || "";
      form.elements.short_description.value = product.short_description || "";
      form.elements.description.value = product.description || "";
      form.elements.images.value = (product.images || []).join("\n");
      form.elements.ingredients.value = (product.ingredients || []).join(", ");
      form.elements.benefits.value = (product.benefits || []).join("\n");
      form.elements.bestseller.checked = !!product.bestseller;
      form.elements.is_new.checked = !!product.is_new;
      form.elements.active.checked = !!product.active;
      if (idInput) idInput.disabled = true;
      if (kicker) kicker.textContent = "Editing product";
      if (title) title.textContent = product.name || "Edit product";
    } else {
      state.editingId = null;
      form.reset();
      form.elements.rating.value = "4.8";
      form.elements.review_count.value = "0";
      form.elements.active.checked = true;
      if (idInput) idInput.disabled = false;
      if (kicker) kicker.textContent = "New product";
      if (title) title.textContent = "Add a formula";
    }
  }

  function closeEditor() {
    if (!form) return;
    form.hidden = true;
    state.editingId = null;
    const idInput = form.elements.id;
    if (idInput) idInput.disabled = false;
  }

  function productPayload() {
    const name = form.elements.name.value.trim();
    const id = backend.slugify(form.elements.id.value.trim() || name);
    const category = form.elements.category.value;
    const price = Number(form.elements.price.value);
    const original = form.elements.original_price.value;
    const stock = Number(form.elements.stock_quantity.value);

    if (!name) return { error: "Add a product name." };
    if (!id) return { error: "Add a product ID." };
    if (!Number.isFinite(price) || price < 0) return { error: "Enter a valid price." };
    if (!Number.isFinite(stock) || stock < 0) return { error: "Enter a valid stock quantity." };

    if (!state.editingId && state.products.some(function (product) {
      return product.id === id;
    })) {
      return { error: "A product with the ID “" + id + "” already exists." };
    }

    return {
      payload: {
        id: id,
        name: name,
        category: category,
        size: form.elements.size.value.trim(),
        price: Math.round(price * 100) / 100,
        original_price: original === "" ? null : Math.round(Number(original) * 100) / 100,
        stock_quantity: Math.round(stock),
        rating: Number(form.elements.rating.value) || 0,
        review_count: Math.round(Number(form.elements.review_count.value) || 0),
        skin_type: form.elements.skin_type.value.trim(),
        short_description: form.elements.short_description.value.trim(),
        description: form.elements.description.value.trim(),
        images: splitLines(form.elements.images.value),
        ingredients: splitCommas(form.elements.ingredients.value),
        benefits: splitLines(form.elements.benefits.value),
        bestseller: form.elements.bestseller.checked,
        is_new: form.elements.is_new.checked,
        active: form.elements.active.checked
      }
    };
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (state.busy) return;

    const result = productPayload();
    if (result.error) {
      setFlash(result.error, "error");
      return;
    }

    state.busy = true;
    const save = form.querySelector("[data-admin-save]");
    if (save) {
      save.disabled = true;
      save.textContent = "Saving…";
    }
    try {
      await backend.saveProduct(result.payload);
      await loadAll();
      closeEditor();
      setFlash("Product saved. The storefront will show the update on next load.", "success");
      if (window.GlowUI) window.GlowUI.toast("Product saved");
    } catch (error) {
      setFlash(backend.friendlyError(error), "error");
    } finally {
      state.busy = false;
      if (save) {
        save.disabled = false;
        save.textContent = "Save product";
      }
    }
  });

  document.querySelectorAll("[data-admin-new]").forEach(function (button) {
    button.addEventListener("click", function () {
      openEditor(null);
    });
  });

  document.querySelectorAll("[data-admin-close]").forEach(function (button) {
    button.addEventListener("click", closeEditor);
  });

  const upload = document.querySelector("[data-admin-upload]");
  if (upload) {
    upload.addEventListener("change", async function () {
      const file = upload.files && upload.files[0];
      if (!file) return;
      setFlash("Uploading image…", "info");
      upload.disabled = true;
      try {
        const url = await backend.uploadProductImage(file);
        const field = form.elements.images;
        field.value = field.value.trim() ? field.value.trim() + "\n" + url : url;
        setFlash("Image uploaded and added to this product.", "success");
      } catch (error) {
        setFlash(backend.friendlyError(error), "error");
      } finally {
        upload.disabled = false;
        upload.value = "";
      }
    });
  }

  if (search) {
    search.addEventListener("input", function () {
      state.filter = search.value.trim();
      renderProducts();
    });
  }

  if (productsBody) {
    productsBody.addEventListener("click", async function (event) {
      const edit = event.target.closest("[data-admin-edit]");
      if (edit) {
        const product = state.products.find(function (row) {
          return row.id === edit.dataset.adminEdit;
        });
        if (product) openEditor(product);
        return;
      }

      const toggle = event.target.closest("[data-admin-toggle]");
      if (toggle) {
        toggle.disabled = true;
        try {
          const active = toggle.dataset.active !== "true";
          await backend.setProductActive(toggle.dataset.adminToggle, active);
          await loadAll();
          setFlash(active ? "Product restored to the storefront." : "Product archived.", "success");
        } catch (error) {
          toggle.disabled = false;
          setFlash(backend.friendlyError(error), "error");
        }
        return;
      }

      const remove = event.target.closest("[data-admin-delete]");
      if (remove) {
        const id = remove.dataset.adminDelete;
        const product = state.products.find(function (row) {
          return row.id === id;
        });
        const label = product ? product.name : id;
        if (!window.confirm("Delete “" + label + "” permanently? Order receipts keep their snapshots.")) return;
        remove.disabled = true;
        try {
          await backend.deleteProduct(id);
          await loadAll();
          setFlash("Product deleted.", "success");
        } catch (error) {
          remove.disabled = false;
          setFlash(backend.friendlyError(error), "error");
        }
      }
    });
  }

  if (ordersBody) {
    ordersBody.addEventListener("change", async function (event) {
      const select = event.target.closest("[data-admin-order]");
      if (!select) return;
      const previous = select.dataset.current;
      select.disabled = true;
      try {
        await backend.updateOrderStatus(select.dataset.adminOrder, select.value);
        select.dataset.current = select.value;
        state.orders.forEach(function (order) {
          if (order.id === select.dataset.adminOrder) order.order_status = select.value;
        });
        renderStats();
        setFlash("Order " + select.dataset.adminOrder + " updated to " + select.value + ".", "success");
      } catch (error) {
        select.value = previous;
        setFlash(backend.friendlyError(error), "error");
      } finally {
        select.disabled = false;
      }
    });
  }

  document.querySelectorAll("[data-admin-tab]").forEach(function (button) {
    button.addEventListener("click", function () {
      const name = button.dataset.adminTab;
      document.querySelectorAll("[data-admin-tab]").forEach(function (tab) {
        const active = tab === button;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll("[data-admin-panel]").forEach(function (panel) {
        panel.hidden = panel.dataset.adminPanel !== name;
      });
    });
  });

  /* ---------------- Start ---------------- */

  if (!backend.configured) {
    if (demo) demo.hidden = false;
    return;
  }

  Promise.resolve(backend.ready).then(function () {
    if (!backend.userId()) {
      showGate(
        "Sign in to open the dashboard",
        "Sign in with an administrator account. Access is verified by the store database."
      );
      return;
    }
    if (!backend.isAdmin()) {
      showGate(
        "Administrator access required",
        "This account does not have administrator permissions."
      );
      return;
    }
    if (gate) gate.hidden = true;
    if (app) app.hidden = false;
    loadAll();
  });

  backend.onAuth(function () {
    if (!backend.userId() || !backend.isAdmin()) {
      if (app) app.hidden = true;
      if (!backend.userId()) {
        showGate("Sign in to open the dashboard", "Sign in with an administrator account.");
      } else {
        showGate("Administrator access required", "This account does not have administrator permissions.");
      }
      return;
    }
    if (gate) gate.hidden = true;
    if (app) app.hidden = false;
    if (!state.products.length) loadAll();
  });
})();
