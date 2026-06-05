/* =========================================================
   Subtle flow-field particle accent — scoped to the hero.
   Particles drift along an evolving vector field, leaving
   faint trails that swirl around the cursor. Dependency-free,
   DPR-aware, pauses when off-screen / tab hidden.
   ========================================================= */
(function () {
  "use strict";

  if (window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var canvas = document.getElementById("flowfield");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d", { alpha: true });

  // ---- Tunables (kept light for a "barely-there" feel) ----
  var CONFIG = {
    density: 0.00003,   // particles per px² (spread over the whole viewport)
    maxParticles: 120,
    minParticles: 28,
    speed: 0.8,
    fieldScale: 0.0017,
    evolve: 0.00006,
    fade: 0.07,         // higher = shorter trails
    mouseRadius: 160,
    mouseSwirl: 0.9,
    bg: "233, 231, 224",    // fallback --bg (paper)
    stroke: "10, 10, 10",   // fallback --ink
    accent: "255, 59, 48"   // fallback --accent (coral)
  };

  // Pull live colors from the CSS custom properties so the field tracks
  // the active light/dark theme and the chosen accent.
  function hexToRgb(hex) {
    hex = String(hex).trim().replace("#", "");
    if (hex.length === 3) hex = hex.replace(/(.)/g, "$1$1");
    var n = parseInt(hex, 16);
    if (isNaN(n)) return null;
    return ((n >> 16) & 255) + ", " + ((n >> 8) & 255) + ", " + (n & 255);
  }
  function readThemeColors() {
    var cs = getComputedStyle(document.documentElement);
    var map = { bg: "--bg", stroke: "--ink", accent: "--accent" };
    for (var k in map) {
      var rgb = hexToRgb(cs.getPropertyValue(map[k]));
      if (rgb) CONFIG[k] = rgb;
    }
  }

  var dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  var W = 0, H = 0, t = 0;
  var particles = [];
  var mouse = { x: -9999, y: -9999, active: false };
  var rafId = null;
  var visible = true;

  function rand(a, b) { return Math.random() * (b - a) + a; }

  function fieldAngle(x, y) {
    var n =
      Math.sin(x * CONFIG.fieldScale + t) +
      Math.cos(y * CONFIG.fieldScale - t * 0.8) +
      Math.sin((x + y) * CONFIG.fieldScale * 0.6 + t * 0.5);
    return n * 1.3;
  }

  function makeParticle(seed) {
    return {
      x: rand(0, W), y: rand(0, H),
      life: seed ? rand(0, 380) : 0,
      maxLife: rand(240, 480),
      accent: Math.random() < 0.16,
      w: rand(0.7, 1.6)
    };
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "rgb(" + CONFIG.bg + ")";
    ctx.fillRect(0, 0, W, H);

    var target = Math.round(W * H * CONFIG.density);
    target = Math.max(CONFIG.minParticles, Math.min(CONFIG.maxParticles, target));
    particles = [];
    for (var i = 0; i < target; i++) particles.push(makeParticle(true));
  }

  function step() {
    t += CONFIG.evolve * 16;

    ctx.fillStyle = "rgba(" + CONFIG.bg + "," + CONFIG.fade + ")";
    ctx.fillRect(0, 0, W, H);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var a = fieldAngle(p.x, p.y);
      var vx = Math.cos(a) * CONFIG.speed;
      var vy = Math.sin(a) * CONFIG.speed;

      if (mouse.active) {
        var dx = p.x - mouse.x, dy = p.y - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.mouseRadius && dist > 0.01) {
          var f = (CONFIG.mouseRadius - dist) / CONFIG.mouseRadius;
          vx += (-dy / dist) * f * CONFIG.mouseSwirl * CONFIG.speed * 2.4;
          vy += ( dx / dist) * f * CONFIG.mouseSwirl * CONFIG.speed * 2.4;
        }
      }

      var nx = p.x + vx, ny = p.y + vy;
      var color = p.accent ? CONFIG.accent : CONFIG.stroke;
      var alpha = p.accent ? 0.6 : 0.22;

      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = "rgba(" + color + "," + alpha + ")";
      ctx.lineWidth = p.w;
      ctx.lineCap = "round";
      ctx.stroke();

      p.x = nx; p.y = ny; p.life++;
      if (p.life > p.maxLife || p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) {
        particles[i] = makeParticle(false);
      }
    }
    rafId = requestAnimationFrame(step);
  }

  function start() { if (!rafId && visible) rafId = requestAnimationFrame(step); }
  function stop() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }

  // ---- Events ----
  window.addEventListener("mousemove", function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.active = e.clientY >= r.top && e.clientY <= r.bottom;
  });
  window.addEventListener("mouseout", function () { mouse.active = false; });

  var resizeTimer;
  function scheduleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }
  window.addEventListener("resize", scheduleResize);
  window.addEventListener("orientationchange", scheduleResize);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else start();
  });

  // Re-read palette when the theme attribute flips, then repaint the wash.
  if ("MutationObserver" in window) {
    new MutationObserver(function () {
      readThemeColors();
      resize();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // ---- Init ----
  readThemeColors();
  resize();
  start();
})();
