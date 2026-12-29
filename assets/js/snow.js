/* Falling snow background + gradual snow accumulation on glass cards.
   Respects prefers-reduced-motion and pauses when the tab is hidden. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dark = document.documentElement.getAttribute("data-theme") === "dark";

  /* ---------- 1. Add organic snow-cap SVG to the top edge of glass cards ---------- */
  var cardSelectors = [
    ".spatial-profile-card",
    ".spatial-proj-card",
    ".stat",
    ".card",
    ".dir-item",
    ".step",
    ".contact-card",
    ".social-card"
  ];
  var cards = document.querySelectorAll(cardSelectors.join(","));
  var paths = [
    "M0,18 L0,9 C22,3 44,12 72,7 C100,2 128,11 160,6 C192,1 224,10 256,6 C288,2 320,11 352,7 C376,4 390,9 400,10 L400,18 Z",
    "M0,18 L0,11 C28,5 58,13 92,7 C124,2 158,10 194,5 C230,1 268,11 304,6 C340,2 372,10 400,8 L400,18 Z",
    "M0,18 L0,8 C26,3 54,10 86,6 C118,1 152,12 188,6 C224,2 256,9 292,5 C328,1 364,10 400,9 L400,18 Z"
  ];

  cards.forEach(function (card, idx) {
    if (card.querySelector(".snow-cap")) return;
    card.classList.add("has-snow");
    var cap = document.createElement("span");
    cap.className = "snow-cap";
    cap.setAttribute("aria-hidden", "true");
    var d = paths[idx % paths.length];
    cap.innerHTML =
      '<svg viewBox="0 0 400 18" preserveAspectRatio="none">' +
      '<path d="' + d + '"/>' +
      "</svg>";
    card.appendChild(cap);
  });

  if (reduce) {
    document.documentElement.style.setProperty("--snow-build", "1");
    return;
  }

  /* Gradually accumulate snow on cards over ~18 seconds after load */
  var buildStart = performance.now();
  var buildDuration = 18000;
  function updateBuild(now) {
    var p = Math.min(1, (now - buildStart) / buildDuration);
    /* Ease-out cubic so snow settles noticeably early then gently tops off */
    var eased = 1 - Math.pow(1 - p, 2.2);
    document.documentElement.style.setProperty("--snow-build", (0.12 + eased * 0.88).toFixed(3));
    if (p < 1) {
      buildRaf = requestAnimationFrame(updateBuild);
    }
  }
  var buildRaf = requestAnimationFrame(updateBuild);

  /* ---------- 2. Falling snow canvas in the background ---------- */
  var canvas = document.createElement("canvas");
  canvas.className = "snow-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);

  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var W = 0, H = 0, dpr = 1;
  var flakes = [];
  var raf = 0;

  function countForWidth(w) {
    if (w < 600) return 45;
    if (w < 1100) return 70;
    return 95;
  }

  function makeFlake(randomY) {
    var r = 1.1 + Math.random() * 3.4;
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -10 - Math.random() * 60,
      r: r,
      vy: 0.35 + (r / 4.5) * 1.15 + Math.random() * 0.35,
      swayAmp: 0.35 + Math.random() * 0.85,
      swaySpeed: 0.006 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.5
    };
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var targetCount = countForWidth(W);
    while (flakes.length < targetCount) flakes.push(makeFlake(true));
    if (flakes.length > targetCount) flakes.length = targetCount;
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.phase += f.swaySpeed;
      f.y += f.vy;
      f.x += Math.sin(f.phase) * f.swayAmp;

      if (f.y > H + 12) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (f.x < -12) f.x = W + 10;
      else if (f.x > W + 12) f.x = -10;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      if (dark) {
        ctx.fillStyle = "rgba(240, 249, 255, " + f.alpha.toFixed(2) + ")";
        ctx.shadowColor = "rgba(186, 230, 253, 0.55)";
        ctx.shadowBlur = f.r > 2.8 ? 6 : 2;
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, " + Math.min(1, f.alpha + 0.12).toFixed(2) + ")";
        ctx.shadowColor = "rgba(14, 116, 178, 0.24)";
        ctx.shadowBlur = f.r > 2.5 ? 5 : 2;
      }
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    raf = requestAnimationFrame(tick);
  }

  var rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(resize, 150);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(buildRaf);
    } else {
      raf = requestAnimationFrame(tick);
    }
  });

  new MutationObserver(function () {
    dark = document.documentElement.getAttribute("data-theme") === "dark";
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  resize();
  tick();
})();
