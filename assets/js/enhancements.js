(function () {
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Scroll reveal */
  var targets = document.querySelectorAll(
    ".fact,.dir-item,.card,.empty-state,.contact-card,.prose p,.page-lead,.hero-copy,.chips,.stat,.step,.faq-item"
  );
  if (!reduce && "IntersectionObserver" in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        rio.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 3) * 80 + "ms";
      rio.observe(el);
    });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }

  /* Counter animation for stat numbers */
  var stats = document.querySelectorAll(".stat-num");
  if (!reduce && "IntersectionObserver" in window) {
    var counters = [];
    stats.forEach(function (el) {
      var m = el.textContent.trim().match(/^(\d+)(\D*)$/);
      if (!m) return;
      counters.push({ el: el, target: parseInt(m[1], 10), suffix: m[2] });
      el.textContent = "0" + m[2];
    });
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var c = counters.find(function (x) { return x.el === e.target; });
        cio.unobserve(e.target);
        if (!c) return;
        var start = null, dur = 1600;
        var step = function (ts) {
          if (start === null) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          c.el.textContent = Math.round(c.target * eased) + c.suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c.el); });
  }

  /* Slider (skills section) */
  var slider = document.querySelector(".slider");
  if (slider) {
    var slides = slider.querySelectorAll(".slide");
    var dots = slider.querySelectorAll(".dot");
    var idx = 0;
    var show = function (n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("active", i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle("active", i === idx); });
    };
    slider.querySelector(".slider-next").addEventListener("click", function () { show(idx + 1); });
    slider.querySelector(".slider-prev").addEventListener("click", function () { show(idx - 1); });
    dots.forEach(function (d, i) { d.addEventListener("click", function () { show(i); }); });
    var startX = null;
    var box = slider.querySelector(".slides");
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(dx < 0 ? idx - 1 : idx + 1);
      startX = null;
    });
    if (!reduce) setInterval(function () { show(idx + 1); }, 6000);
  }

  /* Scroll spy: highlight the nav item for the visible section */
  var tabs = document.querySelectorAll(".tabs .tab");
  if (tabs.length && "IntersectionObserver" in window) {
    var sectionIds = Array.prototype.map.call(tabs, function (t) { return t.getAttribute("href").slice(1); });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        tabs.forEach(function (t) {
          var on = t.getAttribute("href") === "#" + id;
          t.classList.toggle("active", on);
          if (on) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sectionIds.forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }
})();
