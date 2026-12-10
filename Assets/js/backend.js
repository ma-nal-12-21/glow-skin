/* ==========================================================================
   GlowSkin — Backend bridge (Supabase)
   Uses only the public anon key. All privileged work runs in Postgres
   functions guarded by Row Level Security, never in this file.
   ========================================================================== */

(function () {
  "use strict";

  const config = window.GLOW_CONFIG || {};
  const url = String(config.supabaseUrl || "").trim().replace(/\/+$/, "");
  const anonKey = String(config.supabaseAnonKey || "").trim();
  const bucket = String(config.productBucket || "product-images");

  const configured =
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) &&
    anonKey.length > 40 &&
    !/YOUR_|REPLACE_|EXAMPLE/i.test(url + anonKey);

  const sdk = window.supabase;
  let client = null;

  if (configured && sdk && typeof sdk.createClient === "function") {
    client = sdk.createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "glowskin.auth.v1"
      }
    });
  }

  let session = null;
  let profile = null;
  let admin = false;
  const listeners = [];

  function announce(event) {
    listeners.slice().forEach(function (callback) {
      try {
        callback(event, session, profile, admin);
      } catch (error) {
        window.setTimeout(function () {
          throw error;
        }, 0);
      }
    });
  }

  function userId() {
    return session && session.user ? session.user.id : null;
  }

  function userEmail() {
    return session && session.user ? session.user.email || "" : "";
  }

  async function loadProfile() {
    if (!client || !userId()) {
      profile = null;
      admin = false;
      return null;
    }
    const result = await client
      .from("profiles")
      .select("id, full_name, email, phone, is_admin, created_at")
      .eq("id", userId())
      .maybeSingle();
    if (result.error) {
      profile = null;
      admin = false;
      return null;
    }
    profile = result.data || null;
    admin = !!(profile && profile.is_admin);
    return profile;
  }

  const ready = (async function () {
    if (!client) return null;
    try {
      const result = await client.auth.getSession();
      session = (result.data && result.data.session) || null;
      if (session) await loadProfile();
    } catch (error) {
      session = null;
    }
    updateHeader();
    return session;
  })();

  /* ---------------- Header account link ---------------- */

  const PERSON_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5 20c.8-3.7 3.5-5.6 7-5.6s6.2 1.9 7 5.6"/></svg>';

  function injectHeaderLink() {
    if (document.querySelector("[data-account-link]")) return;
    const actions = document.querySelector(".header-actions");
    if (!actions) return;
    const link = document.createElement("a");
    link.className = "icon-btn header-account";
    link.href = "account.html";
    link.setAttribute("data-account-link", "");
    link.innerHTML = PERSON_ICON + '<span class="header-account__dot" aria-hidden="true"></span>';
    const bag = actions.querySelector("[data-open-bag]");
    actions.insertBefore(link, bag || null);
  }

  function updateHeader() {
    document.querySelectorAll("[data-account-link]").forEach(function (link) {
      link.classList.toggle("is-signed", !!session);
      link.setAttribute(
        "aria-label",
        session ? "Account — signed in as " + userEmail() : "Sign in or create an account"
      );
      link.title = session ? "Account — " + userEmail() : "Sign in";
    });
  }

  injectHeaderLink();
  updateHeader();

  if (client) {
    client.auth.onAuthStateChange(function (event, nextSession) {
      session = nextSession || null;
      updateHeader();
      window.setTimeout(async function () {
        if (session) await loadProfile();
        else {
          profile = null;
          admin = false;
        }
        updateHeader();
        announce(event);
      }, 0);
    });
  }

  /* ---------------- Auth ---------------- */

  function redirectTo(path, extra) {
    const base = new URL(path, window.location.href);
    if (extra) {
      Object.keys(extra).forEach(function (key) {
        base.searchParams.set(key, extra[key]);
      });
    }
    return base.href;
  }

  async function signIn(email, password) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.auth.signInWithPassword({ email: email, password: password });
    if (result.error) throw result.error;
    session = result.data.session;
    await loadProfile();
    updateHeader();
    announce("SIGNED_IN");
    return session;
  }

  async function signUp(email, password, fullName) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { full_name: fullName || "" },
        emailRedirectTo: redirectTo("account.html")
      }
    });
    if (result.error) throw result.error;
    if (result.data.session) {
      session = result.data.session;
      await loadProfile();
      updateHeader();
      announce("SIGNED_IN");
    }
    return result.data;
  }

  async function signOut() {
    if (!client) return;
    const result = await client.auth.signOut();
    if (result.error) throw result.error;
    session = null;
    profile = null;
    admin = false;
    updateHeader();
    announce("SIGNED_OUT");
  }

  async function requestPasswordReset(email) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.auth.resetPasswordForEmail(email, {
      redirectTo: redirectTo("account.html", { mode: "recovery" })
    });
    if (result.error) throw result.error;
    return true;
  }

  async function updatePassword(password) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.auth.updateUser({ password: password });
    if (result.error) throw result.error;
    session = (await client.auth.getSession()).data.session || session;
    return true;
  }

  async function updateProfile(fullName, phone) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.rpc("update_my_profile", {
      p_full_name: fullName,
      p_phone: phone
    });
    if (result.error) throw result.error;
    await loadProfile();
    announce("PROFILE_UPDATED");
    return profile;
  }

  /* ---------------- Storefront data ---------------- */

  async function fetchProducts() {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client
      .from("products")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: true });
    if (result.error) throw result.error;
    return result.data || [];
  }

  async function fetchAllProducts() {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.from("products").select("*").order("created_at", { ascending: true });
    if (result.error) throw result.error;
    return result.data || [];
  }

  async function fetchCommerceConfig() {
    if (!client) throw new Error("Backend is not configured.");
    const [shipping, coupons] = await Promise.all([
      client.from("shipping_methods").select("*").eq("active", true),
      client.from("coupons").select("*").eq("active", true)
    ]);
    if (shipping.error) throw shipping.error;
    if (coupons.error) throw coupons.error;
    return { shipping: shipping.data || [], coupons: coupons.data || [] };
  }

  async function fetchReviews(productId) {
    if (!client) return [];
    const result = await client
      .from("reviews")
      .select("id, rating, comment, author_name, created_at")
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .limit(12);
    if (result.error) return [];
    return result.data || [];
  }

  async function submitReview(productId, rating, comment) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.rpc("submit_review", {
      p_product_id: productId,
      p_rating: rating,
      p_comment: comment
    });
    if (result.error) throw result.error;
    return true;
  }

  /* ---------------- Cart & wishlist sync ---------------- */

  async function fetchCart() {
    if (!client || !userId()) return [];
    const result = await client
      .from("cart_items")
      .select("product_id, quantity")
      .eq("user_id", userId());
    if (result.error) throw result.error;
    return (result.data || []).map(function (row) {
      return { id: row.product_id, qty: Number(row.quantity) };
    });
  }

  async function replaceCart(lines) {
    if (!client || !userId()) return;
    const result = await client.rpc("replace_my_cart", {
      p_items: lines.map(function (line) {
        return { product_id: line.id, quantity: line.qty };
      })
    });
    if (result.error) throw result.error;
  }

  async function fetchWishlist() {
    if (!client || !userId()) return [];
    const result = await client
      .from("wishlist")
      .select("product_id")
      .eq("user_id", userId());
    if (result.error) throw result.error;
    return (result.data || []).map(function (row) {
      return row.product_id;
    });
  }

  async function replaceWishlist(ids) {
    if (!client || !userId()) return;
    const result = await client.rpc("replace_my_wishlist", { p_ids: ids });
    if (result.error) throw result.error;
  }

  /* ---------------- Orders ---------------- */

  async function placeOrder(payload) {
    if (!client) throw new Error("Backend is not configured.");
    if (!userId()) throw new Error("AUTH_REQUIRED");
    const result = await client.rpc("place_order", {
      p_request_id: payload.requestId,
      p_items: payload.items.map(function (item) {
        return { product_id: item.product_id, quantity: item.quantity };
      }),
      p_payment_method: payload.paymentMethod,
      p_delivery_method: payload.deliveryMethod,
      p_coupon: payload.coupon || null,
      p_address: payload.address,
      p_customer: payload.customer
    });
    if (result.error) throw new Error(result.error.message || "ORDER_FAILED");
    return result.data;
  }

  async function fetchOrders() {
    if (!client) return [];
    if (!userId()) throw new Error("AUTH_REQUIRED");
    const result = await client
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", userId())
      .order("created_at", { ascending: false })
      .limit(50);
    if (result.error) throw result.error;
    return result.data || [];
  }

  async function fetchOrder(id) {
    if (!client || !userId()) return null;
    const result = await client
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", id)
      .maybeSingle();
    if (result.error) throw result.error;
    return result.data || null;
  }

  async function fetchAllOrders() {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (result.error) throw result.error;
    return result.data || [];
  }

  async function fetchProfiles() {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client
      .from("profiles")
      .select("id, full_name, email, phone, is_admin, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (result.error) throw result.error;
    return result.data || [];
  }

  async function updateOrderStatus(orderId, status) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client
      .from("orders")
      .update({ order_status: status })
      .eq("id", orderId);
    if (result.error) throw result.error;
    return true;
  }

  /* ---------------- Admin products & storage ---------------- */

  async function saveProduct(product) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.from("products").upsert(product, { onConflict: "id" });
    if (result.error) throw result.error;
    return true;
  }

  async function setProductActive(productId, active) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.from("products").update({ active: active }).eq("id", productId);
    if (result.error) throw result.error;
    return true;
  }

  async function deleteProduct(productId) {
    if (!client) throw new Error("Backend is not configured.");
    const result = await client.from("products").delete().eq("id", productId);
    if (result.error) throw result.error;
    return true;
  }

  function slugify(value) {
    return String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  }

  async function uploadProductImage(file) {
    if (!client) throw new Error("Backend is not configured.");
    if (!file || !/^image\//.test(file.type)) throw new Error("Choose an image file.");
    if (file.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.");
    const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = "products/" + Date.now() + "-" + slugify(file.name.replace(/\.[^.]+$/, "")) + "." + extension;
    const upload = await client.storage.from(bucket).upload(path, file, {
      cacheControl: "31536000",
      upsert: false
    });
    if (upload.error) throw upload.error;
    const pub = client.storage.from(bucket).getPublicUrl(path);
    return pub.data.publicUrl;
  }

  /* ---------------- Helpers ---------------- */

  function friendlyError(error) {
    const raw = String((error && (error.message || error.error_description)) || error || "");
    if (!raw) return "Something went wrong. Please try again.";
    if (/AUTH_REQUIRED|JWT|not authenticated/i.test(raw)) {
      return "Please sign in to your account to continue.";
    }
    if (/Invalid login credentials/i.test(raw)) return "Email or password is incorrect.";
    if (/Email not confirmed/i.test(raw)) {
      return "Please confirm your email address, then sign in again.";
    }
    if (/User already registered/i.test(raw)) {
      return "An account already exists for this email. Try signing in.";
    }
    if (/Password should be at least/i.test(raw)) {
      return "Use a password with at least 8 characters.";
    }
    if (/rate limit|too many/i.test(raw)) {
      return "Too many attempts. Please wait a moment and try again.";
    }
    if (/profiles.*not found|relation .* does not exist|schema cache/i.test(raw)) {
      return "The store database is not ready yet. Run the Supabase setup guide first.";
    }
    const stock = raw.match(/OUT_OF_STOCK:([^"]+)/);
    if (stock) return stock[1] + " no longer has enough stock. Reduce the quantity and try again.";
    if (/PRODUCT_UNAVAILABLE/i.test(raw)) {
      return "One of the items in your bag is no longer available.";
    }
    if (/INVALID_COUPON/i.test(raw)) return "That promo code is not valid for this order.";
    if (/INVALID_DELIVERY/i.test(raw)) return "Choose a valid delivery method.";
    if (/INVALID_PAYMENT/i.test(raw)) return "Choose a valid payment method.";
    if (/INVALID_ADDRESS|INVALID_CUSTOMER/i.test(raw)) {
      return "Please review your contact and shipping details.";
    }
    if (/EMPTY_CART/i.test(raw)) return "Your bag is empty.";
    if (/INVALID_ITEM/i.test(raw)) return "One of the bag quantities is invalid.";
    if (/Failed to fetch|NetworkError/i.test(raw)) {
      return "Cannot reach the store right now. Check your connection and try again.";
    }
    return raw.replace(/^.*?:\s*/, "").replace(/"/g, "");
  }

  window.GlowBackend = {
    configured: configured,
    demoMode: !configured,
    client: client,
    ready: ready,
    bucket: bucket,
    session: function () {
      return session;
    },
    profile: function () {
      return profile;
    },
    isAdmin: function () {
      return admin;
    },
    userId: userId,
    userEmail: userEmail,
    loadProfile: loadProfile,
    onAuth: function (callback) {
      if (typeof callback === "function") listeners.push(callback);
    },
    signIn: signIn,
    signUp: signUp,
    signOut: signOut,
    requestPasswordReset: requestPasswordReset,
    updatePassword: updatePassword,
    updateProfile: updateProfile,
    fetchProducts: fetchProducts,
    fetchAllProducts: fetchAllProducts,
    fetchCommerceConfig: fetchCommerceConfig,
    fetchReviews: fetchReviews,
    submitReview: submitReview,
    fetchCart: fetchCart,
    replaceCart: replaceCart,
    fetchWishlist: fetchWishlist,
    replaceWishlist: replaceWishlist,
    placeOrder: placeOrder,
    fetchOrders: fetchOrders,
    fetchOrder: fetchOrder,
    fetchAllOrders: fetchAllOrders,
    fetchProfiles: fetchProfiles,
    updateOrderStatus: updateOrderStatus,
    saveProduct: saveProduct,
    setProductActive: setProductActive,
    deleteProduct: deleteProduct,
    uploadProductImage: uploadProductImage,
    slugify: slugify,
    friendlyError: friendlyError
  };
})();
