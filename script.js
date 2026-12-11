/* Aditya Gupta — portfolio interactions */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- nav scrolled state + scroll progress ---------- */
  const nav = document.getElementById("nav");
  const progress = document.getElementById("progress");
  const heroWord = document.querySelector(".hero-word");
  const doc = document.documentElement;

  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    nav.classList.toggle("scrolled", y > 24);

    // Gentle parallax on the giant hero word as the page leaves the hero.
    if (!reduceMotion && heroWord && y < window.innerHeight * 1.4) {
      heroWord.style.translate = `0 ${(y * 0.16).toFixed(1)}px`;
    }

    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (y / max) * 100 : 0;
    progress.style.width = pct + "%";
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");

  const setMenu = (open) => {
    menuBtn.classList.toggle("open", open);
    navLinks.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };

  menuBtn.addEventListener("click", () => {
    setMenu(!navLinks.classList.contains("open"));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("click", (e) => {
    if (!navLinks.classList.contains("open")) return;
    if (!navLinks.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- counters ---------- */
  const counters = document.querySelectorAll("[data-count]");

  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    const formatter = new Intl.NumberFormat("en-US");

    if (reduceMotion) {
      el.textContent = formatter.format(target) + suffix;
      return;
    }

    const duration = 1500;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = formatter.format(Math.round(target * eased)) + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = formatter.format(target) + suffix;
    };

    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => counterObserver.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- active nav link ---------- */
  const sections = ["about", "skills", "work", "projects", "certs"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const linkFor = (id) => navLinks.querySelector(`a[href="#${id}"]`);

  if ("IntersectionObserver" in window && sections.length) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.querySelectorAll("a").forEach((a) => a.classList.remove("active"));
          const link = linkFor(entry.target.id);
          if (link) link.classList.add("active");
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => activeObserver.observe(section));
  }

  /* ---------- cursor glow ---------- */
  const glow = document.getElementById("cursorGlow");
  if (glow && finePointer && !reduceMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let raf = null;

    const render = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.transform = `translate3d(${currentX - 260}px, ${currentY - 260}px, 0)`;
      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        raf = requestAnimationFrame(render);
      } else {
        raf = null;
      }
    };

    window.addEventListener("pointermove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      glow.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(render);
    });

    document.addEventListener("pointerleave", () => {
      glow.style.opacity = "0";
    });
  }

  /* ---------- tilt on terminal ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-2px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0)";
      });
    });
  }

  /* ---------- skill card cursor light ---------- */
  if (finePointer) {
    document.querySelectorAll(".skill-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ============================================================
     Particle field factory (intro + hero)
     ============================================================ */
  const particlePalette = [
    "#ff3b30", "#ff5a50", "#ff8c42", "#ff6b62",
    "#e74c3c", "#c0392b", "#962f25", "#7d2a27"
  ];

  // Figma-confetti palette — matches the multicolor triangles in the intro
  const confettiPalette = [
    "#ff3b30", "#ffd166", "#ff8fa3", "#a78bfa",
    "#38bdf8", "#4ade80", "#ffffff", "#ff7a18"
  ];

  function makeParticleField(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const count = opts.count || 80;
    const spread = opts.spread || 0.42;
    const flatten = opts.flatten || 0.9;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles = [];

    let w = 0;
    let h = 0;
    let raf = null;
    let running = false;
    let last = 0;
    let burstAt = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    const rand = (a, b) => a + Math.random() * (b - a);

    const build = () => {
      const palette = opts.palette || particlePalette;
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          angle: Math.random() * Math.PI * 2,
          rf: 0.18 + Math.pow(Math.random(), 1.35) * 0.82,
          speed: rand(0.00006, 0.00026) * (Math.random() < 0.5 ? 1 : -1),
          size: rand(1.4, opts.big ? 5.2 : 3.6),
          color: palette[i % palette.length],
          shape: Math.random() < 0.72 ? "tri" : "dot",
          spin: Math.random() * Math.PI * 2,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: rand(0.0004, 0.0012),
          alpha: rand(opts.alphaMin ?? 0.35, opts.alphaMax ?? 0.9)
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const center = () => {
      if (opts.center) return opts.center(w, h);
      return { x: w / 2, y: h / 2 };
    };

    const drawTriangle = (x, y, size, rotation, color, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.78, size * 0.62);
      ctx.lineTo(-size * 0.78, size * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawGlow = (cx, cy) => {
      const radius = Math.min(w, h) * (opts.glowScale || 0.42);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, "rgba(255, 59, 48, 0.20)");
      g.addColorStop(0.35, "rgba(255, 80, 55, 0.09)");
      g.addColorStop(1, "rgba(255, 80, 55, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    };

    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(now - last, 40);
      last = now;
      ctx.clearRect(0, 0, w, h);

      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;

      const c = center();
      const cx = c.x + px;
      const cy = c.y + py;

      if (opts.glow !== false) drawGlow(cx, cy);

      const elapsed = now - burstAt;
      if (elapsed > 0) {
        const progress = Math.min(elapsed / (opts.burstMs || 950), 1);
        const burst = 1 - Math.pow(1 - progress, 3);

        for (const p of particles) {
          p.angle += p.speed * dt;
          p.wobble += p.wobbleSpeed * dt;
          const rr =
            Math.min(w, h) * spread * p.rf * burst *
            (1 + 0.035 * Math.sin(p.wobble));
          const x = cx + Math.cos(p.angle) * rr;
          const y = cy + Math.sin(p.angle) * rr * flatten;

          if (p.shape === "tri") {
            drawTriangle(x, y, p.size, p.angle + Math.PI / 2 + p.spin, p.color, p.alpha);
          } else {
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(x, y, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      raf = requestAnimationFrame(frame);
    };

    resize();
    build();

    return {
      start() {
        if (running) return;
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      },
      stop() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = null;
      },
      reset(delay = 0) {
        resize();
        build();
        burstAt = performance.now() + delay;
        px = py = tx = ty = 0;
      },
      setParallax(x, y) {
        tx = x;
        ty = y;
      }
    };
  }

  /* ============================================================
     Cinematic intro
     ============================================================ */
  const intro = document.getElementById("intro");
  const introLabel = document.getElementById("introLabel");
  const introSkip = document.getElementById("introSkip");
  const replayIntro = document.getElementById("replayIntro");

  let introField = null;
  let introTimers = [];
  let introFinished = false;

  const pageRegions = [
    document.getElementById("nav"),
    document.querySelector("main"),
    document.querySelector(".footer")
  ].filter(Boolean);

  const setPageInert = (value) => {
    pageRegions.forEach((el) => {
      try { el.inert = value; } catch (e) { /* no-op */ }
    });
  };

  const clearIntroTimers = () => {
    introTimers.forEach(clearTimeout);
    introTimers = [];
  };

  // Scroll-driven intro — wheel, swipe or keyboard scrubs the sequence,
  // and the page only opens once the scroll reaches the end.
  const introMeterFill = document.getElementById("introMeterFill");
  let introProgress = 0;
  let introTarget = 0;
  let introRaf = null;
  let introLastTime = 0;
  let introTouchY = null;
  let introArmed = false;

  const introTravel = () => (window.innerWidth < 640 ? 460 : 620);

  const renderIntroProgress = (value) => {
    if (!intro || introFinished) return;

    introProgress = Math.max(0, Math.min(1, value));
    const wasOrb = intro.classList.contains("stage-orb");
    intro.classList.toggle("has-scrolled", introProgress > 0.02);
    intro.classList.toggle("stage-orb", introProgress >= 0.16);
    intro.classList.toggle("stage-wire", introProgress >= 0.36);

    if (!wasOrb && introProgress >= 0.16 && introField) introField.reset(80);

    if (introMeterFill) introMeterFill.style.width = `${(introProgress * 100).toFixed(2)}%`;

    if (introLabel) {
      let label = "initialising";
      if (introProgress >= 0.72) label = "finalizing";
      else if (introProgress >= 0.54) label = "connecting modules";
      else if (introProgress >= 0.36) label = "assembling interface";
      else if (introProgress >= 0.16) label = "AG · cyber security";
      if (introLabel.textContent !== label) introLabel.textContent = label;
    }

    if (introProgress >= 1) endIntro();
  };

  const stopIntroLoop = () => {
    if (introRaf) cancelAnimationFrame(introRaf);
    introRaf = null;
    introLastTime = 0;
  };

  // Ease the rendered progress toward the scroll target every frame so the
  // intro glides instead of jumping between wheel events.
  const stepIntro = (now) => {
    if (!introArmed || introFinished) {
      introRaf = null;
      return;
    }
    if (!introLastTime) introLastTime = now;

    const dt = Math.min(now - introLastTime, 50);
    introLastTime = now;
    const ease = 1 - Math.exp(-dt / 95);

    introProgress += (introTarget - introProgress) * ease;

    if (Math.abs(introTarget - introProgress) < 0.0004) {
      introProgress = introTarget;
      renderIntroProgress(introProgress);
      introRaf = null;
      introLastTime = 0;
      return;
    }

    renderIntroProgress(introProgress);

    if (introFinished) return;
    introRaf = requestAnimationFrame(stepIntro);
  };

  const startIntroLoop = () => {
    if (introRaf || introFinished) return;
    introLastTime = 0;
    introRaf = requestAnimationFrame(stepIntro);
  };

  const setIntroTarget = (value) => {
    introTarget = Math.max(0, Math.min(1, value));
    startIntroLoop();
  };

  const introWheel = (event) => {
    if (introFinished) return;
    const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    const delta = event.deltaMode === 1 ? raw * 16 : event.deltaMode === 2 ? raw * window.innerHeight : raw;
    if (!delta) return;
    event.preventDefault();
    const step = Math.min(Math.abs(delta), 120) / introTravel();
    setIntroTarget(introTarget + Math.sign(delta) * step);
  };

  const introTouchStart = (event) => {
    if (event.target instanceof Element && event.target.closest("button, a")) return;
    if (!event.touches.length) return;
    introTouchY = event.touches[0].clientY;
  };

  const introTouchMove = (event) => {
    if (introTouchY == null || !event.touches.length) return;
    if (event.target instanceof Element && event.target.closest("button, a")) return;
    event.preventDefault();
    const y = event.touches[0].clientY;
    const dy = (introTouchY - y) / introTravel();
    introTouchY = y;
    setIntroTarget(introTarget + dy * 1.15);
  };

  const introKey = (event) => {
    if (introFinished) return;
    if (event.target instanceof Element && event.target.closest("button, a, input, textarea, select")) return;

    if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      setIntroTarget(introTarget + 0.14);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      setIntroTarget(introTarget - 0.1);
    } else if (event.key === "End") {
      event.preventDefault();
      setIntroTarget(1);
    }
  };

  const disarmIntroScroll = () => {
    if (!introArmed) return;
    window.removeEventListener("wheel", introWheel);
    window.removeEventListener("touchstart", introTouchStart);
    window.removeEventListener("touchmove", introTouchMove);
    window.removeEventListener("keydown", introKey);
    stopIntroLoop();
    introTouchY = null;
    introArmed = false;
  };

  const armIntroScroll = () => {
    disarmIntroScroll();
    introArmed = true;
    window.addEventListener("wheel", introWheel, { passive: false });
    window.addEventListener("touchstart", introTouchStart, { passive: true });
    window.addEventListener("touchmove", introTouchMove, { passive: false });
    window.addEventListener("keydown", introKey);
  };

  const endIntro = (instant = false) => {
    if (!intro || introFinished) return;
    introFinished = true;
    clearIntroTimers();
    disarmIntroScroll();
    intro.classList.add("done");
    if (introMeterFill) introMeterFill.style.width = "100%";
    if (introField) introField.stop();

    const finish = () => {
      intro.style.display = "none";
      intro.setAttribute("aria-hidden", "true");
      document.body.classList.remove("intro-active");
      document.body.classList.add("page-enter");
      setPageInert(false);
      window.scrollTo(0, 0);
      try { history.scrollRestoration = "auto"; } catch (e) { /* no-op */ }
      try { sessionStorage.setItem("ag_intro_seen", "1"); } catch (e) { /* no-op */ }
    };

    if (instant) finish();
    else setTimeout(finish, 1000);
  };

  const playIntro = () => {
    if (!intro || reduceMotion) return;

    clearIntroTimers();
    introFinished = false;
    introProgress = 0;
    introTarget = 0;
    stopIntroLoop();
    intro.style.display = "";
    intro.classList.remove("done", "stage-orb", "stage-wire", "has-scrolled");
    intro.setAttribute("aria-hidden", "false");
    document.body.classList.remove("page-enter");
    document.body.classList.add("intro-active");
    setPageInert(true);

    if (window.location.hash) {
      try { history.replaceState(null, "", window.location.pathname + window.location.search); } catch (e) { /* no-op */ }
    }
    try { history.scrollRestoration = "manual"; } catch (e) { /* no-op */ }
    window.scrollTo(0, 0);

    if (introLabel) introLabel.textContent = "initialising";
    renderIntroProgress(0);

    if (!introField) {
      introField = makeParticleField(document.getElementById("introCanvas"), {
        count: window.innerWidth < 640 ? 110 : 170,
        spread: 0.37,
        flatten: 0.9,
        glowScale: 0.26,
        burstMs: 1050,
        big: true,
        alphaMin: 0.5,
        alphaMax: 1,
        palette: confettiPalette
      });
    }

    if (introField) {
      introField.reset(220);
      introField.start();
    }

    // Nothing advances on a timer — the visitor scrolls through the sequence:
    // spinner → AG orb + confetti → wireframes + marquee → finalizing → page opens.
    armIntroScroll();
  };

  if (intro) {
    // Always play intro on fresh page load for fine pointer unless reduced motion
    if (reduceMotion) {
      intro.style.display = "none";
      intro.setAttribute("aria-hidden", "true");
    } else {
      // Clear any previously seen flag to allow re-play
      try { sessionStorage.removeItem("ag_intro_seen"); } catch (e) { /* no-op */ }
      // Also play if never seen OR if using cursor (fine pointer)
      if (!sessionStorage.getItem("ag_intro_seen")) {
        playIntro();
      } else {
        // If previously seen but cursor is being used, still play for better UX
        if (finePointer) {
          try { sessionStorage.removeItem("ag_intro_seen"); } catch (e) { /* no-op */ }
          playIntro();
        }
      }
    }

    if (introSkip) introSkip.addEventListener("click", () => endIntro());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") endIntro();
    });
  }

  if (replayIntro) {
    replayIntro.addEventListener("click", () => {
      try { sessionStorage.removeItem("ag_intro_seen"); } catch (e) { /* no-op */ }
      window.scrollTo(0, 0);
      if (reduceMotion) return;
      playIntro();
    });
  }

  /* ============================================================
     Hero particle orb
     ============================================================ */
  const heroCanvas = document.getElementById("heroCanvas");
  let heroField = null;

  if (heroCanvas && !reduceMotion) {
    heroField = makeParticleField(heroCanvas, {
      count: window.innerWidth < 640 ? 46 : 104,
      spread: 0.42,
      flatten: 0.86,
      glowScale: 0.34,
      burstMs: 1400,
      alphaMin: 0.22,
      alphaMax: 0.65,
      center: (w, h) => {
        const mobile = w < 920;
        return {
          x: w * (mobile ? 0.5 : 0.76),
          y: h * (mobile ? 0.4 : 0.46)
        };
      }
    });

    if (heroField) {
      heroField.reset(-5000);
      heroField.start();
    }

    if (finePointer) {
      window.addEventListener("pointermove", (e) => {
        if (!heroField) return;
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        heroField.setParallax(nx * 16, ny * 10);
      }, { passive: true });
    }
  }

  /* ============================================================
     Interactive terminal
     ============================================================ */
  const terminal = document.getElementById("terminal");
  const termForm = document.getElementById("termForm");
  const termInput = document.getElementById("termInput");
  const termOutput = document.getElementById("termOutput");

  if (terminal && termForm && termInput && termOutput) {
    const links = {
      github: "https://github.com/hackeradityagupta",
      linkedin: "https://www.linkedin.com/in/aditya-gupta-b47b1431b/",
      x: "https://x.com/AdityaG51227057",
      thm: "https://tryhackme.com/p/AadityaGupta",
      email: "mailto:adityaggupta0976@gmail.com",
      resume: "assets/Aditya_Gupta_Resume.pdf"
    };

    const openTargets = {
      github: { label: "GitHub", url: links.github },
      linkedin: { label: "LinkedIn", url: links.linkedin },
      x: { label: "X / Twitter", url: links.x },
      thm: { label: "TryHackMe", url: links.thm },
      resume: { label: "résumé.pdf", url: links.resume },
      email: { label: "email", url: links.email }
    };

    const history = [];
    let historyIndex = 0;
    let draft = "";

    const scrollTerm = () => {
      termOutput.scrollTop = termOutput.scrollHeight;
    };

    const addLine = (text, className = "") => {
      const p = document.createElement("p");
      if (className) p.className = className;
      p.textContent = text;
      termOutput.appendChild(p);
      scrollTerm();
      return p;
    };

    const addCommand = (text) => {
      const p = document.createElement("p");
      const prompt = document.createElement("span");
      prompt.className = "prompt";
      prompt.textContent = "$";
      p.append(prompt, document.createTextNode(` ${text}`));
      termOutput.appendChild(p);
      scrollTerm();
    };

    const addGap = () => {
      const p = document.createElement("p");
      p.className = "term-gap";
      termOutput.appendChild(p);
    };

    const addKeyValue = (key, value) => {
      const p = document.createElement("p");
      p.className = "out";
      const k = document.createElement("span");
      k.className = "term-key";
      k.textContent = key;
      p.append(k, document.createTextNode(` ${value}`));
      termOutput.appendChild(p);
      scrollTerm();
    };

    const addLinkLine = (label, href) => {
      const p = document.createElement("p");
      p.className = "out";
      const a = document.createElement("a");
      a.className = "term-link";
      a.href = href;
      a.textContent = label;
      if (/^https?:/.test(href)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      p.appendChild(a);
      termOutput.appendChild(p);
      scrollTerm();
    };

    const fail = (message) => addLine(message, "term-error");

    const openUrl = (href) => {
      if (href.startsWith("mailto:")) {
        window.location.href = href;
        return;
      }
      window.open(href, "_blank", "noopener,noreferrer");
    };

    const commands = {
      help() {
        addLine("available commands", "term-heading");
        addLine("whoami    about     skills", "out term-commands");
        addLine("projects  certs     experience", "out term-commands");
        addLine("stats     profiles  contact", "out term-commands");
        addLine("resume    ls        cat", "out term-commands");
        addLine("open <site>  clear  help", "out term-commands");
        addGap();
        addLine('try: "cat role.txt" · "open github" · "profiles"', "term-tip");
        addLine("history: ↑/↓ · Tab complete · Ctrl+L clear", "term-tip");
      },

      whoami() {
        addLine("aditya_gupta", "out");
        addLine("Aditya Gupta · Cyber Security Student", "out");
        addLine("B.Tech CSE (Cyber Security) · Parul Institute of Technology", "out");
        addLine("Surat, Gujarat, India · open_to_work", "out");
      },

      about() {
        addLine(
          "Cyber security undergraduate focused on vulnerability assessment, web app penetration testing and security operations. I like engagements end-to-end — scoped, documented and reported, not just stopping at the exploit.",
          "out"
        );
        addLine(
          "Currently sharpening SIEM triage, threat detection and malware analysis while building detection-focused Python tooling.",
          "out"
        );
      },

      skills() {
        addKeyValue("security", "VAPT · web pentesting · auditing");
        addKeyValue("blue team", "SIEM · phishing · log analysis");
        addKeyValue("tooling", "Nmap · Burp Suite · Wireshark · Splunk");
        addKeyValue("code", "Python · SQL · Bash · Scapy · Git");
        addKeyValue("systems", "Linux · Windows · networking · hardening");
        addKeyValue("method", "recon → enumerate → exploit → detect → report");
      },

      projects() {
        addLinkLine("01  Intrusion Detection System — Python/Scapy monitor ↗", "https://github.com/hackeradityagupta/Intrusion-Detection-System-IDS-");
        addLinkLine("02  Secure File Encryption — symmetric crypto ↗", "https://github.com/hackeradityagupta/Secure-File-Encryption-Decryption");
        addLinkLine("03  Firewall — rule-based packet filter ↗", "https://github.com/hackeradityagupta/firewall");
        addLinkLine("04  Password Checker — strength audit ↗", "https://github.com/hackeradityagupta/Password_Strength_Checker");
        addGap();
        addLinkLine("more repositories ↗", "https://github.com/hackeradityagupta?tab=repositories");
      },

      certs() {
        addKeyValue("SOC L1", "TryHackMe · 65+ hours");
        addKeyValue("JRPT", "Jr Penetration Tester · TryHackMe");
        addKeyValue("Cisco", "Introduction to Cybersecurity + Pen Testing");
        addKeyValue("AWS", "Cloud Foundations · AWS Academy");
        addKeyValue("NPTEL", "Cryptography & Network Security");
        addKeyValue("workshop", "Ethical Hacking · IIT Bombay × Craw");
        addKeyValue("Forage", "Microsoft Mastercard + Deloitte sims");
        addKeyValue("offensive", "Pen Testing Fundamentals · Cyber Defense Unit");
        addKeyValue("Microsoft", "AI Skills Fest 2026 badge");
        addKeyValue("community", "null Vadodara · Certificate of Appreciation");
        addKeyValue("drone", "UAS / Drone Tech · MeitY · C-DAC");
      },

      experience() {
        addKeyValue("Jun–Sep 25", "Cyber Security Intern · SkillRized");
        addKeyValue("2025–26", "Deloitte + Microsoft/Mastercard simulations");
        addKeyValue("2023–now", "B.Tech CSE (Cyber Security) · Parul Institute");
        addKeyValue("CGPA", "7.01");
        addKeyValue("labs", "288 TryHackMe rooms · 111-day streak");
      },

      stats() {
        addKeyValue("rank", "Top 1% · #13,873 · Lv 13");
        addKeyValue("rooms", "288 completed");
        addKeyValue("points", "31,865");
        addKeyValue("badges", "39");
        addKeyValue("streak", "111 days");
        addKeyValue("league", "Ruby · 66.72 capability");
        addKeyValue("paths", "SOC L1 · Jr Penetration Tester");
      },

      profiles() {
        addLinkLine("github    5 repos · 4 security tools ↗", links.github);
        addLinkLine("linkedin  13 certs · 3 simulations ↗", links.linkedin);
        addLinkLine("thm       #13,873 · 288 rooms · 39 badges ↗", links.thm);
      },

      contact() {
        addLinkLine("email     adityaggupta0976@gmail.com ↗", links.email);
        addLinkLine("github    github.com/hackeradityagupta ↗", links.github);
        addLinkLine("linkedin  linkedin.com/in/aditya-gupta-b47b1431b ↗", links.linkedin);
        addLinkLine("x         x.com/AdityaG51227057 ↗", links.x);
        addLinkLine("thm       tryhackme.com/p/AadityaGupta ↗", links.thm);
      },

      resume() {
        addLine("opening résumé.pdf …", "out");
        openUrl(links.resume);
      },

      ls() {
        addLine("about.txt      experience.txt  projects/", "out term-commands");
        addLine("certs.txt      resume.pdf      role.txt", "out term-commands");
        addLine("contact.md     skills.txt", "out term-commands");
      },

      cat(args) {
        const name = (args[0] || "").toLowerCase();
        if (!name) {
          addLine('usage: cat <file> · try "cat role.txt"', "out");
          return;
        }
        if (name === "projects" || name === "projects/") {
          fail("cat: projects: Is a directory");
          return;
        }
        if (name === "resume.pdf") {
          fail('cat: resume.pdf: binary file — try "resume"');
          return;
        }
        const candidates = [name, `${name}.txt`, `${name}.md`];
        const file = candidates.find((candidate) => fileContents[candidate]);
        if (!file) {
          fail(`cat: ${args[0]}: No such file or directory`);
          return;
        }
        fileContents[file]();
      },

      open(args) {
        const key = (args[0] || "").toLowerCase();
        if (!key) {
          addLine("usage: open <site>", "out");
          addLine("sites: github · linkedin · x · thm · resume · email", "out");
          return;
        }
        const aliases = { gh: "github", twitter: "x", tryhackme: "thm", cv: "resume", mail: "email" };
        const target = openTargets[aliases[key] || key];
        if (!target) {
          fail(`open: unknown target "${args[0]}"`);
          addLine("sites: github · linkedin · x · thm · resume · email", "term-tip");
          return;
        }
        addLinkLine(`${target.label} ↗`, target.url);
        openUrl(target.url);
      },

      pwd() {
        addLine("/home/aditya/portfolio", "out");
      },

      date() {
        addLine(new Date().toString(), "out");
      },

      echo(args) {
        if (args.length) addLine(args.join(" "), "out");
      },

      sudo() {
        fail("sudo: permission denied — and yes, that was logged.");
      },

      hack() {
        fail("scope check: no signed authorization.");
        addLine('ethical only — try "projects" for authorised lab work.', "out");
      },

      clear() {
        termOutput.replaceChildren();
        scrollTerm();
      }
    };

    const fileContents = {
      "role.txt": () => commands.whoami(),
      "about.txt": () => commands.about(),
      "skills.txt": () => commands.skills(),
      "certs.txt": () => commands.certs(),
      "experience.txt": () => commands.experience(),
      "contact.md": () => commands.contact()
    };

    const commandNames = Object.keys(commands).sort();
    const fileNames = [...Object.keys(fileContents), "projects", "resume.pdf"];
    const siteNames = ["github", "linkedin", "x", "thm", "resume", "email"];

    const setCaretEnd = () => {
      const length = termInput.value.length;
      termInput.setSelectionRange(length, length);
    };

    const completeToken = (pool, token, apply) => {
      const matches = pool.filter((item) => item.startsWith(token.toLowerCase()));
      if (!matches.length) return;

      if (matches.length === 1) {
        apply(matches[0]);
        setCaretEnd();
        return;
      }

      const common = matches.reduce((prefix, item) => {
        let i = 0;
        while (i < prefix.length && i < item.length && prefix[i] === item[i]) i++;
        return prefix.slice(0, i);
      });

      if (common.length > token.length) {
        apply(common);
        setCaretEnd();
      } else {
        addLine(matches.join("   "), "term-tip");
      }
    };

    const completeInput = () => {
      const value = termInput.value;
      if (!value.trim()) return;
      const endsWithSpace = /\s$/.test(value);
      const parts = value.split(/\s+/);

      if (parts.length > 1 || endsWithSpace) {
        const command = parts[0].toLowerCase();
        const token = endsWithSpace ? "" : parts[parts.length - 1];
        if (!token) return;
        let pool = null;
        if (command === "cat") pool = fileNames;
        else if (command === "open") pool = siteNames;
        if (!pool) return;
        completeToken(pool, token, (replacement) => {
          parts[parts.length - 1] = replacement;
          termInput.value = parts.join(" ");
        });
        return;
      }

      completeToken(commandNames, value.trim(), (replacement) => {
        termInput.value = replacement;
      });
    };

    const runCommand = (raw) => {
      const text = raw.trim();
      if (!text) return;

      addCommand(text);
      history.push(text);
      historyIndex = history.length;
      draft = "";

      const parts = text.split(/\s+/);
      const name = parts[0].toLowerCase();
      const args = parts.slice(1);
      const aliases = { "?": "help", email: "contact", socials: "contact", repo: "projects", cv: "resume", cls: "clear", dir: "ls" };
      const handler = commands[aliases[name] || name];

      if (handler) {
        handler(args);
      } else {
        fail(`command not found: ${name}`);
        addLine('type "help" for available commands', "term-tip");
      }

      scrollTerm();
    };

    termForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = termInput.value;
      termInput.value = "";
      runCommand(value);
    });

    termInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") {
        if (!history.length) return;
        event.preventDefault();
        if (historyIndex === history.length) draft = termInput.value;
        if (historyIndex > 0) historyIndex--;
        termInput.value = history[historyIndex];
        setCaretEnd();
        return;
      }

      if (event.key === "ArrowDown") {
        if (!history.length) return;
        event.preventDefault();
        if (historyIndex < history.length) historyIndex++;
        termInput.value = historyIndex === history.length ? draft : history[historyIndex];
        setCaretEnd();
        return;
      }

      if (event.key === "Tab") {
        event.preventDefault();
        completeInput();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
        event.preventDefault();
        commands.clear();
      }
    });

    terminal.addEventListener("click", (event) => {
      if (event.target.closest("a, button, input, form")) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) return;
      termInput.focus({ preventScroll: true });
    });

    terminal.querySelectorAll(".term-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        runCommand(chip.dataset.cmd || "help");
        if (finePointer) termInput.focus({ preventScroll: true });
      });
    });
  }
})();
