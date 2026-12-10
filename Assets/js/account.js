/* ==========================================================================
   GlowSkin — Account
   Supabase email/password auth: sign in, register, reset, recovery, profile.
   Falls back to a clear notice when the backend is not configured.
   ========================================================================== */

(function () {
  "use strict";

  const backend = window.GlowBackend;
  if (!backend) return;

  const views = {
    auth: document.querySelector("[data-auth-view]"),
    reset: document.querySelector("[data-reset-view]"),
    recovery: document.querySelector("[data-recovery-view]"),
    account: document.querySelector("[data-account-view]")
  };

  const flash = document.querySelector("[data-auth-flash]");
  const demo = document.querySelector("[data-account-demo]");
  const title = document.querySelector("[data-account-title]");
  const lede = document.querySelector("[data-account-lede]");
  const adminLink = document.querySelector("[data-admin-link]");

  let recoveryMode = /(?:^|[?&])mode=recovery\b/.test(window.location.search);
  let busy = false;

  function show(name) {
    Object.keys(views).forEach(function (key) {
      if (views[key]) views[key].hidden = key !== name;
    });
  }

  function setFlash(message, state) {
    if (!flash) return;
    flash.hidden = !message;
    flash.dataset.state = state || "";
    flash.textContent = message || "";
  }

  function setTitle(heading, copy) {
    if (title && heading) title.textContent = heading;
    if (lede && copy) lede.textContent = copy;
  }

  function setBusy(button, label) {
    if (!button) return;
    if (!button.dataset.label) button.dataset.label = button.textContent;
    button.disabled = busy;
    button.textContent = busy ? label || "Please wait…" : button.dataset.label;
  }

  function cleanUrl() {
    if (!window.history || !window.history.replaceState) return;
    const url = window.location.pathname + window.location.hash;
    window.history.replaceState(null, "", url);
  }

  function fillProfile(profile) {
    const name = (profile && profile.full_name) || (backend.session() && backend.session().user.user_metadata
      ? backend.session().user.user_metadata.full_name
      : "") || "";
    const email = (profile && profile.email) || backend.userEmail();

    const nameNode = document.querySelector("[data-profile-name]");
    if (nameNode) nameNode.textContent = name ? "Hello, " + name.split(" ")[0] + "." : "Your account";
    const emailNode = document.querySelector("[data-profile-email]");
    if (emailNode) emailNode.textContent = email;

    const nameInput = document.querySelector("#profile-name");
    if (nameInput) nameInput.value = name;
    const phoneInput = document.querySelector("#profile-phone");
    if (phoneInput) phoneInput.value = (profile && profile.phone) || "";

    if (adminLink) adminLink.hidden = !backend.isAdmin();
  }

  function render() {
    if (!backend.configured) {
      if (demo) demo.hidden = false;
      show(null);
      setTitle("Account", "Sign in to sync your bag and wishlist. Account access requires a configured Supabase project.");
      return;
    }

    if (demo) demo.hidden = true;

    if (recoveryMode && backend.userId()) {
      show("recovery");
      setTitle("Choose a new password", "Your secure recovery link is active. Set a new password to continue.");
      const field = document.querySelector("#recovery-password");
      if (field) field.focus();
      return;
    }

    if (backend.userId()) {
      fillProfile(backend.profile());
      show("account");
      setTitle("Your account", "Manage your profile, review orders and keep your ritual in sync.");
      return;
    }

    show("auth");
    setTitle("Welcome back", "Sign in to sync your bag and wishlist across devices, and keep your ritual in one place.");
  }

  function guard() {
    if (!backend.configured) {
      setFlash("Accounts need a Supabase project. See SUPABASE_SETUP.md to connect one.", "info");
      return false;
    }
    return true;
  }

  document.querySelectorAll("[data-show-reset]").forEach(function (button) {
    button.addEventListener("click", function () {
      setFlash("");
      show("reset");
      const field = document.querySelector("#reset-email");
      const loginEmail = document.querySelector("#login-email");
      if (field && loginEmail && loginEmail.value) field.value = loginEmail.value;
      if (field) field.focus();
    });
  });

  document.querySelectorAll("[data-show-login]").forEach(function (button) {
    button.addEventListener("click", function () {
      setFlash("");
      show("auth");
      const field = document.querySelector("#login-email");
      if (field) field.focus();
    });
  });

  const loginForm = document.querySelector("[data-login-form]");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (busy || !guard()) return;

      const email = loginForm.elements.email.value.trim();
      const password = loginForm.elements.password.value;
      if (!email || !password) {
        setFlash("Enter your email and password.", "error");
        return;
      }

      busy = true;
      const submit = loginForm.querySelector("[data-login-submit]");
      setBusy(submit, "Signing in…");
      try {
        await backend.signIn(email, password);
        loginForm.reset();
        setFlash("Signed in. Your bag and wishlist are syncing.", "success");
        render();
      } catch (error) {
        setFlash(backend.friendlyError(error), "error");
      } finally {
        busy = false;
        setBusy(submit);
      }
    });
  }

  const registerForm = document.querySelector("[data-register-form]");
  if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (busy || !guard()) return;

      const fullName = registerForm.elements.fullName.value.trim();
      const email = registerForm.elements.email.value.trim();
      const password = registerForm.elements.password.value;

      if (!fullName || !email) {
        setFlash("Enter your name and email.", "error");
        return;
      }
      if (password.length < 8) {
        setFlash("Use a password with at least 8 characters.", "error");
        return;
      }

      busy = true;
      const submit = registerForm.querySelector("[data-register-submit]");
      setBusy(submit, "Creating…");
      try {
        const result = await backend.signUp(email, password, fullName);
        registerForm.reset();
        if (result && result.session) {
          setFlash("Account created. Welcome to GlowSkin.", "success");
          render();
        } else {
          setFlash("Check your inbox to confirm your email, then sign in.", "success");
        }
      } catch (error) {
        setFlash(backend.friendlyError(error), "error");
      } finally {
        busy = false;
        setBusy(submit);
      }
    });
  }

  const resetForm = document.querySelector("[data-reset-form]");
  if (resetForm) {
    resetForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (busy || !guard()) return;

      const email = resetForm.elements.email.value.trim();
      if (!email) {
        setFlash("Enter the email for your account.", "error");
        return;
      }

      busy = true;
      const submit = resetForm.querySelector("[data-reset-submit]");
      setBusy(submit, "Sending…");
      try {
        await backend.requestPasswordReset(email);
        setFlash("If that email exists, a reset link is on its way.", "success");
      } catch (error) {
        setFlash(backend.friendlyError(error), "error");
      } finally {
        busy = false;
        setBusy(submit);
      }
    });
  }

  const recoveryForm = document.querySelector("[data-recovery-form]");
  if (recoveryForm) {
    recoveryForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (busy || !guard()) return;

      const password = recoveryForm.elements.password.value;
      const confirm = recoveryForm.elements.confirm.value;
      if (password.length < 8) {
        setFlash("Use a password with at least 8 characters.", "error");
        return;
      }
      if (password !== confirm) {
        setFlash("The passwords do not match.", "error");
        return;
      }

      busy = true;
      const submit = recoveryForm.querySelector("[data-recovery-submit]");
      setBusy(submit, "Updating…");
      try {
        await backend.updatePassword(password);
        recoveryMode = false;
        cleanUrl();
        recoveryForm.reset();
        setFlash("Password updated. You are signed in.", "success");
        render();
      } catch (error) {
        setFlash(backend.friendlyError(error), "error");
      } finally {
        busy = false;
        setBusy(submit);
      }
    });
  }

  const profileForm = document.querySelector("[data-profile-form]");
  if (profileForm) {
    profileForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (busy || !guard()) return;

      const fullName = profileForm.elements.fullName.value.trim();
      const phone = profileForm.elements.phone.value.trim();
      const message = document.querySelector("[data-profile-msg]");
      if (!fullName) {
        if (message) {
          message.hidden = false;
          message.dataset.state = "error";
          message.textContent = "Add your name so orders reach the right person.";
        }
        return;
      }

      busy = true;
      const submit = profileForm.querySelector("[data-profile-submit]");
      setBusy(submit, "Saving…");
      try {
        await backend.updateProfile(fullName, phone);
        render();
        if (message) {
          message.hidden = false;
          message.dataset.state = "success";
          message.textContent = "Profile saved.";
        }
      } catch (error) {
        if (message) {
          message.hidden = false;
          message.dataset.state = "error";
          message.textContent = backend.friendlyError(error);
        }
      } finally {
        busy = false;
        setBusy(submit);
      }
    });
  }

  const signout = document.querySelector("[data-signout]");
  if (signout) {
    signout.addEventListener("click", async function () {
      if (busy) return;
      busy = true;
      setBusy(signout, "Signing out…");
      try {
        await backend.signOut();
        setFlash("Signed out. Guest checkout stays available.", "info");
        render();
      } catch (error) {
        setFlash(backend.friendlyError(error), "error");
      } finally {
        busy = false;
        setBusy(signout);
      }
    });
  }

  backend.onAuth(function (event) {
    if (event === "PASSWORD_RECOVERY") recoveryMode = true;
    if (event === "SIGNED_OUT") recoveryMode = false;
    render();
  });

  Promise.resolve(backend.ready).then(render);
})();
