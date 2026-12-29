/* 3D network background: a slowly rotating cluster of nodes joined by their nearest neighbours.
   Pure canvas, no libraries. Sits behind the content, pauses when the tab is hidden,
   and draws one still frame when the visitor prefers reduced motion. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canvas = document.createElement("canvas");
  canvas.className = "bg3d";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var W = 0, H = 0, nodes = [], edges = [], rot = 0, tilt = 0.35, raf = 0;

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  /* Honeycomb of hexagonal prisms: every cell is a hexagon (top and bottom ring) joined by
     six vertical edges. Shared corners are merged, so the whole block reads as one honeycomb. */
  function build() {
    var phone = window.innerWidth < 720;
    var R = phone ? 2 : 3;          /* hex radius in cells */
    var side = 0.2;                 /* hexagon side */
    var h = 0.2;                    /* prism height */
    var dirs = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
    var cells = [];
    for (var q = -R; q <= R; q++) {
      for (var r = -R; r <= R; r++) {
        if (Math.abs(-q - r) > R) continue;
        cells.push([q, r]);
      }
    }
    var vIndex = {}, vList = [], eSeen = {}, eList = [];
    function vertex(x, y, z) {
      var key = x.toFixed(3) + "," + y.toFixed(3) + "," + z.toFixed(3);
      if (vIndex[key] === undefined) {
        vIndex[key] = vList.length;
        vList.push({ x: x, y: y, z: z, hub: ((vList.length * 7) % 11 === 0) });
      }
      return vIndex[key];
    }
    function edge(a, b) {
      if (a === b) return;
      var lo = Math.min(a, b), hi = Math.max(a, b), key = lo + "-" + hi;
      if (!eSeen[key]) { eSeen[key] = 1; eList.push([lo, hi]); }
    }
    var sqrt3 = Math.sqrt(3);
    for (var c = 0; c < cells.length; c++) {
      var cq = cells[c][0], cr = cells[c][1];
      var cx = side * (sqrt3 * cq + sqrt3 / 2 * cr);
      var cz = side * (1.5 * cr);
      var top = [], bot = [];
      for (var k = 0; k < 6; k++) {
        var ang = Math.PI / 6 + k * Math.PI / 3;
        var px = cx + side * Math.cos(ang), pz = cz + side * Math.sin(ang);
        top.push(vertex(px, h / 2, pz));
        bot.push(vertex(px, -h / 2, pz));
      }
      for (var m = 0; m < 6; m++) {
        edge(top[m], top[(m + 1) % 6]);
        edge(bot[m], bot[(m + 1) % 6]);
        edge(top[m], bot[m]);
      }
    }
    nodes = vList;
    edges = eList;
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isDark() { return document.documentElement.getAttribute("data-theme") === "dark"; }

  function project(n, cy, sy, cx, sx) {
    /* rotate around Y, then X (tilt) */
    var x1 = n.x * cy + n.z * sy;
    var z1 = -n.x * sy + n.z * cy;
    var y2 = n.y * cx - z1 * sx;
    var z2 = n.y * sx + z1 * cx;
    var f = 2.6 / (2.6 + z2 + 1.2);
    var scale = Math.min(W, H) * 0.42;
    return { x: W * 0.68 + x1 * scale * f, y: H * 0.5 + y2 * scale * f, f: f, z: z2 };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var dark = isDark();
    var accent = dark ? "228,112,79" : "184,68,42";
    var ink = dark ? "243,239,230" : "22,20,15";
    var cy = Math.cos(rot), sy = Math.sin(rot), cx = Math.cos(tilt), sx = Math.sin(tilt);
    var P = nodes.map(function (n) { return project(n, cy, sy, cx, sx); });
    ctx.lineWidth = 1;
    for (var i = 0; i < edges.length; i++) {
      var A = P[edges[i][0]], B = P[edges[i][1]];
      var depth = (A.f + B.f) / 2;
      ctx.strokeStyle = "rgba(" + ink + "," + (0.04 + depth * 0.13).toFixed(3) + ")";
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
    for (var j = 0; j < nodes.length; j++) {
      var p = P[j], hub = nodes[j].hub;
      var rad = (hub ? 3.4 : 1.6) * (0.6 + p.f * 0.6);
      ctx.fillStyle = hub ? "rgba(" + accent + "," + (0.55 + p.f * 0.35).toFixed(3) + ")"
                          : "rgba(" + ink + "," + (0.12 + p.f * 0.3).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
    }
  }

  function loop() {
    rot += 0.0016;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() { cancelAnimationFrame(raf); if (reduce) { draw(); } else { loop(); } }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { resize(); build(); draw(); }, 150);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) cancelAnimationFrame(raf); else if (!reduce) loop();
  });
  new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  resize(); build(); start();
})();
