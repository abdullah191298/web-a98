/* Falling snowflakes (six-branch stars) and cloud-shaped snow on glass cards.
   Respects prefers-reduced-motion and pauses when the tab is hidden. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dark = document.documentElement.getAttribute("data-theme") === "dark";

  /* ---------- 1. Cloud-shaped snow cap on the top edge of glass cards ---------- */
  var cardSelectors = [
    ".spatial-profile-card",
    ".spatial-proj-card",
    ".stat",
    ".card",
    ".dir-item",
    ".step",
    ".contact-card",
    ".social-card",
    ".slide"
  ];
  var cards = document.querySelectorAll(cardSelectors.join(","));
  cards.forEach(function (card) {
    card.classList.add("has-snow");
  });

  if (reduce) {
    document.documentElement.style.setProperty("--snow-build", "1");
    return;
  }

  /* Gradually accumulate snow on cards over ~18 seconds after load */
  var buildStart = performance.now();
  var buildDuration = 18000;
  var buildRaf = 0;
  function updateBuild(now) {
    var p = Math.min(1, (now - buildStart) / buildDuration);
    /* Ease-out cubic so snow settles noticeably early then gently tops off */
    var eased = 1 - Math.pow(1 - p, 2.2);
    document.documentElement.style.setProperty("--snow-build", (0.12 + eased * 0.88).toFixed(3));
    if (p < 1) {
      buildRaf = requestAnimationFrame(updateBuild);
    }
  }
  buildRaf = requestAnimationFrame(updateBuild);

  /* ---------- 2. Falling star-shaped snowflakes in the background ---------- */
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
    if (w < 600) return 40;
    if (w < 1100) return 60;
    return 85;
  }

  function makeFlake(randomY) {
    var r = 2.6 + Math.random() * 3.2;          /* arm length in px */
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -12 - Math.random() * 60,
      r: r,
      vy: 0.35 + (r / 6) * 0.9 + Math.random() * 0.35,
      swayAmp: 0.35 + Math.random() * 0.85,
      swaySpeed: 0.006 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.004 + Math.random() * 0.012),
      alpha: 0.55 + Math.random() * 0.4
    };
  }

  /* Six-branch star: each arm has two small side branches (a classic snowflake) */
  function drawStar(x, y, r, a) {
    var PI3 = Math.PI / 3;
    ctx.beginPath();
    for (var k = 0; k < 6; k++) {
      var ang = a + k * PI3;
      var cx = Math.cos(ang), sy = Math.sin(ang);
      ctx.moveTo(x, y);
      ctx.lineTo(x + cx * r, y + sy * r);
      var bx = x + cx * r * 0.62, by = y + sy * r * 0.62;
      var side = r * 0.32;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ang + 0.85) * side, by + Math.sin(ang + 0.85) * side);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ang - 0.85) * side, by + Math.sin(ang - 0.85) * side);
    }
    ctx.stroke();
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
    ctx.lineCap = "round";

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.phase += f.swaySpeed;
      f.angle += f.spin;
      f.y += f.vy;
      f.x += Math.sin(f.phase) * f.swayAmp;

      if (f.y > H + 14) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (f.x < -14) f.x = W + 10;
      else if (f.x > W + 14) f.x = -10;

      if (dark) {
        ctx.strokeStyle = "rgba(240, 249, 255, " + f.alpha.toFixed(2) + ")";
        ctx.shadowColor = "rgba(186, 230, 253, 0.6)";
        ctx.shadowBlur = f.r > 4 ? 6 : 2;
      } else {
        ctx.strokeStyle = "rgba(255, 255, 255, " + Math.min(1, f.alpha + 0.12).toFixed(2) + ")";
        ctx.shadowColor = "rgba(14, 116, 178, 0.28)";
        ctx.shadowBlur = f.r > 4 ? 5 : 2;
      }
      ctx.lineWidth = Math.max(0.9, f.r * 0.32);
      drawStar(f.x, f.y, f.r * 2.1, f.angle);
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
