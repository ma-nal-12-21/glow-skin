/* ==========================================================================
   GlowSkin — Shared UI
   Header, overlays, search, sorting, newsletter, toasts, reveals.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;

  const ICON_CHECK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12.5 9.2 18 20 6.5"/></svg>';

  /* ---------------- Toast ---------------- */

  const toastStack = document.createElement("div");
  toastStack.className = "toast-stack";
  toastStack.setAttribute("role", "status");
  toastStack.setAttribute("aria-live", "polite");
  document.body.appendChild(toastStack);

  function toast(message) {
    while (toastStack.children.length > 2) {
      toastStack.firstElementChild.remove();
    }

    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = ICON_CHECK + "<span></span>";
    node.querySelector("span").textContent = message;
    toastStack.appendChild(node);

    window.setTimeout(function () {
      node.classList.add("is-out");
      window.setTimeout(function () {
        node.remove();
      }, 400);
    }, 3400);
  }

  /* ---------------- Overlay panels ---------------- */

  const quickView = document.createElement("div");
  quickView.className = "quick-view";
  quickView.setAttribute("data-quick-view-panel", "");
  quickView.setAttribute("role", "dialog");
  quickView.setAttribute("aria-modal", "true");
  quickView.setAttribute("aria-label", "Product quick view");
  quickView.innerHTML =
    '<div class="quick-view__inner">' +
      '<button class="icon-btn quick-view__close" type="button" data-close-panels aria-label="Close quick view">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      "</button>" +
      '<div class="quick-view__body" data-quick-view-body></div>' +
    "</div>";
  document.body.appendChild(quickView);

  const backdrop = document.querySelector(".backdrop");
  const panels = Array.prototype.slice.call(
    document.querySelectorAll(".bag-drawer, .search-panel, .mobile-menu, .quick-view, .filter-drawer")
  );
  let lastTrigger = null;

  panels.forEach(function (panel) {
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
  });

  function registerPanel(panel) {
    if (!panel || panels.indexOf(panel) !== -1) return;
    panels.push(panel);
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
  }

  function closePanels() {
    const wasOpen = panels.some(function (panel) {
      return panel.classList.contains("is-open");
    });

    panels.forEach(function (panel) {
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      panel.inert = true;
    });

    if (backdrop) backdrop.classList.remove("is-open");
    document.body.classList.remove("no-scroll");

    if (wasOpen && lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  function openPanel(panel, trigger, options) {
    if (!panel) return;
    if (panel.classList.contains("is-open")) {
      closePanels();
      return;
    }

    closePanels();
    lastTrigger = trigger || document.activeElement;

    panel.inert = false;
    panel.setAttribute("aria-hidden", "false");
    panel.classList.add("is-open");
    if (backdrop) backdrop.classList.add("is-open");
    document.body.classList.add("no-scroll");

    const target =
      panel.querySelector("[data-autofocus]") ||
      panel.querySelector("input, button, a");
    if (target) {
      window.setTimeout(function () {
        target.focus({ preventScroll: true });
      }, 90);
    }

    if (options && options.onOpen) options.onOpen();
  }

  /* ---------------- Search ---------------- */

  const searchPanel = document.querySelector("[data-search-panel]");
  const searchInput = document.querySelector("[data-search-input]");
  const searchResults = document.querySelector("[data-search-results]");
  const searchEmpty = document.querySelector("[data-search-empty]");
  const searchCount = document.querySelector("[data-search-count]");

  let searchSuggest = document.querySelector("[data-search-suggest]");
  if (searchInput && !searchSuggest) {
    const hints = document.querySelector(".search-hints");
    searchSuggest = document.createElement("div");
    searchSuggest.className = "search-suggest";
    searchSuggest.setAttribute("data-search-suggest", "");
    if (hints && hints.parentElement) {
      hints.insertAdjacentElement("afterend", searchSuggest);
    } else if (searchInput.parentElement) {
      searchInput.parentElement.insertAdjacentElement("afterend", searchSuggest);
    }
  }

  function resultHTML(product) {
    return (
      '<a class="search-result" href="' + product.url + '">' +
        '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy">' +
        "<div>" +
          '<p class="search-result__cat">' + product.categoryLabel + "</p>" +
          "<h3>" + product.name + "</h3>" +
          '<p class="search-result__price">' + catalog.money(product.price) +
            (product.compareAt ? " <del>" + catalog.money(product.compareAt) + "</del>" : "") +
          "</p>" +
        "</div>" +
      "</a>"
    );
  }

  function suggestTerms(query, products) {
    const q = query.toLowerCase();
    const tokens = [];

    products.forEach(function (product) {
      const candidates = [product.categoryLabel, product.concern]
        .concat(product.benefitTags || [])
        .concat(product.ingredients);

      candidates.forEach(function (term) {
        const clean = String(term).trim();
        if (!clean) return;
        const lower = clean.toLowerCase();
        if (lower === q || lower.indexOf(q) === -1) return;
        if (
          tokens.every(function (existing) {
            return existing.toLowerCase() !== lower;
          })
        ) {
          tokens.push(clean);
        }
      });
    });

    return tokens.slice(0, 6);
  }

  function renderSuggestions(query, products) {
    if (!searchSuggest) return;
    if (!query || !products.length) {
      searchSuggest.innerHTML = "";
      searchSuggest.hidden = true;
      return;
    }

    const tokens = suggestTerms(query, products);
    if (!tokens.length) {
      searchSuggest.innerHTML = "";
      searchSuggest.hidden = true;
      return;
    }

    searchSuggest.hidden = false;
    searchSuggest.innerHTML =
      '<span class="search-suggest__label">Related</span>' +
      tokens
        .map(function (term) {
          return '<button type="button" data-search-term="' + term + '">' + term + "</button>";
        })
        .join("");
  }

  function runSearch() {
    if (!searchInput || !searchResults) return;

    const query = searchInput.value.trim();
    let products;
    let label;

    if (!query) {
      products = catalog.bestsellers(4);
      label = "Most loved right now";
    } else {
      products = catalog.search(query);
      if (!products.length) {
        label = "";
      } else if (products.length > 8) {
        label = "8 of " + products.length + " formulas for “" + query + "”";
      } else {
        label = products.length + (products.length === 1 ? " formula" : " formulas") + " for “" + query + "”";
      }
    }

    const visible = products.slice(0, 8);
    searchResults.innerHTML = visible.map(resultHTML).join("");
    renderSuggestions(query, products);

    if (searchEmpty) {
      searchEmpty.hidden = visible.length > 0;
    }

    if (searchCount) {
      searchCount.textContent = label;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", runSearch);

    searchInput.addEventListener("keydown", function (event) {
      if (event.key !== "Enter") return;
      event.preventDefault();
      const first = searchResults ? searchResults.querySelector("a") : null;
      if (first) window.location.href = first.getAttribute("href");
    });
  }

  document.addEventListener("click", function (event) {
    const chip = event.target.closest("[data-search-term]");
    if (!chip || !searchInput) return;
    searchInput.value = chip.dataset.searchTerm;
    runSearch();
    searchInput.focus();
  });

  /* ---------------- Open / close bindings ---------------- */

  document.querySelectorAll("[data-open-search]").forEach(function (button) {
    button.addEventListener("click", function () {
      openPanel(searchPanel, button, { onOpen: runSearch });
    });
  });

  function openBag(trigger) {
    if (window.GlowCart) window.GlowCart.render();
    openPanel(document.querySelector("[data-bag-drawer]"), trigger);
  }

  /* ---------------- Quick view ---------------- */

  function quickViewHTML(product) {
    const badge = catalog.badgeFor(product);
    const stock = catalog.stockLabel(product);
    const thumbs = product.gallery
      .map(function (image, index) {
        return (
          '<button type="button" class="quick-view__thumb" data-qv-thumb="' + image.src + '" data-qv-alt="' + image.alt + '" aria-label="View image ' + (index + 1) + ' of ' + product.name + '"' +
            (index === 0 ? ' aria-current="true"' : "") + ">" +
            '<img src="' + image.src + '" alt="" loading="lazy">' +
          "</button>"
        );
      })
      .join("");

    const price = product.compareAt
      ? catalog.money(product.price) +
        " <del>" + catalog.money(product.compareAt) + "</del>" +
        ' <span class="save">Save ' + catalog.discountFor(product) + "%</span>"
      : catalog.money(product.price);

    return (
      '<div class="quick-view__media">' +
        '<div class="quick-view__stage">' +
          (badge ? '<span class="product-badge ' + badge.className + '">' + badge.label + "</span>" : "") +
          '<img data-qv-image src="' + product.image + '" alt="' + product.name + " — " + product.desc + '">' +
        "</div>" +
        '<div class="quick-view__thumbs">' + thumbs + "</div>" +
      "</div>" +
      '<div class="quick-view__info">' +
        '<p class="eyebrow">' + product.categoryLabel + " · " + product.size + "</p>" +
        "<h2>" + product.name + "</h2>" +
        '<div class="pdp__reviews">' +
          '<span class="stars" aria-hidden="true">★★★★★</span>' +
          "<span>" + product.rating.toFixed(1) + " · " + product.reviews + " reviews</span>" +
        "</div>" +
        '<p class="pdp__price">' + price + "</p>" +
        '<p class="quick-view__desc">' + product.longDesc + "</p>" +
        '<div class="pdp__chips">' +
          product.ingredients.slice(0, 4).map(function (item) {
            return '<span class="chip">' + item + "</span>";
          }).join("") +
        "</div>" +
        '<p class="pdp__stock quick-view__stock ' + stock.className + '">' + stock.label + " · dispatched within 1–2 business days</p>" +
        '<div class="quick-view__actions">' +
          '<button class="btn btn--dark" type="button" data-add="' + product.id + '"' +
            (product.stock < 1 ? " disabled" : "") + ">Add to bag — " + catalog.money(product.price) + "</button>" +
          '<button class="card-action quick-view__wish" type="button" data-wish="' + product.id + '" aria-pressed="false" aria-label="Save ' + product.name + ' to wishlist">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2C5 7.7 7 6 9.2 6c1.2 0 2.2.5 2.8 1.4C12.6 6.5 13.6 6 14.8 6 17 6 19 7.7 19 10.8 19 15.6 12 20 12 20Z"/></svg>' +
          "</button>" +
        "</div>" +
        '<a class="link-arrow quick-view__link" href="' + product.url + '">View full details' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 12h15M13 5.5 19.5 12 13 18.5"/></svg>' +
        "</a>" +
      "</div>"
    );
  }

  function openQuickView(product, trigger) {
    if (!quickView || !product) return;
    const body = quickView.querySelector("[data-quick-view-body]");
    if (body) body.innerHTML = quickViewHTML(product);
    if (window.GlowWishlist) window.GlowWishlist.sync();
    openPanel(quickView, trigger);
  }

  quickView.addEventListener("click", function (event) {
    const thumb = event.target.closest("[data-qv-thumb]");
    if (!thumb) return;

    const image = quickView.querySelector("[data-qv-image]");
    if (image) {
      image.src = thumb.dataset.qvThumb;
      image.alt = thumb.dataset.qvAlt || "";
    }
    quickView.querySelectorAll("[data-qv-thumb]").forEach(function (button) {
      button.removeAttribute("aria-current");
    });
    thumb.setAttribute("aria-current", "true");
  });

  document.addEventListener("click", function (event) {
    const trigger = event.target.closest("[data-quick-view]");
    if (!trigger) return;
    event.preventDefault();
    const product = catalog.byId(trigger.dataset.quickView);
    if (product) openQuickView(product, trigger);
  });

  document.querySelectorAll("[data-open-bag]").forEach(function (button) {
    button.addEventListener("click", function () {
      openBag(button);
    });
  });

  document.querySelectorAll("[data-open-menu]").forEach(function (button) {
    button.addEventListener("click", function () {
      openPanel(document.querySelector("[data-mobile-menu]"), button);
    });
  });

  document.addEventListener("click", function (event) {
    if (event.target.closest("[data-close-panels]")) closePanels();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closePanels();
  });

  /* ---------------- Add to bag ---------------- */

  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-add]");
    if (!button) return;

    event.preventDefault();
    const product = catalog.byId(button.dataset.add);
    if (!product || !window.GlowCart) return;

    if (product.stock < 1) {
      toast(product.name + " is currently sold out");
      return;
    }

    const added = window.GlowCart.add(product.id, 1);
    if (added < 1) {
      toast("Your bag already holds all " + product.stock + " available");
      return;
    }

    toast(product.name + " was added to your bag");
    openBag(button);
  });

  /* ---------------- Newsletter ---------------- */

  document.querySelectorAll("form[data-newsletter]").forEach(function (form) {
    const input = form.querySelector('input[type="email"]');
    const message =
      form.querySelector("[data-form-msg]") ||
      (form.parentElement && form.parentElement.querySelector("[data-form-msg]"));
    if (!input || !message) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = input.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!valid) {
        message.dataset.state = "error";
        message.textContent = "Please enter a valid email address.";
        input.focus();
        return;
      }

      message.dataset.state = "success";
      message.textContent = "Thank you — you are on the list for the Glow Club.";
      form.reset();
    });

    input.addEventListener("input", function () {
      if (message.dataset.state === "error") {
        message.textContent = "";
        delete message.dataset.state;
      }
    });
  });

  /* ---------------- Back to top + header state ---------------- */

  const toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
  document.body.appendChild(toTop);

  const header = document.querySelector(".site-header");

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  toTop.addEventListener("click", scrollToTop);

  document.querySelectorAll("[data-to-top]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      scrollToTop();
    });
  });

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-stuck", y > 8);
    toTop.classList.toggle("is-visible", y > 700);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- Reveal on scroll ---------------- */

  const revealNodes = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && revealNodes.length) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    revealNodes.forEach(function (node) {
      observer.observe(node);
    });
  } else {
    revealNodes.forEach(function (node) {
      node.classList.add("is-visible");
    });
  }

  /* ---------------- Public helpers ---------------- */

  window.GlowUI = {
    toast: toast,
    openBag: openBag,
    openQuickView: openQuickView,
    openPanel: openPanel,
    registerPanel: registerPanel,
    closeAll: closePanels
  };
})();
