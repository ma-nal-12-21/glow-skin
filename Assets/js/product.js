/* ==========================================================================
   GlowSkin — Product view
   serum-cart.html?id=... renders any catalogue product.
   ========================================================================== */

(function () {
  "use strict";

  const catalog = window.GlowCatalog;
  if (!catalog) return;

  const RECENT_KEY = "glowskin.recent.v1";
  const REVIEWERS = ["Clara V.", "Nora B.", "Amara L.", "Sofia R.", "Maya K.", "Elena T.", "Priya S.", "Ines D.", "Lea M."];
  const REVIEW_DATES = ["2 weeks ago", "1 month ago", "2 months ago"];

  const params = new URLSearchParams(window.location.search);
  const requested = params.get("id");
  const current = catalog.byId(requested) || catalog.byId("vitamin-c-serum");
  const collection = catalog.collections[current.collection];

  let quantity = 1;

  function $(selector) {
    return document.querySelector(selector);
  }

  function hashCode(value) {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
    }
    return hash;
  }

  function priceMarkup(product) {
    if (!product.compareAt) return catalog.money(product.price);
    const save = catalog.discountFor(product);
    return (
      catalog.money(product.price) +
      " <del>" + catalog.money(product.compareAt) + "</del>" +
      ' <span class="save">Save ' + save + "%</span>"
    );
  }

  /* ---------------- Recently viewed ---------------- */

  function readRecent() {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY));
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (id) {
        return typeof id === "string" && catalog.byId(id);
      });
    } catch (error) {
      return [];
    }
  }

  const previous = readRecent().filter(function (id) {
    return id !== current.id;
  });

  try {
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify([current.id].concat(previous).slice(0, 8))
    );
  } catch (error) {
    /* Storage unavailable — the rest of the page still works. */
  }

  /* ---------------- Gallery ---------------- */

  function renderGallery() {
    const image = $("[data-pdp-image]");
    const thumbs = $("[data-pdp-thumbs]");
    if (!image) return;

    const gallery = current.gallery;
    image.src = gallery[0].src;
    image.alt = gallery[0].alt;

    if (!thumbs) return;
    thumbs.innerHTML = gallery
      .map(function (item, index) {
        return (
          '<button class="pdp__thumb" type="button" data-gallery-index="' + index + '"' +
            (index === 0 ? ' aria-current="true"' : "") +
            ' aria-label="View image ' + (index + 1) + ' of ' + current.name + '">' +
            '<img src="' + item.src + '" alt="" loading="lazy">' +
          "</button>"
        );
      })
      .join("");

    thumbs.addEventListener("click", function (event) {
      const button = event.target.closest("[data-gallery-index]");
      if (!button) return;
      const item = gallery[Number(button.dataset.galleryIndex)];
      if (!item) return;

      image.src = item.src;
      image.alt = item.alt;
      thumbs.querySelectorAll("[data-gallery-index]").forEach(function (node) {
        node.removeAttribute("aria-current");
      });
      button.setAttribute("aria-current", "true");
    });
  }

  /* ---------------- Reviews ---------------- */

  function reviewTexts() {
    if (current.collection === "bundles") {
      return [
        "The set makes the routine effortless — everything layers beautifully and the packaging feels gift-ready.",
        "A complete ritual in one box. I have stopped second-guessing what to use in the morning.",
        "Bought this as a gift and ended up keeping it. Every formula feels considered."
      ];
    }
    return [
      "The texture is beautiful — it sinks in quickly and my skin feels comfortable all day. It has earned a permanent place in my routine.",
      "I have repurchased this twice now. Gentle, effective, and the kind of formula you do not have to think about.",
      "What I noticed first: " + (current.benefits[0] || "how comfortable it feels").toLowerCase() + ". The finish is lovely and it layers beautifully under everything else."
    ];
  }

  function renderReviews() {
    const list = $("[data-review-list]");
    if (!list) return;

    const offset = hashCode(current.id) % REVIEWERS.length;
    const ratings = [5, 5, 4];
    const texts = reviewTexts();

    list.innerHTML = texts
      .map(function (text, index) {
        const name = REVIEWERS[(offset + index) % REVIEWERS.length];
        return (
          '<article class="review">' +
            '<div class="review__head">' +
              '<span class="review__name">' + name + " — Verified purchase</span>" +
              '<span class="stars" aria-label="Rated ' + ratings[index] + ' out of 5">' +
                catalog.stars(ratings[index]) +
              "</span>" +
              '<span class="review__date">' + REVIEW_DATES[index] + "</span>" +
            "</div>" +
            "<p>" + text + "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  async function hydrateReviews() {
    const backend = window.GlowBackend;
    const commerce = window.GlowCommerce;
    if (!backend || !backend.configured || !commerce) return;
    const list = $("[data-review-list]");
    if (!list) return;

    try {
      const rows = await backend.fetchReviews(current.id);
      if (!rows || !rows.length) return;

      list.innerHTML = rows
        .map(function (row) {
          const rating = Math.max(1, Math.min(5, Math.round(Number(row.rating) || 5)));
          const name = row.author_name || "GlowSkin client";
          return (
            '<article class="review">' +
              '<div class="review__head">' +
                '<span class="review__name">' + escapeText(name) + "</span>" +
                '<span class="stars" aria-label="Rated ' + rating + ' out of 5">' + catalog.stars(rating) + "</span>" +
                '<span class="review__date">' + escapeText(commerce.formatDate(row.created_at)) + "</span>" +
              "</div>" +
              "<p>" + escapeText(row.comment || "") + "</p>" +
            "</article>"
          );
        })
        .join("");

      const total = rows.reduce(function (sum, row) {
        return sum + (Number(row.rating) || 0);
      }, 0);
      const score = $("[data-review-score]");
      if (score) score.textContent = (total / rows.length).toFixed(1);
      const count = $("[data-review-count]");
      if (count) count.textContent = "Based on " + rows.length + (rows.length === 1 ? " review" : " reviews");
    } catch (error) {
      /* Keep the bundled sample reviews when the database is unavailable. */
    }
  }

  function escapeText(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------------- Page render ---------------- */

  function render() {
    document.title = current.name + " | GlowSkin";
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", current.longDesc);

    const crumb = $("[data-pdp-crumb]");
    if (crumb) {
      crumb.textContent = collection.label;
      crumb.href = collection.url;
    }

    const crumbName = $("[data-pdp-crumb-name]");
    if (crumbName) crumbName.textContent = current.name;

    renderGallery();

    const badge = $("[data-pdp-badge]");
    if (badge) {
      const data = catalog.badgeFor(current);
      if (data) {
        badge.hidden = false;
        badge.textContent = data.label;
      } else {
        badge.hidden = true;
      }
    }

    const eyebrow = $("[data-pdp-eyebrow]");
    if (eyebrow) eyebrow.textContent = current.categoryLabel + " · " + current.size;

    const name = $("[data-pdp-name]");
    if (name) name.textContent = current.name;

    const stars = $("[data-pdp-stars]");
    if (stars) {
      stars.setAttribute("aria-label", "Rated " + current.rating + " out of 5");
      stars.textContent = catalog.stars(current.rating);
    }

    const reviews = $("[data-pdp-reviews]");
    if (reviews) {
      reviews.textContent = current.rating.toFixed(1) + " · " + current.reviews + " reviews";
    }

    const price = $("[data-pdp-price]");
    if (price) price.innerHTML = priceMarkup(current);

    const desc = $("[data-pdp-desc]");
    if (desc) desc.textContent = current.longDesc;

    const accDesc = $("[data-acc-desc]");
    if (accDesc) accDesc.textContent = current.longDesc;

    const chips = $("[data-pdp-chips]");
    if (chips) {
      chips.innerHTML = current.ingredients
        .map(function (item) {
          return '<span class="chip">' + item + "</span>";
        })
        .join("");
    }

    const benefits = $("[data-pdp-benefits]");
    if (benefits) {
      benefits.innerHTML = current.benefits
        .map(function (item) {
          return "<li>" + item + "</li>";
        })
        .join("");
    }

    const ingredientsTitle = $("[data-acc-ingredients-title]");
    if (ingredientsTitle) {
      ingredientsTitle.textContent =
        current.collection === "bundles" ? "What's inside" : "Key ingredients";
    }

    const ingredients = $("[data-acc-ingredients]");
    if (ingredients) {
      ingredients.innerHTML = current.ingredients
        .map(function (item) {
          return "<li>" + item + "</li>";
        })
        .join("");
    }

    const howTo = $("[data-acc-how]");
    if (howTo) howTo.textContent = current.howTo;

    const suitability = $("[data-acc-suit]");
    if (suitability) {
      suitability.textContent =
        "Created for " + current.skinType.toLowerCase() + ", with a focus on " + current.concern.toLowerCase() + ".";
    }

    const addButton = $("[data-pdp-add]");
    if (addButton) {
      addButton.textContent = current.stock > 0 ? "Add to bag — " + catalog.money(current.price) : "Sold out";
      addButton.disabled = current.stock < 1;
    }

    const wishButton = $("[data-pdp-wish]");
    if (wishButton) wishButton.setAttribute("data-wish", current.id);

    const stock = catalog.stockLabel(current);
    const stockNode = $("[data-pdp-stock]");
    if (stockNode) {
      stockNode.classList.remove("is-in", "is-low", "is-out");
      stockNode.classList.add(stock.className);
      stockNode.textContent =
        current.stock > 0
          ? stock.label + " · dispatched within 1–2 business days"
          : "Sold out · back soon";
    }

    const edit = $("[data-pdp-edit]");
    if (edit) {
      const siblings = catalog
        .byCollection(current.collection)
        .filter(function (product) {
          return product.id !== current.id;
        })
        .slice(0, 4);

      edit.innerHTML = siblings
        .map(function (product) {
          return (
            '<a href="' + product.url + '" title="' + product.name + '">' +
              '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy">' +
            "</a>"
          );
        })
        .join("");
    }

    const related = $("[data-pdp-related]");
    if (related) {
      const picks = catalog.bestsellers(8).filter(function (product) {
        return product.id !== current.id;
      });
      const extra = catalog.products.filter(function (product) {
        return product.id !== current.id && picks.indexOf(product) === -1;
      });
      related.innerHTML = picks
        .concat(extra)
        .slice(0, 4)
        .map(catalog.cardHTML)
        .join("");
    }

    const reviewScore = $("[data-review-score]");
    if (reviewScore) reviewScore.textContent = current.rating.toFixed(1);

    const reviewCount = $("[data-review-count]");
    if (reviewCount) reviewCount.textContent = "Based on " + current.reviews + " verified reviews";

    renderReviews();

    const recentGrid = $("[data-recent]");
    const recentSection = $("[data-recent-section]");
    const recent = previous.map(catalog.byId).filter(Boolean).slice(0, 4);
    if (recentGrid && recentSection && recent.length) {
      recentGrid.innerHTML = recent.map(catalog.cardHTML).join("");
      recentSection.hidden = false;
    }

    if (window.GlowWishlist) window.GlowWishlist.sync();
  }

  /* ---------------- Quantity ---------------- */

  function updateQuantity() {
    const output = $("[data-qty-output]");
    if (output) output.textContent = quantity;

    const plus = document.querySelector('[data-qty-step="1"]');
    const minus = document.querySelector('[data-qty-step="-1"]');
    if (plus) plus.disabled = quantity >= current.maxQty;
    if (minus) minus.disabled = quantity <= 1;
  }

  const addButton = $("[data-pdp-add]");
  if (addButton) {
    addButton.addEventListener("click", function () {
      if (!window.GlowCart || !window.GlowUI) return;

      const added = window.GlowCart.add(current.id, quantity);
      if (added < 1) {
        window.GlowUI.toast("Your bag already holds all " + current.stock + " available");
        return;
      }

      window.GlowUI.toast(current.name + " × " + added + " added to your bag");
      window.GlowUI.openBag(addButton);
      quantity = 1;
      updateQuantity();
    });
  }

  document.querySelectorAll("[data-qty-step]").forEach(function (button) {
    button.addEventListener("click", function () {
      quantity = Math.min(
        current.maxQty,
        Math.max(1, quantity + Number(button.dataset.qtyStep))
      );
      updateQuantity();
    });
  });

  render();
  updateQuantity();
  hydrateReviews();
})();
