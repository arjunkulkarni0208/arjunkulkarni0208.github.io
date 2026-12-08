(() => {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------------------------------------------------------
  // 1. WEB AUDIO SYNTH ENGINE (UI Clicks, Crab Chirps & BeatBot)
  // ---------------------------------------------------------
  let audioCtx = null;
  let fxEnabled = true;

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playUiTick(freq = 640, dur = 0.035) {
    if (!fxEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + dur);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.005);
  }

  function playCrabChirp() {
    if (!fxEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [720, 980, 840].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      gain.gain.setValueAtTime(0.05, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.04);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.045);
    });
  }

  const fxBtn = document.getElementById("fxToggle");
  if (fxBtn) {
    fxBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      fxEnabled = !fxEnabled;
      fxBtn.textContent = fxEnabled ? "🔊 FX" : "🔇 FX";
      if (fxEnabled) playUiTick(880, 0.05);
    });
  }

  // ---------------------------------------------------------
  // 2. MOBILE-FRIENDLY NAV DRAWER & FOOTER YEAR
  // ---------------------------------------------------------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    function closeNav() {
      mainNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }

    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close menu when tapping outside, pressing Escape, or tapping a nav link
    document.addEventListener("click", (e) => {
      if (mainNav.classList.contains("open") && !mainNav.contains(e.target) && !navToggle.contains(e.target)) {
        closeNav();
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });
  }

  // ---------------------------------------------------------
  // 3. TOP-BAR CRAB BOT (FOLLOWS CURSOR / TOUCH X + LEGS + EYES)
  // ---------------------------------------------------------
  const crab = document.getElementById("crabBot");
  const crabBubble = document.getElementById("crabBubble");
  const coordReadout = document.getElementById("coordReadout");
  let mouseX = window.innerWidth * 0.5;
  let mouseY = 80;
  let crabX = window.innerWidth * 0.5;
  let bubbleTimer = null;

  const crabQuips = [
    "*snip snip* 🦀",
    "MIT Tech Team // Robocon!",
    "Tracking X-coord...",
    "01000011 01010010 01000001 01000010",
    "Beep boop! Keep exploring!"
  ];
  let quipIdx = 0;

  if (crab) {
    crab.addEventListener("click", (e) => {
      e.stopPropagation();
      playCrabChirp();
      crab.classList.add("snipping");
      setTimeout(() => crab.classList.remove("snipping"), 220);

      if (crabBubble) {
        crabBubble.textContent = crabQuips[quipIdx % crabQuips.length];
        quipIdx++;
        crabBubble.classList.add("visible");
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => crabBubble.classList.remove("visible"), 1900);
      }
    });
  }

  // Track touch X on mobile so the Crab Bot crawls toward finger taps/swipes too!
  window.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches && e.touches[0]) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );

  // ---------------------------------------------------------
  // 4. CUSTOM CURSOR RING (DESKTOP) + CARD SPOTLIGHT + TELEMETRY
  // ---------------------------------------------------------
  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  if (isFinePointer) {
    document.body.appendChild(ring);
  }
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (isFinePointer) ring.classList.add("ready");

    if (coordReadout) {
      const px = String(Math.round(mouseX)).padStart(4, "0");
      const py = String(Math.round(mouseY)).padStart(4, "0");
      coordReadout.textContent = `X:${px} Y:${py}`;
    }

    if (isFinePointer) {
      const interactive = e.target.closest(
        "a, button, input, textarea, .project-box, .reactive-card, #crabBot, #beatbot"
      );
      ring.classList.toggle("hovering", Boolean(interactive));
    }
  });

  document.querySelectorAll(".reactive-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // Subtle hover tick on homepage project boxes (desktop)
  if (isFinePointer) {
    document.querySelectorAll(".project-box").forEach((box) => {
      box.addEventListener("mouseenter", () => playUiTick(520, 0.025));
    });
  }

  // Smooth animation loop for Crab Bot & Cursor Ring
  const crabPupilL = document.getElementById("crabPupilL");
  const crabPupilR = document.getElementById("crabPupilR");
  const crabLegsA = document.getElementById("crabLegsA");
  const crabLegsB = document.getElementById("crabLegsB");

  function animateLoop() {
    const margin = window.innerWidth < 520 ? 36 : 48;
    const clampedTargetX = Math.max(margin, Math.min(window.innerWidth - margin, mouseX));
    const dx = clampedTargetX - crabX;
    crabX += dx * 0.12;

    if (crab) {
      const tilt = Math.max(-9, Math.min(9, dx * 0.14));
      crab.style.left = `${crabX}px`;
      crab.style.transform = `translateX(-50%) rotate(${tilt.toFixed(2)}deg)`;

      const speed = Math.min(1, Math.abs(dx) / 8);
      const stride = Math.sin(crabX * 0.28) * 3.2 * speed;
      if (crabLegsA && crabLegsB) {
        crabLegsA.setAttribute("transform", `translate(0, ${stride.toFixed(2)})`);
        crabLegsB.setAttribute("transform", `translate(0, ${(-stride).toFixed(2)})`);
      }

      if (crabPupilL && crabPupilR) {
        const rect = crab.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + 12;
        const ex = Math.max(-2, Math.min(2, (mouseX - cx) / 90));
        const ey = Math.max(-1.5, Math.min(2, (mouseY - cy) / 90));
        crabPupilL.setAttribute("cx", (27 + ex).toFixed(2));
        crabPupilL.setAttribute("cy", (8 + ey).toFixed(2));
        crabPupilR.setAttribute("cx", (41 + ex).toFixed(2));
        crabPupilR.setAttribute("cy", (8 + ey).toFixed(2));
      }

      if (crabBubble) {
        const safeBubbleX = Math.max(95, Math.min(window.innerWidth - 95, crabX));
        crabBubble.style.left = `${safeBubbleX}px`;
      }
    }

    if (isFinePointer) {
      ringX += (mouseX - ringX) * 0.32;
      ringY += (mouseY - ringY) * 0.32;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
    }

    requestAnimationFrame(animateLoop);
  }
  requestAnimationFrame(animateLoop);

  // ---------------------------------------------------------
  // 5. DYNAMIC CLICK / TAP SPARK BURSTS + SOUND
  // ---------------------------------------------------------
  const sparkColors = ["#ff6b4a", "#06d6a0", "#ffd166", "#38bdf8"];

  window.addEventListener("pointerdown", (e) => {
    if (isFinePointer) ring.classList.add("clicking");
    playUiTick(700, 0.03);

    for (let i = 0; i < 6; i++) {
      const spark = document.createElement("span");
      spark.className = "click-spark";
      const angle = (Math.PI * 2 * i) / 6 + (Math.random() * 0.5 - 0.25);
      const dist = 16 + Math.random() * 16;
      spark.style.left = `${e.clientX}px`;
      spark.style.top = `${e.clientY}px`;
      spark.style.background = sparkColors[i % sparkColors.length];
      spark.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      spark.style.setProperty("--dy", `${(Math.sin(angle) * dist).toFixed(1)}px`);
      spark.style.setProperty("--rot", `${Math.round(Math.random() * 140 - 70)}deg`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 460);
    }
  });

  window.addEventListener("pointerup", () => {
    if (isFinePointer) ring.classList.remove("clicking");
  });

  // ---------------------------------------------------------
  // 6. HOMEPAGE BEATBOT LO-FI SYNTH DECK
  // ---------------------------------------------------------
  const beatbot = document.getElementById("beatbot");
  const deckStatus = document.getElementById("deckStatus");
  const grooveBtn = document.getElementById("grooveBtn");
  const bbEyeL = document.getElementById("bbEyeL");
  const bbEyeR = document.getElementById("bbEyeR");

  if (beatbot) {
    if (!isFinePointer && deckStatus) {
      deckStatus.textContent = "READY • TAP A PAD";
    }

    window.addEventListener("pointermove", (e) => {
      if (!bbEyeL || !bbEyeR) return;
      const rect = beatbot.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.42;
      const ox = Math.max(-4.5, Math.min(4.5, (e.clientX - cx) / 50));
      const oy = Math.max(-3.5, Math.min(3.5, (e.clientY - cy) / 50));
      bbEyeL.setAttribute("cx", (84 + ox).toFixed(2));
      bbEyeL.setAttribute("cy", (67 + oy).toFixed(2));
      bbEyeR.setAttribute("cx", (126 + ox).toFixed(2));
      bbEyeR.setAttribute("cy", (67 + oy).toFixed(2));
    });

    function bounceBot(label) {
      if (deckStatus) deckStatus.textContent = `SYNTH :: ${label.toUpperCase()}`;
      beatbot.classList.add("bounce");
      setTimeout(() => beatbot.classList.remove("bounce"), 115);
    }

    function playSynthPad(type) {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      bounceBot(type);

      const padEl = document.querySelector(`.pad[data-sound="${type}"]`);
      if (padEl) {
        padEl.classList.add("hit");
        setTimeout(() => padEl.classList.remove("hit"), 120);
      }

      if (type === "kick") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.15);
        gain.gain.setValueAtTime(0.55, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.17);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === "snare") {
        const buf = ctx.createBuffer(1, ctx.sampleRate * 0.11, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
        }
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buf;
        gain.gain.value = 0.26;
        src.connect(gain).connect(ctx.destination);
        src.start(now);
      } else if (type === "chord") {
        [261.63, 329.63, 392.0, 493.88].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.085, now);
          gain.gain.exponentialRampToValueAtTime(0.004, now + 0.36);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.38);
        });
      } else if (type === "beep") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.setValueAtTime(810, now + 0.055);
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.004, now + 0.14);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    }

    document.querySelectorAll(".pad").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        playSynthPad(btn.dataset.sound);
      });
    });

    beatbot.addEventListener("click", (e) => {
      e.stopPropagation();
      playSynthPad("beep");
    });

    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      const keyMap = { "1": "kick", "2": "snare", "3": "chord", "4": "beep" };
      if (keyMap[e.key]) playSynthPad(keyMap[e.key]);
    });

    if (grooveBtn) {
      let loopId = null;
      let step = 0;
      const pattern = ["kick", "chord", "snare", "beep", "kick", null, "snare", "chord"];
      grooveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (loopId) {
          clearInterval(loopId);
          loopId = null;
          grooveBtn.classList.remove("playing");
          grooveBtn.textContent = "▶ Play Lo-Fi Groove";
          if (deckStatus) deckStatus.textContent = "PAUSED";
          return;
        }
        grooveBtn.classList.add("playing");
        grooveBtn.textContent = "■ Stop Lo-Fi Groove";
        loopId = setInterval(() => {
          const sound = pattern[step % pattern.length];
          if (sound) playSynthPad(sound);
          step++;
        }, 240);
      });
    }
  }

  // ---------------------------------------------------------
  // 7. PROJECTS PAGE FILTERING & HASH HIGHLIGHTING
  // ---------------------------------------------------------
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card[data-category]");

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        projectCards.forEach((card) => {
          const cats = card.dataset.category.split(" ");
          card.style.display = cat === "all" || cats.includes(cat) ? "flex" : "none";
        });
      });
    });
  }

  function highlightHashTarget() {
    if (!window.location.hash) return;
    const target = document.querySelector(window.location.hash);
    if (target && target.classList.contains("project-card")) {
      document.querySelectorAll(".project-card.highlighted").forEach((c) => c.classList.remove("highlighted"));
      target.classList.add("highlighted");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
  highlightHashTarget();
  window.addEventListener("hashchange", highlightHashTarget);
})();
