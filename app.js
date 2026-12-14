(function () {
  "use strict";

  var cfg = window.ANNIVERSARY_CONFIG || {};

  // --------------------------------------------------------------------------
  // 1. Hydrate page content from config.js
  // --------------------------------------------------------------------------
  function hydrateContent() {
    var eyebrowEl = document.getElementById("hero-eyebrow");
    var namesEl = document.getElementById("parents-names");
    var photoEl = document.getElementById("hero-photo");
    var salutationEl = document.getElementById("letter-salutation");
    var bodyEl = document.getElementById("letter-body");
    var closingEl = document.getElementById("letter-closing");
    var toastLabelEl = document.getElementById("toast-button-label");
    var quoteEl = document.getElementById("blessing-quote");
    var subEl = document.getElementById("blessing-sub");
    var signOffEl = document.getElementById("footer-signoff");
    var dateEl = document.getElementById("footer-date");

    if (eyebrowEl) {
      if (cfg.eyebrowText && cfg.eyebrowText.trim()) {
        eyebrowEl.textContent = cfg.eyebrowText.trim();
      } else if (cfg.anniversaryYears !== null && cfg.anniversaryYears !== "" && cfg.anniversaryYears !== undefined) {
        eyebrowEl.textContent = "Celebrating " + String(cfg.anniversaryYears).trim() + " Years Together";
      } else {
        eyebrowEl.textContent = "Happy Anniversary";
      }
    }

    if (namesEl && cfg.parentsNames) {
      namesEl.textContent = cfg.parentsNames;
      document.title = "Happy Anniversary, " + cfg.parentsNames;
    }

    if (photoEl) {
      if (cfg.photoSrc) photoEl.src = cfg.photoSrc;
      if (cfg.photoAlt) photoEl.alt = cfg.photoAlt;
    }

    if (salutationEl && cfg.letterSalutation) {
      salutationEl.textContent = cfg.letterSalutation;
    }

    if (bodyEl && Array.isArray(cfg.letterParagraphs) && cfg.letterParagraphs.length > 0) {
      bodyEl.innerHTML = "";
      cfg.letterParagraphs.forEach(function (text) {
        var p = document.createElement("p");
        p.textContent = text;
        bodyEl.appendChild(p);
      });
    }

    if (closingEl && cfg.letterClosing) {
      closingEl.textContent = cfg.letterClosing;
    }

    if (toastLabelEl && cfg.toastButtonLabel) {
      toastLabelEl.textContent = cfg.toastButtonLabel;
    }

    if (quoteEl && cfg.bonusQuote) {
      quoteEl.textContent = cfg.bonusQuote;
    }

    if (subEl && cfg.bonusSubnote) {
      subEl.textContent = cfg.bonusSubnote;
    }

    if (signOffEl && cfg.signOff) {
      signOffEl.textContent = cfg.signOff;
    }

    if (dateEl && cfg.dateLabel) {
      dateEl.textContent = cfg.dateLabel;
    }
  }

  // --------------------------------------------------------------------------
  // 2. Trigger restrained entrance animation
  // --------------------------------------------------------------------------
  function runEntrance() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.documentElement.classList.add("is-ready");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 3. Lightweight Champagne-Gold & Ivory Canvas Confetti
  // --------------------------------------------------------------------------
  var canvas = document.getElementById("confetti-canvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var particles = [];
  var rafId = null;

  var CONFETTI_COLORS = [
    "#C5A059", // Champagne gold
    "#D8B979", // Soft gold shimmer
    "#9E7B36", // Deep antique gold
    "#FFFDF9", // Warm ivory
    "#EFE7D8", // Cream parchment
    "#B5786B"  // Muted rose / terracotta
  ];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnConfetti(originX, originY) {
    if (!canvas || !ctx) return;
    resizeCanvas();

    var count = window.innerWidth < 640 ? 48 : 72;
    for (var i = 0; i < count; i++) {
      var angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      var speed = 4.5 + Math.random() * 7.5;
      particles.push({
        x: originX + (Math.random() - 0.5) * 32,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        tilt: Math.random() * Math.PI,
        vTilt: 0.06 + Math.random() * 0.08,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        alpha: 1,
        life: 0,
        maxLife: 110 + Math.random() * 50
      });
    }

    if (!rafId) {
      rafId = requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life += 1;
      p.vy += 0.14; // gentle gravity
      p.vx *= 0.992;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.tilt += p.vTilt;

      if (p.life > p.maxLife * 0.65) {
        p.alpha = Math.max(0, 1 - (p.life - p.maxLife * 0.65) / (p.maxLife * 0.35));
      }

      if (p.life >= p.maxLife || p.y > window.innerHeight + 30) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, (-p.h * Math.cos(p.tilt)) / 2, p.w, Math.max(1.5, Math.abs(p.h * Math.cos(p.tilt))));
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tickConfetti);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      rafId = null;
    }
  }

  // --------------------------------------------------------------------------
  // 4. Interactive Celebration Button
  // --------------------------------------------------------------------------
  function setupCelebration() {
    var btn = document.getElementById("toast-button");
    var btnLabel = document.getElementById("toast-button-label");
    var blessing = document.getElementById("blessing-box");
    if (!btn || !blessing) return;

    var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    btn.addEventListener("click", function () {
      if (!prefersReduced) {
        var rect = btn.getBoundingClientRect();
        spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }

      if (blessing.hasAttribute("hidden")) {
        blessing.removeAttribute("hidden");
        requestAnimationFrame(function () {
          blessing.classList.add("is-visible");
        });
      }

      btn.setAttribute("aria-expanded", "true");
      btn.classList.add("is-celebrated");
      if (btnLabel && cfg.toastCelebratedLabel) {
        btnLabel.textContent = cfg.toastCelebratedLabel;
      }
    });

    window.addEventListener("resize", resizeCanvas);
  }

  hydrateContent();
  runEntrance();
  setupCelebration();
})();
