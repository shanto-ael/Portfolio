/* =========================================================
   Brutalist bento portfolio interactions.
   All sections show at once. Clicking a section focuses it
   (others blur); clicking it again releases. Count-up stats,
   contact form mailto handoff.
   ========================================================= */
(function () {
  "use strict";

  // Contact email — used by the form and the email link.
  var CONTACT_EMAIL = "fazlayrabby876@gmail.com";

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme (light default) + toggle, persisted ---------- */
  var THEME_KEY = "theme";
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", dark ? "dark" : "light");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(dark));
      var label = themeBtn.querySelector(".theme-label");
      if (label) label.textContent = dark ? "LIGHT" : "DARK";
    }
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#16150f" : "#e9e7e0");
  }

  // Honour what the inline <head> script already set (saved or "light").
  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* ---------- Panels: focus / blur ---------- */
  var container = document.getElementById("panels");
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-panel]"));
  var byName = {};
  panels.forEach(function (p) { byName[p.getAttribute("data-panel")] = p; });

  function setActive(panel) {
    panels.forEach(function (p) {
      var on = p === panel;
      p.classList.toggle("is-active", on);
      var head = p.querySelector(".panel-head");
      if (head) head.setAttribute("aria-pressed", String(on));
    });
    if (container) container.classList.toggle("has-active", !!panel);
  }

  function toggle(panel) {
    setActive(panel.classList.contains("is-active") ? null : panel);
  }

  panels.forEach(function (p) {
    p.addEventListener("click", function (e) {
      var jump = e.target.closest("[data-goto]");
      if (jump) return;                              // home CTA → handled below
      var head = e.target.closest(".panel-head");
      var interactive = e.target.closest("a, input, textarea, label, select, button");

      // Not focused yet → the FIRST click anywhere focuses this panel.
      // Swallow link/field targets so dead "#" links don't steal the click.
      if (!p.classList.contains("is-active")) {
        if (interactive && !head) e.preventDefault();
        setActive(p);
        return;
      }
      // Already focused → let real controls work; clicking chrome releases it.
      if (interactive && !head) return;
      toggle(p);
    });
  });

  // Home buttons jump straight to a section and focus it.
  document.querySelectorAll("[data-goto]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      setActive(byName[el.getAttribute("data-goto")]);
    });
  });

  // Esc releases focus.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setActive(null);
  });

  /* ---------- Count-up numbers (run on load — all visible) ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    var start = null, dur = 1200;
    function tick(ts) {
      if (start === null) start = ts;
      var prog = Math.min((ts - start) / dur, 1);
      el.textContent = String(Math.round((1 - Math.pow(1 - prog, 3)) * target));
      if (prog < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  document.querySelectorAll(".big-num[data-count]").forEach(countUp);

  /* ---------- Contact form → real email delivery ---------- */
  // Submits straight to your inbox via FormSubmit (no backend, no API key).
  // NOTE: the very FIRST message triggers a one-time confirmation email from
  // FormSubmit — click the link in it once to activate delivery. After that,
  // every submission lands in CONTACT_EMAIL. Falls back to a mailto draft if
  // the network request fails.
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/" + CONTACT_EMAIL;

  var emailLink = document.getElementById("email-link");
  if (emailLink) { emailLink.href = "mailto:" + CONTACT_EMAIL; emailLink.textContent = CONTACT_EMAIL; }

  function mailtoFallback(name, email, message) {
    var subject = encodeURIComponent("Portfolio enquiry from " + name);
    var body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
    window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
  }

  var form = document.getElementById("contact-form");
  var note = document.getElementById("form-note");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var message = form.message.value.trim();
      if (!name || !email || !message) { if (note) note.textContent = "Fill in every field."; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (note) note.textContent = "Check the email."; return; }

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      if (note) note.textContent = "Sending…";

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: name,
          email: email,
          message: message,
          _subject: "Portfolio enquiry from " + name,
          _template: "table",
          _captcha: "false"
        })
      })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (data) {
          if (data && (data.success === true || data.success === "true")) {
            if (note) note.textContent = "Thanks — your message is on its way.";
            form.reset();
          } else {
            throw new Error(data && data.message ? data.message : "send failed");
          }
        })
        .catch(function () {
          if (note) note.textContent = "Couldn't send directly — opening your mail app…";
          mailtoFallback(name, email, message);
        })
        .then(function () { if (submitBtn) submitBtn.disabled = false; });
    });
  }
})();
