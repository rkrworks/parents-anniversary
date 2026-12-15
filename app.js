(function () {
  "use strict";

  var cfg = window.ANNIVERSARY_CONFIG || {};
  var allPhotos = Array.isArray(cfg.gallery) ? cfg.gallery : [];
  var featuredPhotos = allPhotos.filter(function (p) { return p.featured; });
  if (featuredPhotos.length === 0) featuredPhotos = allPhotos.slice(0, 12);

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --------------------------------------------------------------------------
  // 1. Hydrate Static Content & Fun Stats
  // --------------------------------------------------------------------------
  function hydrateContent() {
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };

    set("hero-eyebrow", cfg.eyebrowText);
    set("hero-heading", cfg.heroHeading);
    if (cfg.heroHeading) document.title = cfg.heroHeading;
    set("hero-subtitle", cfg.heroSubtitle);
    set("quote-banner", cfg.quoteBanner);
    set("letter-salutation", cfg.letterSalutation);
    set("letter-closing", cfg.letterClosing);
    set("toast-button-label", cfg.toastButtonLabel);
    set("blessing-quote", cfg.bonusQuote);
    set("blessing-sub", cfg.bonusSubnote);
    set("footer-signoff", cfg.signOff);
    set("footer-date", cfg.dateLabel);

    var heroPhoto = document.getElementById("hero-photo");
    if (heroPhoto) {
      if (cfg.heroPhotoSrc) heroPhoto.src = cfg.heroPhotoSrc;
      if (cfg.heroPhotoAlt) heroPhoto.alt = cfg.heroPhotoAlt;
    }

    var letterBody = document.getElementById("letter-body");
    if (letterBody && Array.isArray(cfg.letterParagraphs)) {
      letterBody.innerHTML = "";
      cfg.letterParagraphs.forEach(function (text) {
        var p = document.createElement("p");
        p.textContent = text;
        letterBody.appendChild(p);
      });
    }

    var statsGrid = document.getElementById("stats-grid");
    if (statsGrid && Array.isArray(cfg.funStats)) {
      statsGrid.innerHTML = "";
      cfg.funStats.forEach(function (stat) {
        var tile = document.createElement("div");
        tile.className = "stat-tile";
        var v = document.createElement("p");
        v.className = "stat-tile__val";
        v.textContent = stat.value;
        var l = document.createElement("p");
        l.className = "stat-tile__lbl";
        l.textContent = stat.label;
        tile.appendChild(v);
        tile.appendChild(l);
        statsGrid.appendChild(tile);
      });
    }

    if (cfg.video) {
      set("video-heading", cfg.video.title);
      set("video-modal-title", cfg.video.title);
      set("video-caption", cfg.video.caption);
      var vPoster = document.getElementById("video-poster");
      var vEl = document.getElementById("anniversary-video");
      if (vPoster && cfg.video.poster) vPoster.src = cfg.video.poster;
      if (vEl) {
        if (cfg.video.src) vEl.src = cfg.video.src;
        if (cfg.video.poster) vEl.poster = cfg.video.poster;
      }
    }
  }

  // --------------------------------------------------------------------------
  // 2. Live "20 Years Together" Counter
  // --------------------------------------------------------------------------
  function setupLiveCounter() {
    var yearsEl = document.getElementById("cnt-years");
    var daysEl = document.getElementById("cnt-days");
    var hoursEl = document.getElementById("cnt-hours");
    var minsEl = document.getElementById("cnt-mins");
    if (!yearsEl || !daysEl || !hoursEl || !minsEl) return;

    var start = new Date(cfg.weddingDateISO || "2006-12-15T00:00:00");
    if (isNaN(start.getTime())) start = new Date("2006-12-15T00:00:00");

    function pad(n) { return n < 10 ? "0" + n : String(n); }

    function updateCounter() {
      var now = new Date();
      var years = now.getFullYear() - start.getFullYear();
      var anniversaryThisYear = new Date(start.getTime());
      anniversaryThisYear.setFullYear(now.getFullYear());
      if (now < anniversaryThisYear) {
        years -= 1;
        anniversaryThisYear.setFullYear(now.getFullYear() - 1);
      }

      var diffMs = Math.max(0, now.getTime() - anniversaryThisYear.getTime());
      var totalMins = Math.floor(diffMs / 60000);
      var days = Math.floor(totalMins / (60 * 24));
      var hours = Math.floor((totalMins % (60 * 24)) / 60);
      var mins = totalMins % 60;

      yearsEl.textContent = String(Math.max(20, years));
      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(mins);
    }

    updateCounter();
    setInterval(updateCounter, 30000);
  }

  // --------------------------------------------------------------------------
  // 3. Confetti & Floating Hearts Particle Engine
  // --------------------------------------------------------------------------
  var canvas = document.getElementById("confetti-canvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var particles = [];
  var rafId = null;
  var COLORS = ["#C5A059", "#E8D29D", "#96722E", "#FFFDF9", "#B5786B", "#D18D7E"];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function triggerCelebrationBurst(originX, originY, includeHearts) {
    if (prefersReduced || !canvas || !ctx) return;
    resizeCanvas();

    var isPhone = window.innerWidth < 640;
    var confettiCount = isPhone ? 46 : 72;
    for (var i = 0; i < confettiCount; i++) {
      var angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
      var speed = 4.2 + Math.random() * 8;
      particles.push({
        kind: "confetti",
        x: originX + (Math.random() - 0.5) * 40,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        tilt: Math.random() * Math.PI,
        vTilt: 0.06 + Math.random() * 0.08,
        color: COLORS[i % COLORS.length],
        alpha: 1,
        life: 0,
        maxLife: 110 + Math.random() * 45
      });
    }

    if (includeHearts) {
      var heartCount = isPhone ? 12 : 18;
      for (var j = 0; j < heartCount; j++) {
        particles.push({
          kind: "heart",
          x: originX + (Math.random() - 0.5) * (isPhone ? 140 : 240),
          y: originY + Math.random() * 24,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -(1.8 + Math.random() * 2.4),
          size: 8 + Math.random() * 7,
          sway: Math.random() * Math.PI * 2,
          color: j % 2 === 0 ? "#B5786B" : "#C5A059",
          alpha: 0.95,
          life: 0,
          maxLife: 120 + Math.random() * 45
        });
      }
    }

    if (!rafId) rafId = requestAnimationFrame(tickParticles);
  }

  function drawHeart(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x, y, x - s * 0.55, y, x - s * 0.55, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 0.55, y + s * 0.72, x, y + s * 0.92, x, y + s * 1.1);
    ctx.bezierCurveTo(x, y + s * 0.92, x + s * 0.55, y + s * 0.72, x + s * 0.55, y + s * 0.35);
    ctx.bezierCurveTo(x + s * 0.55, y, x, y, x, y + s * 0.35);
    ctx.fill();
  }

  function tickParticles() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life += 1;

      if (p.kind === "heart") {
        p.sway += 0.06;
        p.x += p.vx + Math.sin(p.sway) * 0.45;
        p.y += p.vy;
      } else {
        p.vy += 0.14;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.tilt += p.vTilt;
      }

      if (p.life > p.maxLife * 0.62) {
        p.alpha = Math.max(0, 1 - (p.life - p.maxLife * 0.62) / (p.maxLife * 0.38));
      }

      if (p.life >= p.maxLife || p.y > window.innerHeight + 40 || p.y < -60) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      if (p.kind === "heart") {
        drawHeart(p.x, p.y, p.size);
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.w / 2, (-p.h * Math.cos(p.tilt)) / 2, p.w, Math.max(1.5, Math.abs(p.h * Math.cos(p.tilt))));
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tickParticles);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      rafId = null;
    }
  }

  // --------------------------------------------------------------------------
  // 4. Interactive Tap-to-Open Anniversary Envelope
  // --------------------------------------------------------------------------
  function setupEnvelope() {
    var envelope = document.getElementById("envelope-card");
    var openBtn = document.getElementById("envelope-open-btn");
    var closeBtn = document.getElementById("envelope-close-btn");
    var letter = document.getElementById("letter-paper");
    if (!envelope || !openBtn || !closeBtn || !letter) return;

    function openEnvelope() {
      envelope.classList.add("is-open");
      openBtn.setAttribute("aria-expanded", "true");
      letter.removeAttribute("hidden");
      requestAnimationFrame(function () {
        letter.classList.add("is-revealed");
      });
      var rect = openBtn.getBoundingClientRect();
      triggerCelebrationBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, true);
    }

    function closeEnvelope() {
      letter.classList.remove("is-revealed");
      envelope.classList.remove("is-open");
      openBtn.setAttribute("aria-expanded", "false");
      setTimeout(function () {
        if (!envelope.classList.contains("is-open")) {
          letter.setAttribute("hidden", "");
        }
      }, prefersReduced ? 10 : 320);
    }

    openBtn.addEventListener("click", openEnvelope);
    closeBtn.addEventListener("click", closeEnvelope);
  }

  // --------------------------------------------------------------------------
  // 5. "Memory Shuffle" Polaroid Card Stack
  // --------------------------------------------------------------------------
  var currentShuffleIdx = 2; // starts on banana-leaf meal or random

  function setupShuffle() {
    var card = document.getElementById("polaroid-card");
    var img = document.getElementById("polaroid-img");
    var tag = document.getElementById("polaroid-tag");
    var caption = document.getElementById("polaroid-caption");
    var shuffleBtn = document.getElementById("shuffle-btn");
    var expandBtn = document.getElementById("shuffle-expand-btn");
    if (!card || !img || !tag || !caption || allPhotos.length === 0) return;

    function renderPolaroid(idx) {
      var item = allPhotos[idx];
      if (!item) return;
      img.src = item.src;
      img.alt = item.alt || item.caption || "";
      img.style.objectPosition = item.position || "center 22%";
      tag.textContent = item.category || "Memory";
      caption.textContent = item.caption || "";
    }

    function dealNext() {
      if (allPhotos.length <= 1) return;
      var nextIdx;
      do {
        nextIdx = Math.floor(Math.random() * allPhotos.length);
      } while (nextIdx === currentShuffleIdx);
      currentShuffleIdx = nextIdx;

      card.classList.add("is-shuffling");
      setTimeout(function () {
        renderPolaroid(currentShuffleIdx);
        card.classList.remove("is-shuffling");
      }, prefersReduced ? 10 : 170);
    }

    renderPolaroid(currentShuffleIdx);
    card.addEventListener("click", dealNext);
    if (shuffleBtn) shuffleBtn.addEventListener("click", dealNext);
    if (expandBtn) {
      expandBtn.addEventListener("click", function () {
        openLightbox(allPhotos, currentShuffleIdx);
      });
    }

    // Touch swipe on Polaroid card
    var sx = 0;
    card.addEventListener("touchstart", function (e) {
      if (e.changedTouches && e.changedTouches[0]) sx = e.changedTouches[0].clientX;
    }, { passive: true });
    card.addEventListener("touchend", function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) dealNext();
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // 6. Interactive Masonry Gallery + Filter Pills
  // --------------------------------------------------------------------------
  var activeList = allPhotos.slice();

  function setupGallery() {
    var filterBar = document.getElementById("filter-bar");
    var grid = document.getElementById("masonry-grid");
    if (!filterBar || !grid) return;

    var allPill = filterBar.querySelector('[data-filter="All"]');
    if (allPill) allPill.textContent = "All (" + allPhotos.length + ")";

    function renderGrid(category) {
      activeList = category === "All"
        ? allPhotos.slice()
        : allPhotos.filter(function (p) { return p.category === category; });

      grid.innerHTML = "";
      activeList.forEach(function (item, idx) {
        var btn = document.createElement("button");
        btn.className = "masonry-item";
        btn.type = "button";
        btn.setAttribute("data-idx", String(idx));

        var media = document.createElement("div");
        media.className = "masonry-item__media";

        var img = document.createElement("img");
        img.className = "masonry-item__img";
        img.src = item.src;
        img.alt = item.alt || item.caption || "";
        img.width = item.width || 1280;
        img.height = item.height || 960;
        img.loading = "lazy";
        img.decoding = "async";
        if (item.complete) img.classList.add("is-loaded");
        img.addEventListener("load", function () { img.classList.add("is-loaded"); });
        // Fallback so cached images always reveal
        setTimeout(function () { if (img.complete) img.classList.add("is-loaded"); }, 50);

        var cap = document.createElement("p");
        cap.className = "masonry-item__caption";
        cap.textContent = item.caption || "";

        media.appendChild(img);
        btn.appendChild(media);
        btn.appendChild(cap);
        grid.appendChild(btn);
      });
    }

    filterBar.addEventListener("click", function (ev) {
      var pill = ev.target.closest(".filter-pill");
      if (!pill) return;
      var cat = pill.getAttribute("data-filter") || "All";
      filterBar.querySelectorAll(".filter-pill").forEach(function (p) {
        var active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderGrid(cat);
    });

    grid.addEventListener("click", function (ev) {
      var card = ev.target.closest(".masonry-item");
      if (!card) return;
      var idx = Number(card.getAttribute("data-idx"));
      openLightbox(activeList, idx);
    });

    renderGrid("All");
  }

  // --------------------------------------------------------------------------
  // 7. Full-Screen Touch Lightbox
  // --------------------------------------------------------------------------
  var lbModal = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCounter = document.getElementById("lightbox-counter");
  var lbCat = document.getElementById("lightbox-cat");
  var lbCaption = document.getElementById("lightbox-caption");
  var lbDownload = document.getElementById("lightbox-download");
  var lbClose = document.getElementById("lightbox-close");
  var lbPrev = document.getElementById("lightbox-prev");
  var lbNext = document.getElementById("lightbox-next");
  var lbStage = document.getElementById("lightbox-stage");
  var lbItems = [];
  var lbIndex = 0;
  var lbFocusRestore = null;

  function renderLightbox() {
    var item = lbItems[lbIndex];
    if (!item || !lbImg) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt || item.caption || "";
    if (lbCounter) lbCounter.textContent = (lbIndex + 1) + " / " + lbItems.length;
    if (lbCat) lbCat.textContent = item.category || "Memory";
    if (lbCaption) lbCaption.textContent = item.caption || "";
    if (lbDownload) lbDownload.href = item.src;
  }

  function openLightbox(items, idx) {
    if (!lbModal || !items || items.length === 0) return;
    lbFocusRestore = document.activeElement;
    lbItems = items;
    lbIndex = Math.max(0, Math.min(idx, items.length - 1));
    renderLightbox();
    lbModal.removeAttribute("hidden");
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lbModal) return;
    lbModal.setAttribute("hidden", "");
    if (lbFocusRestore && typeof lbFocusRestore.focus === "function") lbFocusRestore.focus();
  }

  function stepLightbox(delta) {
    if (lbItems.length === 0) return;
    lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  function setupLightbox() {
    if (!lbModal) return;
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener("click", function () { stepLightbox(1); });

    if (lbStage) {
      var touchStartX = 0;
      lbStage.addEventListener("touchstart", function (e) {
        if (e.changedTouches && e.changedTouches[0]) touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      lbStage.addEventListener("touchend", function (e) {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (dx > 45) stepLightbox(-1);
        else if (dx < -45) stepLightbox(1);
      }, { passive: true });
    }
  }

  // --------------------------------------------------------------------------
  // 8. Cinematic Story Mode Slideshow
  // --------------------------------------------------------------------------
  var storyModal = document.getElementById("story-modal");
  var storyImg = document.getElementById("story-img");
  var storyTag = document.getElementById("story-tag");
  var storyCaption = document.getElementById("story-caption");
  var storyCounter = document.getElementById("story-counter");
  var storyProgress = document.getElementById("story-progress");
  var storyToggle = document.getElementById("story-toggle");
  var storySpeedBtn = document.getElementById("story-speed");
  var storyPrev = document.getElementById("story-prev");
  var storyNext = document.getElementById("story-next");
  var storyClose = document.getElementById("story-close");

  var storyIdx = 0;
  var storyPlaying = true;
  var storySpeed = 1;
  var storyTimer = null;
  var storyElapsed = 0;
  var storyLastTick = 0;
  var storyFocusRestore = null;
  var BASE_SLIDE_MS = 4500;

  function renderStorySlide() {
    var item = featuredPhotos[storyIdx];
    if (!item || !storyImg) return;
    storyImg.classList.remove("is-kenburns");
    void storyImg.offsetWidth;
    storyImg.src = item.src;
    storyImg.alt = item.alt || item.caption || "";
    storyImg.style.objectPosition = item.position || "center 22%";
    if (!prefersReduced) storyImg.classList.add("is-kenburns");
    if (storyTag) storyTag.textContent = item.category || "Featured";
    if (storyCaption) storyCaption.textContent = item.caption || "";
    if (storyCounter) storyCounter.textContent = (storyIdx + 1) + " / " + featuredPhotos.length;
    storyElapsed = 0;
    if (storyProgress) storyProgress.style.width = "0%";
  }

  function stopStoryTimer() {
    if (storyTimer) {
      clearInterval(storyTimer);
      storyTimer = null;
    }
  }

  function startStoryTimer() {
    stopStoryTimer();
    storyLastTick = Date.now();
    storyTimer = setInterval(function () {
      if (!storyPlaying) {
        storyLastTick = Date.now();
        return;
      }
      var now = Date.now();
      storyElapsed += (now - storyLastTick) * storySpeed;
      storyLastTick = now;
      var pct = Math.min(100, (storyElapsed / BASE_SLIDE_MS) * 100);
      if (storyProgress) storyProgress.style.width = pct + "%";
      if (storyElapsed >= BASE_SLIDE_MS) {
        storyIdx = (storyIdx + 1) % featuredPhotos.length;
        renderStorySlide();
      }
    }, 80);
  }

  function openStoryMode() {
    if (!storyModal || featuredPhotos.length === 0) return;
    storyFocusRestore = document.activeElement;
    storyIdx = 0;
    storyPlaying = true;
    if (storyToggle) storyToggle.textContent = "Pause";
    storyModal.removeAttribute("hidden");
    renderStorySlide();
    startStoryTimer();
    if (storyClose) storyClose.focus();
  }

  function closeStoryMode() {
    if (!storyModal) return;
    stopStoryTimer();
    storyModal.setAttribute("hidden", "");
    if (storyFocusRestore && typeof storyFocusRestore.focus === "function") storyFocusRestore.focus();
  }

  function setupStoryMode() {
    var heroBtn = document.getElementById("hero-story-btn");
    var galBtn = document.getElementById("gallery-story-btn");
    if (heroBtn) heroBtn.addEventListener("click", openStoryMode);
    if (galBtn) galBtn.addEventListener("click", openStoryMode);
    if (!storyModal) return;

    if (storyClose) storyClose.addEventListener("click", closeStoryMode);
    if (storyPrev) {
      storyPrev.addEventListener("click", function () {
        storyIdx = (storyIdx - 1 + featuredPhotos.length) % featuredPhotos.length;
        renderStorySlide();
      });
    }
    if (storyNext) {
      storyNext.addEventListener("click", function () {
        storyIdx = (storyIdx + 1) % featuredPhotos.length;
        renderStorySlide();
      });
    }
    if (storyToggle) {
      storyToggle.addEventListener("click", function () {
        storyPlaying = !storyPlaying;
        storyToggle.textContent = storyPlaying ? "Pause" : "Play";
      });
    }
    if (storySpeedBtn) {
      var speeds = [1, 1.5, 0.75];
      var sIdx = 0;
      storySpeedBtn.addEventListener("click", function () {
        sIdx = (sIdx + 1) % speeds.length;
        storySpeed = speeds[sIdx];
        storySpeedBtn.textContent = storySpeed + "x";
      });
    }
  }

  // --------------------------------------------------------------------------
  // 9. Featured Video Moment Modal
  // --------------------------------------------------------------------------
  var videoModal = document.getElementById("video-modal");
  var videoEl = document.getElementById("anniversary-video");
  var videoPlayBtn = document.getElementById("video-play-toggle");
  var videoMuteBtn = document.getElementById("video-mute-toggle");
  var videoCloseBtn = document.getElementById("video-close");
  var videoProgress = document.getElementById("video-progress");
  var videoFocusRestore = null;

  function closeVideoModal() {
    if (!videoModal || !videoEl) return;
    videoEl.pause();
    videoModal.setAttribute("hidden", "");
    if (videoFocusRestore && typeof videoFocusRestore.focus === "function") videoFocusRestore.focus();
  }

  function setupVideoModal() {
    var openBtn = document.getElementById("video-open-btn");
    if (!openBtn || !videoModal || !videoEl) return;

    openBtn.addEventListener("click", function () {
      videoFocusRestore = document.activeElement;
      videoEl.muted = true;
      if (videoMuteBtn) videoMuteBtn.textContent = "Unmute";
      videoModal.removeAttribute("hidden");
      videoEl.play().then(function () {
        if (videoPlayBtn) videoPlayBtn.textContent = "Pause";
      }).catch(function () {
        if (videoPlayBtn) videoPlayBtn.textContent = "Play";
      });
      if (videoCloseBtn) videoCloseBtn.focus();
    });

    if (videoCloseBtn) videoCloseBtn.addEventListener("click", closeVideoModal);
    videoModal.addEventListener("click", function (ev) {
      if (ev.target === videoModal) closeVideoModal();
    });

    if (videoPlayBtn) {
      videoPlayBtn.addEventListener("click", function () {
        if (videoEl.paused) {
          videoEl.play();
          videoPlayBtn.textContent = "Pause";
        } else {
          videoEl.pause();
          videoPlayBtn.textContent = "Play";
        }
      });
    }

    if (videoMuteBtn) {
      videoMuteBtn.addEventListener("click", function () {
        videoEl.muted = !videoEl.muted;
        videoMuteBtn.textContent = videoEl.muted ? "Unmute" : "Mute";
      });
    }

    videoEl.addEventListener("timeupdate", function () {
      if (!videoProgress || !videoEl.duration) return;
      videoProgress.style.width = ((videoEl.currentTime / videoEl.duration) * 100) + "%";
    });
    videoEl.addEventListener("ended", function () {
      if (videoPlayBtn) videoPlayBtn.textContent = "Replay";
    });
  }

  // --------------------------------------------------------------------------
  // 10. Celebration Button + Global Keyboard + Mobile Nav Tracking
  // --------------------------------------------------------------------------
  function setupCelebrateButton() {
    var btn = document.getElementById("toast-button");
    var btnLabel = document.getElementById("toast-button-label");
    var blessing = document.getElementById("blessing-box");
    if (!btn || !blessing) return;

    btn.addEventListener("click", function () {
      var rect = btn.getBoundingClientRect();
      triggerCelebrationBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, true);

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
  }

  function setupBottomNavTracking() {
    var nav = document.getElementById("bottom-nav");
    if (!nav || !("IntersectionObserver" in window)) return;
    var items = nav.querySelectorAll(".bottom-nav__item");
    var targets = ["hero", "letter", "shuffle", "gallery"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        items.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("data-nav") === id);
        });
      });
    }, { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 });

    targets.forEach(function (t) { observer.observe(t); });
  }

  // --------------------------------------------------------------------------
  // 11. Secret Typed Cheat Code ("family") -> Private Moments Vault
  // --------------------------------------------------------------------------
  var vaultModal = document.getElementById("vault-modal");
  var vaultGrid = document.getElementById("vault-grid");
  var vaultCloseBtn = document.getElementById("vault-close");
  var vaultFocusRestore = null;

  var PRIVATE_VAULT = [
    {
      src: "./assets/vault/secret-01.jpg",
      category: "Private Moment",
      caption: "Quietly leaning in together",
      alt: "Close-up selfie of Mom resting her head on Dad's shoulder"
    },
    {
      src: "./assets/vault/secret-02.jpg",
      category: "Private Moment",
      caption: "Cozy evening on the couch",
      alt: "Warm evening selfie of Mom and Dad resting together at home"
    },
    {
      src: "./assets/vault/secret-03.jpg",
      category: "Private Moment",
      caption: "Sharing a sweet bite together",
      alt: "Dad playfully feeding Mom a sweet bite in the living room"
    }
  ];

  function openVault() {
    if (!vaultModal || !vaultGrid) return;
    vaultFocusRestore = document.activeElement;
    vaultGrid.innerHTML = "";
    PRIVATE_VAULT.forEach(function (item, idx) {
      var btn = document.createElement("button");
      btn.className = "vault-card";
      btn.type = "button";
      btn.setAttribute("data-vidx", String(idx));

      var media = document.createElement("div");
      media.className = "vault-card__media";
      var img = document.createElement("img");
      img.className = "vault-card__img";
      img.src = item.src;
      img.alt = item.alt;
      img.decoding = "async";

      var cap = document.createElement("p");
      cap.className = "vault-card__caption";
      cap.textContent = item.caption;

      media.appendChild(img);
      btn.appendChild(media);
      btn.appendChild(cap);
      vaultGrid.appendChild(btn);
    });

    vaultModal.removeAttribute("hidden");
    if (vaultCloseBtn) vaultCloseBtn.focus();
    triggerCelebrationBurst(window.innerWidth / 2, window.innerHeight * 0.45, true);
  }

  function closeVault() {
    if (!vaultModal || !vaultGrid) return;
    vaultModal.setAttribute("hidden", "");
    vaultGrid.innerHTML = "";
    if (vaultFocusRestore && typeof vaultFocusRestore.focus === "function") vaultFocusRestore.focus();
  }

  function setupSecretVault() {
    if (!vaultModal || !vaultGrid) return;

    var keyBuffer = "";
    var SECRET = "family";

    document.addEventListener("keydown", function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (ev.target && ev.target.isContentEditable)) return;

      if (ev.key && ev.key.length === 1 && /[a-z]/i.test(ev.key)) {
        keyBuffer = (keyBuffer + ev.key.toLowerCase()).slice(-SECRET.length);
        if (keyBuffer === SECRET) {
          keyBuffer = "";
          openVault();
        }
      }
    });

    vaultGrid.addEventListener("click", function (ev) {
      var card = ev.target.closest(".vault-card");
      if (!card) return;
      var idx = Number(card.getAttribute("data-vidx"));
      openLightbox(PRIVATE_VAULT, idx);
    });

    if (vaultCloseBtn) vaultCloseBtn.addEventListener("click", closeVault);
    vaultModal.addEventListener("click", function (ev) {
      if (ev.target === vaultModal) closeVault();
    });
  }

  function setupGlobalKeyboard() {
    document.addEventListener("keydown", function (ev) {
      if (lbModal && !lbModal.hasAttribute("hidden")) {
        if (ev.key === "Escape") closeLightbox();
        else if (ev.key === "ArrowLeft") stepLightbox(-1);
        else if (ev.key === "ArrowRight") stepLightbox(1);
      } else if (vaultModal && !vaultModal.hasAttribute("hidden")) {
        if (ev.key === "Escape") closeVault();
      } else if (storyModal && !storyModal.hasAttribute("hidden")) {
        if (ev.key === "Escape") closeStoryMode();
        else if (ev.key === "ArrowLeft") {
          storyIdx = (storyIdx - 1 + featuredPhotos.length) % featuredPhotos.length;
          renderStorySlide();
        } else if (ev.key === "ArrowRight") {
          storyIdx = (storyIdx + 1) % featuredPhotos.length;
          renderStorySlide();
        } else if (ev.key === " ") {
          ev.preventDefault();
          if (storyToggle) storyToggle.click();
        }
      } else if (videoModal && !videoModal.hasAttribute("hidden")) {
        if (ev.key === "Escape") closeVideoModal();
      }
    });
  }

  hydrateContent();
  setupLiveCounter();
  setupEnvelope();
  setupShuffle();
  setupGallery();
  setupLightbox();
  setupStoryMode();
  setupVideoModal();
  setupCelebrateButton();
  setupBottomNavTracking();
  setupSecretVault();
  setupGlobalKeyboard();
  window.addEventListener("resize", resizeCanvas);

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      document.documentElement.classList.add("is-ready");
    });
  });
})();
