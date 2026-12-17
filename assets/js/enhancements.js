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

  /* Typewriter for explanatory text (English and Arabic).
     Characters are revealed one by one, in reading order, so each line starts
     only after the previous line is complete. The full text is kept in one text
     node per block, so Arabic letters stay joined. The block's height is locked
     while typing, so the page does not jump. */
  var typeTargets = document.querySelectorAll(".hero-copy,.page-lead,.section-lead,.prose,.card p,.step p,.slide p,.faq-item p,.contact-note,.empty-state p,.dir-desc");
  function typeElement(el, done) {
    el.style.visibility = "";
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    }
    if (!nodes.length) return;
    var texts = nodes.map(function (n) { return n.nodeValue; });
    var total = texts.reduce(function (sum, t) { return sum + t.length; }, 0);

    /* Lock the height so the layout does not move while typing */
    el.style.minHeight = el.getBoundingClientRect().height + "px";

    /* Speed: about 22ms per character, faster for very long blocks (max about 6s) */
    var msPerChar = 22;
    var charsPerTick = Math.max(1, Math.ceil(total / (6000 / msPerChar)));

    var shown = 0;
    var last = null;
    el.classList.add("typing");
    nodes.forEach(function (n) { n.nodeValue = ""; });

    function render() {
      var left = shown;
      for (var i = 0; i < nodes.length; i++) {
        var take = Math.min(left, texts[i].length);
        nodes[i].nodeValue = texts[i].slice(0, take);
        left -= take;
      }
    }
    function frame(ts) {
      if (last === null) last = ts;
      var elapsed = ts - last;
      if (elapsed >= msPerChar) {
        var steps = Math.floor(elapsed / msPerChar);
        last += steps * msPerChar;
        shown = Math.min(total, shown + steps * charsPerTick);
        render();
      }
      if (shown < total) {
        requestAnimationFrame(frame);
      } else {
        nodes.forEach(function (n, i) { n.nodeValue = texts[i]; });
        el.classList.remove("typing");
        el.style.minHeight = "";
        if (done) done();
      }
    }
    requestAnimationFrame(frame);
  }
  if (!reduce && "IntersectionObserver" in window) {
    /* Hide the About paragraphs until their turn comes (layout space is kept) */
    document.querySelectorAll(".prose p").forEach(function (p) { p.style.visibility = "hidden"; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tio.unobserve(en.target);
        if (en.target.classList.contains("prose")) {
          /* Paragraph by paragraph: the next one starts only after the previous one finishes */
          var paras = Array.prototype.slice.call(en.target.querySelectorAll("p"));
          var nextPara = function (i) {
            if (i >= paras.length) return;
            typeElement(paras[i], function () { nextPara(i + 1); });
          };
          nextPara(0);
        } else {
          typeElement(en.target);
        }
      });
    }, { threshold: 0.3 });
    typeTargets.forEach(function (el) { tio.observe(el); });
  }

  /* Team filter */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var teamCards = document.querySelectorAll("#team .card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
      teamCards.forEach(function (card) {
        var cats = (card.getAttribute("data-cats") || "").split(" ");
        card.hidden = !(f === "all" || cats.indexOf(f) !== -1);
      });
    });
  });

})();
