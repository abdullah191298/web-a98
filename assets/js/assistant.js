/* A98 assistant: a small offline helper. No server and no API key.
   It answers from the page itself (FAQ, contact numbers, sections), so content stays in one place.
   All text is written with textContent; visitor input is never parsed as HTML. */
(function () {
  var openBtn = document.getElementById("a98-open");
  if (!openBtn) return;
  var root = document.documentElement;

  var T = {
    ar: {
      title: "مساعد A98", close: "إغلاق", send: "إرسال", ph: "اكتب سؤالك…",
      hello: "أهلاً. أنا مساعد الموقع. اسألني عن المشاريع أو الشهادات أو المهارات أو التواصل.",
      chips: ["المشاريع", "الشهادات", "التواصل", "السيرة الذاتية"],
      projects: "دي المشاريع:", certificates: "الشهادات موجودة في القسم ده.",
      skills: "دي المهارات.", about: "دي نبذة عن عبدالله.", team: "ده فريق العمل.",
      contact: "تواصل مع عبدالله على واتساب:", wa: "افتح واتساب", cv: "السيرة الذاتية:", go: "افتح القسم", open: "افتح السيرة الذاتية",
      night: "حوّلت للوضع الليلي.", day: "حوّلت للوضع النهاري.",
      unknown: "ما عنديش إجابة على ده. تواصل مع عبدالله على واتساب:"
    },
    en: {
      title: "A98 assistant", close: "Close", send: "Send", ph: "Type your question…",
      hello: "Hello. I am the site assistant. Ask me about projects, certificates, skills or contact.",
      chips: ["Projects", "Certificates", "Contact", "CV"],
      projects: "These are the projects:", certificates: "The certificates are in this section.",
      skills: "These are the skills.", about: "About Abdullah.", team: "This is the team.",
      contact: "Contact Abdullah on WhatsApp:", wa: "Open WhatsApp", cv: "The CV:", go: "Open section", open: "Open CV",
      night: "Switched to night mode.", day: "Switched to day mode.",
      unknown: "I don’t have an answer for that. Contact Abdullah on WhatsApp:"
    }
  };
  function lang() { return root.lang === "en" ? "en" : "ar"; }
  function t() { return T[lang()]; }

  /* keywords are matched against normalised words */
  var INTENTS = [
    ["night", ["ليل", "ليلي", "غامق", "dark", "night"]],
    ["day", ["نهار", "نهاري", "فاتح", "light", "day"]],
    ["cv", ["cv", "سيره", "ذاتيه", "resume"]],
    ["contact", ["تواصل", "اتواصل", "رقم", "تليفون", "موبايل", "واتساب", "ايميل", "contact", "phone", "email", "whatsapp", "number"]],
    ["certificates", ["شهاده", "شهادات", "دبلوم", "certificate", "certificates", "certified", "cswp"]],
    ["projects", ["مشروع", "مشاريع", "اعمال", "شغل", "project", "projects", "portfolio", "work"]],
    ["skills", ["مهاره", "مهارات", "برامج", "skill", "skills", "software"]],
    ["team", ["فريق", "team"]],
    ["about", ["نبذه", "عبدالله", "مين", "about", "who"]]
  ];
  var STOP = ["في", "من", "على", "عن", "هل", "ايه", "انا", "انت", "هو", "دي", "ده", "مع", "او", "the", "a", "an", "is", "are", "do", "you", "i", "to", "of", "and", "can", "what", "in", "for"];

  function words(s) {
    return String(s).toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .split(/[^a-z0-9\u0621-\u064A]+/)
      .map(function (w) { return w.replace(/^(وال|بال|ال)(?=.{2,})/, ""); })
      .filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; });
  }

  function bestFaq(q) {
    var best = null;
    document.querySelectorAll("details.faq-item").forEach(function (d) {
      var s = d.querySelector("summary"), p = d.querySelector("p");
      if (!s || !p) return;
      var sw = words(s.textContent), aw = words(p.textContent), head = 0, score = 0;
      q.forEach(function (w) {
        if (sw.indexOf(w) > -1) { head++; score += 2; }
        else if (aw.indexOf(w) > -1) score += 1;
      });
      if (score && (!best || score > best.score)) best = { score: score, head: head, node: p };
    });
    return best;
  }

  var panel, log, input, chips, titleEl, closeBtn, sendBtn;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function say(who, text) {
    var m = el("div", "a98-msg from-" + who, text);
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  /* show a FAQ answer with its own formatting (our own page content, not visitor input) */
  function sayFaq(faq) {
    var m = say("bot");
    var copy = faq.node.cloneNode(true);
    copy.removeAttribute("data-key");
    m.appendChild(copy);
    log.scrollTop = log.scrollHeight;
  }
  function action(msg, label, fn) {
    var b = el("button", "a98-action", label);
    b.type = "button";
    b.addEventListener("click", fn);
    msg.appendChild(b);
  }
  function goTo(id) {
    var s = document.getElementById(id);
    if (!s) return;
    toggle(false);
    s.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function section(id, text) {
    var m = say("bot", text);
    if (id === "projects") {
      var names = Array.prototype.map.call(document.querySelectorAll("#projects article h3"), function (h) { return h.textContent.trim(); });
      if (names.length) m.appendChild(el("div", "a98-list", names.join("\n")));
    }
    action(m, t().go, function () { goTo(id); });
  }

  /* number and link come from the contact section; the visitor's question is pre-filled, not sent */
  var lastQuestion = "";
  function whatsapp(text) {
    var src = document.querySelector('#contact a[href^="https://wa.me/"]');
    var m = say("bot", text);
    if (!src) return;
    var href = src.getAttribute("href") + (lastQuestion ? "?text=" + encodeURIComponent(lastQuestion) : "");
    var num = el("a", "a98-link", "+" + src.getAttribute("href").slice(14).replace(/^(20)(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3 $4"));
    var go = el("a", "a98-action a98-wa", t().wa);
    [num, go].forEach(function (l) {
      l.href = href;
      l.target = "_blank";
      l.rel = "noopener noreferrer";
      m.appendChild(l);
    });
  }

  function run(intent) {
    if (intent === "night" || intent === "day") {
      var b = document.querySelector('.bot-theme[data-theme-set="' + (intent === "night" ? "dark" : "light") + '"]');
      if (b) b.click();
      say("bot", t()[intent]);
      return;
    }
    if (intent === "contact") return whatsapp(t().contact);
    if (intent === "cv") {
      var cv = document.querySelector('a[href$="cv.html"]');
      var msg = say("bot", t().cv);
      if (cv) {
        var link = el("a", "a98-link", t().open);
        link.href = cv.getAttribute("href");
        msg.appendChild(link);
      }
      return;
    }
    section(intent, t()[intent]);
  }

  function answer(text) {
    var q = words(text), faq = bestFaq(q);
    if (faq && faq.head >= 2) return sayFaq(faq);
    for (var i = 0; i < INTENTS.length; i++) {
      var keys = words(INTENTS[i][1].join(" "));
      if (q.some(function (w) { return keys.indexOf(w) > -1; })) return run(INTENTS[i][0]);
    }
    if (faq && faq.score >= 2) return sayFaq(faq);
    whatsapp(t().unknown);
  }

  function ask(text) {
    text = text.trim();
    if (!text) return;
    say("me", text);
    lastQuestion = text;
    answer(text);
    log.scrollTop = log.scrollHeight; /* after links and buttons are added */
  }

  /* fill every label in the current language and restart the conversation */
  function render() {
    var s = t();
    titleEl.textContent = s.title;
    closeBtn.setAttribute("aria-label", s.close);
    sendBtn.textContent = s.send;
    input.placeholder = s.ph;
    input.setAttribute("aria-label", s.ph);
    panel.setAttribute("aria-label", s.title);
    chips.textContent = "";
    s.chips.forEach(function (c) {
      var b = el("button", "a98-chip", c);
      b.type = "button";
      b.addEventListener("click", function () { ask(c); });
      chips.appendChild(b);
    });
    log.textContent = "";
    say("bot", s.hello);
  }

  function build() {
    panel = el("div", "a98-chat");
    panel.setAttribute("role", "dialog");
    panel.hidden = true;
    var head = el("div", "a98-head");
    titleEl = el("strong");
    closeBtn = el("button", "a98-close", "×");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", function () { toggle(false); });
    head.appendChild(titleEl);
    head.appendChild(closeBtn);
    log = el("div", "a98-log");
    log.setAttribute("aria-live", "polite");
    chips = el("div", "a98-chips");
    var row = el("div", "a98-row");
    input = el("input");
    input.type = "text";
    input.maxLength = 200;
    sendBtn = el("button", "a98-send");
    sendBtn.type = "button";
    function submit() { ask(input.value); input.value = ""; }
    sendBtn.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    row.appendChild(input);
    row.appendChild(sendBtn);
    [head, log, chips, row].forEach(function (n) { panel.appendChild(n); });
    document.body.appendChild(panel);
    render();
    new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["lang"] });
  }

  function toggle(show) {
    if (!panel) build();
    panel.hidden = !show;
    if (show) input.focus();
    else document.getElementById("bot-avatar").focus({ preventScroll: true });
  }

  openBtn.addEventListener("click", function () {
    var menu = document.getElementById("bot-menu"), avatar = document.getElementById("bot-avatar");
    if (menu && !menu.hidden) avatar.click();
    toggle(true);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel && !panel.hidden) toggle(false);
  });
})();
