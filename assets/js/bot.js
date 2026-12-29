(function () {
  var bot = document.getElementById("bot");
  if (!bot) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sections = Array.prototype.slice.call(document.querySelectorAll("section.section"));

  var up = document.getElementById("bot-up");
  var down = document.getElementById("bot-down");
  var avatar = document.getElementById("bot-avatar");
  var menu = document.getElementById("bot-menu");
  var themeBtns = document.querySelectorAll(".bot-theme[data-theme-set]");
  var paletteBtns = document.querySelectorAll(".bot-palette");
  var current = 0;

  function lang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }
  function label(key) {
    var dict = (typeof translations !== "undefined" && translations[lang()]) || {};
    return dict[key] || "";
  }

  /* Section navigation */
  function render() {
    if (up) up.disabled = current === 0;
    if (down) down.disabled = current === sections.length - 1;
    if (up) up.setAttribute("aria-label", label("bot_prev"));
    if (down) down.setAttribute("aria-label", label("bot_next"));
  }
  function detect() {
    if (!sections.length) return;
    var line = window.innerHeight * 0.4;
    var found = 0;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= line) found = i;
    }
    if (found !== current) {
      current = found;
      render();
    }
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; detect(); });
  }, { passive: true });
  function go(i) {
    if (i < 0 || i >= sections.length) return;
    sections[i].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  if (up) up.addEventListener("click", function () { go(current - 1); });
  if (down) down.addEventListener("click", function () { go(current + 1); });

  /* Menu open / close */
  function setMenu(open) {
    menu.hidden = !open;
    avatar.setAttribute("aria-expanded", String(open));
  }
  avatar.addEventListener("click", function (e) {
    e.stopPropagation();
    setMenu(menu.hidden);
  });
  document.addEventListener("click", function (e) {
    if (!bot.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* Day / night (brightness of the selected palette) */
  function applyTheme(name) {
    document.documentElement.setAttribute("data-theme", name === "dark" ? "dark" : "light");
    themeBtns.forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-theme-set") === name);
    });
    try { localStorage.setItem("site-theme", name); } catch (err) {}
  }

  /* Palette: snow glass (default) or beige glass */
  var PALETTES = ["snow", "beige", "blueprint", "graphite", "mint"];
  var META_COLOR = { snow: "#e4f0f9", beige: "#f4ece0", blueprint: "#e8f0fc", graphite: "#e7e9ec", mint: "#e2f5ee" };
  function applyPalette(name) {
    var p = PALETTES.indexOf(name) > -1 ? name : "snow";
    document.documentElement.setAttribute("data-palette", p);
    paletteBtns.forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-palette-set") === p);
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", META_COLOR[p]);
    try { localStorage.setItem("site-palette", p); } catch (err) {}
  }

  themeBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      applyTheme(b.getAttribute("data-theme-set"));
    });
  });
  paletteBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      applyPalette(b.getAttribute("data-palette-set"));
    });
  });
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  applyPalette(document.documentElement.getAttribute("data-palette"));

  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  detect();
  render();
})();
