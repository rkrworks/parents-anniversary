(function () {
  "use strict";

  var cfg = window.ANNIVERSARY_CONFIG || {};

  // --------------------------------------------------------------------------
  // 1. Hydrate page content from config.js
  // --------------------------------------------------------------------------
  function hydrateContent() {
    var eyebrowEl = document.getElementById("hero-eyebrow");
    var headingEl = document.getElementById("hero-heading");
    var subtitleEl = document.getElementById("hero-subtitle");
    var photoEl = document.getElementById("hero-photo");
    var quoteBannerEl = document.getElementById("quote-banner");
    var salutationEl = document.getElementById("letter-salutation");
    var bodyEl = document.getElementById("letter-body");
    var closingEl = document.getElementById("letter-closing");
    var memoriesHeadingEl = document.getElementById("memories-heading");
    var memoriesGridEl = document.getElementById("memories-grid");
    var toastLabelEl = document.getElementById("toast-button-label");
    var quoteEl = document.getElementById("blessing-quote");
    var subEl = document.getElementById("blessing-sub");
    var signOffEl = document.getElementById("footer-signoff");
    var dateEl = document.getElementById("footer-date");

    if (eyebrowEl && cfg.eyebrowText) {
      eyebrowEl.textContent = cfg.eyebrowText;
    }

    if (headingEl && cfg.heroHeading) {
      headingEl.textContent = cfg.heroHeading;
      document.title = cfg.heroHeading;
    }

    if (subtitleEl && cfg.heroSubtitle) {
      subtitleEl.textContent = cfg.heroSubtitle;
    }

    if (photoEl) {
      if (cfg.heroPhotoSrc) photoEl.src = cfg.heroPhotoSrc;
      if (cfg.heroPhotoAlt) photoEl.alt = cfg.heroPhotoAlt;
    }

    if (quoteBannerEl && cfg.quoteBanner) {
      quoteBannerEl.textContent = cfg.quoteBanner;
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

    if (memoriesHeadingEl && cfg.memoriesHeading) {
      memoriesHeadingEl.textContent = cfg.memoriesHeading;
    }

    if (memoriesGridEl && Array.isArray(cfg.memories) && cfg.memories.length > 0) {
      memoriesGridEl.innerHTML = "";
      cfg.memories.forEach(function (item, index) {
        var btn = document.createElement("button");
        btn.className = "memory-card";
        btn.type = "button";
        btn.setAttribute("data-index", String(index));

        var media = document.createElement("div");
        media.className = "memory-card__media";

        var img = document.createElement("img");
        img.className = "memory-card__img";
        img.src = item.src;
        img.alt = item.alt || item.caption || "";
        img.loading = "lazy";
        img.decoding = "async";
        if (item.position) {
          img.style.objectPosition = item.position;
        }

        var cap = document.createElement("span");
        cap.className = "memory-card__caption";
        cap.textContent = item.caption || "";

        media.appendChild(img);
        btn.appendChild(media);
        btn.appendChild(cap);
        memoriesGridEl.appendChild(btn);
      });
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
  // 3. Memory Photo Lightbox
  // --------------------------------------------------------------------------
  function setupLightbox() {
    var grid = document.getElementById("memories-grid");
    var lightbox = document.getElementById("lightbox");
    var lbImg = document.getElementById("lightbox-img");
    var lbCaption = document.getElementById("lightbox-caption");
    var lbClose = document.getElementById("lightbox-close");
    if (!grid || !lightbox || !lbImg || !lbCaption || !lbClose) return;

    var lastFocused = null;

    function openLightbox(item) {
      lastFocused = document.activeElement;
      lbImg.src = item.src;
      lbImg.alt = item.alt || item.caption || "";
      lbCaption.textContent = item.caption || "";
      lightbox.removeAttribute("hidden");
      lbClose.focus();
    }

    function closeLightbox() {
      lightbox.setAttribute("hidden", "");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    grid.addEventListener("click", function (ev) {
      var card = ev.target.closest(".memory-card");
      if (!card) return;
      var idx = Number(card.getAttribute("data-index"));
      var memories = cfg.memories || [];
      if (memories[idx]) {
        openLightbox(memories[idx]);
      }
    });

    lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (ev) {
      if (ev.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !lightbox.hasAttribute("hidden")) {
        closeLightbox();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Lightweight Champagne-Gold & Ivory Canvas Confetti
  // --------------------------------------------------------------------------
  var canvas = document.getElementById("confetti-canvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var particles = [];
  var rafId = null;

  var CONFETTI_COLORS = [
    "#C5A059",
    "#E4CA8E",
    "#96722E",
    "#FFFDF9",
    "#EFE7D8",
    "#B5786B"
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

    var count = window.innerWidth < 640 ? 52 : 78;
    for (var i = 0; i < count; i++) {
      var angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      var speed = 4.5 + Math.random() * 8;
      particles.push({
        x: originX + (Math.random() - 0.5) * 36,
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
        maxLife: 115 + Math.random() * 50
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
      p.vy += 0.14;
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
  // 5. Interactive Celebration Button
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
      if (btnLabel && cfg.toastCelebratedLabel) {
        btnLabel.textContent = cfg.toastCelebratedLabel;
      }
    });

    window.addEventListener("resize", resizeCanvas);
  }

  hydrateContent();
  runEntrance();
  setupLightbox();
  setupCelebration();
})();
