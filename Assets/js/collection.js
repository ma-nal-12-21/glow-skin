/* ==========================================================================
   GlowSkin — Collection grids, filters, sorting & homepage rails
   One catalogue, one card design, one filter system across every listing.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  if (!catalog) return;

  const SKIN_GROUPS = ["All skin types", "Dry", "Oily & blemish-prone", "Sensitive", "Mature", "Hair"];

  function skinGroups(product) {
    const value = product.skinType.toLowerCase();
    const groups = [];
    if (value.indexOf("all skin types") !== -1) groups.push("All skin types");
    if (value.indexOf("dry") !== -1) groups.push("Dry");
    if (value.indexOf("oily") !== -1 || value.indexOf("blemish") !== -1) {
      groups.push("Oily & blemish-prone");
    }
    if (value.indexOf("sensitive") !== -1 || value.indexOf("reactive") !== -1) {
      groups.push("Sensitive");
    }
    if (value.indexOf("mature") !== -1) groups.push("Mature");
    if (value.indexOf("normal to") !== -1 || value.indexOf("& mature") !== -1) {
      if (groups.indexOf("Normal") === -1 && value.indexOf("normal") !== -1) groups.push("Normal");
    }
    if (value.indexOf("hair") !== -1) groups.push("Hair");
    return groups;
  }

  function unique(values) {
    const list = [];
    values.forEach(function (value) {
      if (list.indexOf(value) === -1) list.push(value);
    });
    return list.sort();
  }

  const ALL_CONCERNS = unique(
    catalog.products.map(function (product) {
      return product.concern;
    })
  );

  const ALL_BENEFITS = catalog.benefitTags();

  function syncWishlist() {
    if (window.GlowWishlist) window.GlowWishlist.sync();
  }

  /* ---------------- Homepage rails ---------------- */

  document.querySelectorAll("[data-list]").forEach(function (grid) {
    const limit = Number(grid.dataset.limit) || 4;
    const products =
      grid.dataset.list === "new" ? catalog.newArrivals(limit) : catalog.bestsellers(limit);
    grid.innerHTML = products.map(catalog.cardHTML).join("");
  });

  const grid = document.querySelector("[data-collection]");
  if (!grid) {
    syncWishlist();
    return;
  }

  const collection = grid.dataset.collection;
  const toolbar = document.querySelector(".toolbar");
  const sortSelect = document.querySelector('[data-sort="' + grid.id + '"]') || document.querySelector("[data-sort]");

  const DEFAULTS = {
    category: collection,
    min: null,
    max: null,
    skin: [],
    concern: [],
    benefit: [],
    sort: "featured"
  };

  const state = {
    category: DEFAULTS.category,
    min: null,
    max: null,
    skin: [],
    concern: [],
    benefit: [],
    sort: "featured"
  };

  /* ---------------- URL state ---------------- */

  function parseState() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat");
    if (cat && (cat === "all" || catalog.collections[cat])) state.category = cat;

    const min = Number(params.get("min"));
    const max = Number(params.get("max"));
    if (params.get("min") !== null && Number.isFinite(min) && min >= 0) state.min = min;
    if (params.get("max") !== null && Number.isFinite(max) && max > 0) state.max = max;

    ["skin", "concern", "benefit"].forEach(function (key) {
      const value = params.get(key);
      if (value) {
        state[key] = value.split(",").filter(Boolean);
      }
    });

    const sort = params.get("sort");
    if (["featured", "newest", "price-asc", "price-desc", "rating"].indexOf(sort) !== -1) {
      state.sort = sort;
    }
  }

  function syncURL() {
    const params = new URLSearchParams();
    if (state.category !== DEFAULTS.category) params.set("cat", state.category);
    if (state.min !== null) params.set("min", state.min);
    if (state.max !== null) params.set("max", state.max);
    ["skin", "concern", "benefit"].forEach(function (key) {
      if (state[key].length) params.set(key, state[key].join(","));
    });
    if (state.sort !== DEFAULTS.sort) params.set("sort", state.sort);

    const query = params.toString();
    const next = window.location.pathname + (query ? "?" + query : "") + window.location.hash;
    window.history.replaceState(null, "", next);
  }

  /* ---------------- Filtering & sorting ---------------- */

  function activeFilters() {
    const total =
      (state.category !== DEFAULTS.category ? 1 : 0) +
      (state.min !== null || state.max !== null ? 1 : 0) +
      state.skin.length +
      state.concern.length +
      state.benefit.length;
    return total;
  }

  function matches(product) {
    if (state.category !== "all" && product.collection !== state.category) return false;
    if (state.min !== null && product.price < state.min) return false;
    if (state.max !== null && product.price > state.max) return false;

    if (state.skin.length) {
      const groups = skinGroups(product);
      const hit = state.skin.some(function (value) {
        return groups.indexOf(value) !== -1;
      });
      if (!hit) return false;
    }

    if (state.concern.length && state.concern.indexOf(product.concern) === -1) return false;

    if (state.benefit.length) {
      const hit = state.benefit.some(function (value) {
        return product.benefitTags.indexOf(value) !== -1;
      });
      if (!hit) return false;
    }

    return true;
  }

  function sortProducts(list) {
    const sorted = list.slice();
    switch (state.sort) {
      case "price-asc":
        sorted.sort(function (a, b) {
          return a.price - b.price || a.name.localeCompare(b.name);
        });
        break;
      case "price-desc":
        sorted.sort(function (a, b) {
          return b.price - a.price || a.name.localeCompare(b.name);
        });
        break;
      case "rating":
        sorted.sort(function (a, b) {
          return b.reviews - a.reviews || b.rating - a.rating;
        });
        break;
      case "newest":
        sorted.sort(function (a, b) {
          return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.reviews - a.reviews;
        });
        break;
      default:
        sorted.sort(function (a, b) {
          return (
            (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0) ||
            (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) ||
            b.reviews - a.reviews
          );
        });
    }
    return sorted;
  }

  function results() {
    return sortProducts(catalog.products.filter(matches));
  }

  function countNode() {
    return document.querySelector('[data-count-for="' + grid.id + '"]');
  }

  function emptyHTML() {
    return (
      '<div class="filter-empty">' +
        '<p class="eyebrow eyebrow--plain">Nothing quite matches</p>' +
        "<h3>Try widening your filters.</h3>" +
        "<p>Every formula is still here — clear the filters to see the full edit.</p>" +
        '<button class="btn btn--ghost btn--small" type="button" data-filter-clear>Clear all filters</button>' +
      "</div>"
    );
  }

  /* ---------------- Filter UI ---------------- */

  let drawer = null;
  let filterCount = null;
  let showCount = null;
  let showLabel = null;
  let activeBar = null;
  let toggleButton = null;

  function makeCheckGroup(container, name, options, selected) {
    container.innerHTML = options
      .map(function (option) {
        const checked = selected.indexOf(option) !== -1 ? " checked" : "";
        return (
          '<label class="filter-check">' +
            '<input type="checkbox" name="' + name + '" value="' + option + '"' + checked + ">" +
            "<span>" + option + "</span>" +
          "</label>"
        );
      })
      .join("");
  }

  function buildDrawer() {
    drawer = document.createElement("aside");
    drawer.className = "filter-drawer";
    drawer.setAttribute("data-filter-drawer", "");
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Filter products");

    const categoryOptions = [{ key: "all", label: "All products" }].concat(
      Object.keys(catalog.collections).map(function (key) {
        return { key: key, label: catalog.collections[key].label };
      })
    );

    drawer.innerHTML =
      '<div class="filter-drawer__head">' +
        "<h2>Refine</h2>" +
        '<button class="icon-btn" type="button" data-close-panels aria-label="Close filters">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="filter-drawer__body">' +
        '<section class="filter-group">' +
          "<h3>Collection</h3>" +
          '<div class="filter-pills" data-filter-category>' +
            categoryOptions
              .map(function (option) {
                return (
                  '<button type="button" class="filter-pill" data-category="' + option.key + '">' + option.label + "</button>"
                );
              })
              .join("") +
          "</div>" +
        "</section>" +
        '<section class="filter-group">' +
          "<h3>Price</h3>" +
          '<div class="filter-price">' +
            '<label><span>$</span><input type="number" inputmode="numeric" min="0" max="200" step="1" placeholder="0" data-price-min aria-label="Minimum price"></label>' +
            "<span>—</span>" +
            '<label><span>$</span><input type="number" inputmode="numeric" min="0" max="200" step="1" placeholder="200" data-price-max aria-label="Maximum price"></label>' +
          "</div>" +
          '<div class="filter-pills filter-pills--small">' +
            '<button type="button" class="filter-pill" data-price-preset data-min="0" data-max="20">Under $20</button>' +
            '<button type="button" class="filter-pill" data-price-preset data-min="20" data-max="35">$20 – $35</button>' +
            '<button type="button" class="filter-pill" data-price-preset data-min="35" data-max="200">$35+</button>' +
          "</div>" +
        "</section>" +
        '<section class="filter-group">' +
          "<h3>Skin type</h3>" +
          '<div class="filter-checks" data-filter-skin></div>' +
        "</section>" +
        '<section class="filter-group">' +
          "<h3>Skin concern</h3>" +
          '<div class="filter-checks" data-filter-concern></div>' +
        "</section>" +
        '<section class="filter-group">' +
          "<h3>Benefit</h3>" +
          '<div class="filter-checks" data-filter-benefit></div>' +
        "</section>" +
      "</div>" +
      '<div class="filter-drawer__foot">' +
        '<button type="button" class="filter-clear" data-filter-clear>Clear all</button>' +
        '<button type="button" class="btn btn--dark" data-filter-apply>Show <span data-filter-show>0</span> <span data-filter-show-label>formulas</span></button>' +
      "</div>";

    document.body.appendChild(drawer);
    if (window.GlowUI && window.GlowUI.registerPanel) {
      window.GlowUI.registerPanel(drawer);
    }

    const categoryBox = drawer.querySelector("[data-filter-category]");
    categoryBox.addEventListener("click", function (event) {
      const pill = event.target.closest("[data-category]");
      if (!pill) return;
      state.category = pill.dataset.category;
      render();
    });

    makeCheckGroup(
      drawer.querySelector("[data-filter-skin]"),
      "skin",
      SKIN_GROUPS,
      state.skin
    );
    makeCheckGroup(
      drawer.querySelector("[data-filter-concern]"),
      "concern",
      ALL_CONCERNS,
      state.concern
    );
    makeCheckGroup(
      drawer.querySelector("[data-filter-benefit]"),
      "benefit",
      ALL_BENEFITS,
      state.benefit
    );

    drawer.addEventListener("change", function (event) {
      const input = event.target;
      if (!input.name) return;
      state[input.name] = Array.prototype.slice
        .call(drawer.querySelectorAll('input[name="' + input.name + '"]:checked'))
        .map(function (node) {
          return node.value;
        });
      render();
    });

    drawer.querySelector("[data-price-min]").addEventListener("change", function (event) {
      state.min = readPrice(event.target, 0);
      clampPrice();
      render();
    });

    drawer.querySelector("[data-price-max]").addEventListener("change", function (event) {
      state.max = readPrice(event.target, 200);
      clampPrice();
      render();
    });

    drawer.querySelectorAll("[data-price-preset]").forEach(function (button) {
      button.addEventListener("click", function () {
        const min = Number(button.dataset.min);
        const max = Number(button.dataset.max);
        const same = state.min === min && state.max === max;
        state.min = same ? null : min;
        state.max = same ? null : max;
        render();
      });
    });

    drawer.querySelectorAll("[data-filter-clear]").forEach(function (button) {
      button.addEventListener("click", function () {
        resetFilters();
      });
    });

    drawer.querySelector("[data-filter-apply]").addEventListener("click", function () {
      if (window.GlowUI) window.GlowUI.closeAll();
    });

    filterCount = toggleButton ? toggleButton.querySelector("[data-filter-count]") : null;
    showCount = drawer.querySelector("[data-filter-show]");
    showLabel = drawer.querySelector("[data-filter-show-label]");
  }

  function readPrice(input, fallback) {
    if (input.value.trim() === "") return null;
    const value = Number(input.value);
    if (!Number.isFinite(value)) return null;
    return Math.max(0, Math.min(200, value)) || (value === 0 ? 0 : fallback);
  }

  function clampPrice() {
    if (state.min !== null && state.max !== null && state.min > state.max) {
      const swap = state.min;
      state.min = state.max;
      state.max = swap;
    }
  }

  function resetFilters() {
    state.category = DEFAULTS.category;
    state.min = null;
    state.max = null;
    state.skin = [];
    state.concern = [];
    state.benefit = [];
    render();
  }

  function buildToolbar() {
    if (!toolbar) return;

    toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "filter-toggle";
    toggleButton.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>' +
      "Filters" +
      '<span class="filter-toggle__count" data-filter-count data-empty="true">0</span>';

    const sortLabel = sortSelect ? sortSelect.closest(".toolbar__sort") || sortSelect : null;
    let tools;

    if (sortLabel && sortLabel.parentElement === toolbar) {
      tools = document.createElement("div");
      tools.className = "toolbar__tools";
      toolbar.insertBefore(tools, sortLabel);
      tools.appendChild(toggleButton);
      tools.appendChild(sortLabel);
    } else {
      toolbar.appendChild(toggleButton);
    }

    toggleButton.addEventListener("click", function () {
      if (!drawer) return;
      syncUI();
      if (window.GlowUI) window.GlowUI.openPanel(drawer, toggleButton);
    });

    activeBar = document.createElement("div");
    activeBar.className = "filter-active";
    activeBar.setAttribute("data-filter-active", "");
    activeBar.hidden = true;
    toolbar.insertAdjacentElement("afterend", activeBar);
  }

  function chipHTML(kind, value, label) {
    return (
      '<button type="button" class="filter-chip" data-remove-filter="' + kind + '" data-value="' + value + '">' +
        label +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      "</button>"
    );
  }

  function renderActiveBar() {
    if (!activeBar) return;

    const chips = [];
    if (state.category !== DEFAULTS.category) {
      const label =
        state.category === "all"
          ? "All products"
          : catalog.collections[state.category].label;
      chips.push(chipHTML("category", state.category, label));
    }

    if (state.min !== null || state.max !== null) {
      const label =
        (state.min !== null ? "$" + state.min : "$0") +
        " – " +
        (state.max !== null ? "$" + state.max : "any");
      chips.push(chipHTML("price", "price", label));
    }

    state.skin.forEach(function (value) {
      chips.push(chipHTML("skin", value, value));
    });
    state.concern.forEach(function (value) {
      chips.push(chipHTML("concern", value, value));
    });
    state.benefit.forEach(function (value) {
      chips.push(chipHTML("benefit", value, value));
    });

    if (!chips.length) {
      activeBar.innerHTML = "";
      activeBar.hidden = true;
      return;
    }

    activeBar.hidden = false;
    activeBar.innerHTML =
      '<span class="filter-active__label">' +
        (chips.length === 1 ? "1 filter" : chips.length + " filters") +
      "</span>" +
      chips.join("") +
      '<button type="button" class="filter-active__clear" data-filter-clear>Clear all</button>';

    activeBar.querySelectorAll("[data-remove-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        const kind = button.dataset.removeFilter;
        const value = button.dataset.value;
        if (kind === "category") {
          state.category = DEFAULTS.category;
        } else if (kind === "price") {
          state.min = null;
          state.max = null;
        } else {
          state[kind] = state[kind].filter(function (item) {
            return item !== value;
          });
        }
        render();
      });
    });
    activeBar.querySelector("[data-filter-clear]").addEventListener("click", resetFilters);
  }

  function syncUI() {
    if (!drawer) return;

    drawer.querySelectorAll("[data-category]").forEach(function (pill) {
      const active = pill.dataset.category === state.category;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const minInput = drawer.querySelector("[data-price-min]");
    const maxInput = drawer.querySelector("[data-price-max]");
    minInput.value = state.min === null ? "" : state.min;
    maxInput.value = state.max === null ? "" : state.max;

    drawer.querySelectorAll("[data-price-preset]").forEach(function (button) {
      const active =
        state.min === Number(button.dataset.min) && state.max === Number(button.dataset.max);
      button.classList.toggle("is-active", active);
    });

    ["skin", "concern", "benefit"].forEach(function (key) {
      drawer.querySelectorAll('input[name="' + key + '"]').forEach(function (input) {
        input.checked = state[key].indexOf(input.value) !== -1;
      });
    });

    if (sortSelect) sortSelect.value = state.sort;

    const total = activeFilters();
    if (filterCount) {
      filterCount.textContent = total;
      filterCount.dataset.empty = total === 0 ? "true" : "false";
    }

    if (showCount) showCount.textContent = results().length;
    if (showLabel) showLabel.textContent = results().length === 1 ? "formula" : "formulas";
  }

  function render() {
    const list = results();
    grid.innerHTML = list.length
      ? list.map(catalog.cardHTML).join("")
      : emptyHTML();
    grid.classList.toggle("is-empty", list.length === 0);

    const count = countNode();
    if (count) count.textContent = list.length;

    grid.querySelectorAll("[data-filter-clear]").forEach(function (button) {
      button.addEventListener("click", resetFilters);
    });

    renderActiveBar();
    syncUI();
    syncURL();
    syncWishlist();
  }

  /* ---------------- Boot ---------------- */

  parseState();
  buildToolbar();
  if (toolbar) buildDrawer();

  if (sortSelect) {
    const ratingOption = sortSelect.querySelector('option[value="rating"]');
    if (ratingOption) ratingOption.textContent = "Most popular";
    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      render();
    });
  }

  render();
})();
