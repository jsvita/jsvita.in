/* ==========================================================================
   JSVita shared UI runtime — navigation, scroll state, reveals, scroll spy.
   No libraries. Small, passive, reduced-motion aware.
   ========================================================================== */
(function () {
  "use strict";
  var reduced = false;
  try { reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    var toggle = document.querySelector("[data-jv-nav-toggle]");
    var panel = document.getElementById("jv-mobile-nav");
    var header = document.querySelector(".jv-header");
    if (!toggle || !panel) return;
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      panel.classList.toggle("is-open", open);
      document.body.classList.toggle("jv-nav-locked", open);
      if (header) header.classList.toggle("is-open", open);
      if (open) {
        var first = panel.querySelector("a, button");
        if (first) first.focus();
      }
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    panel.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960 && panel.classList.contains("is-open")) setOpen(false);
    }, { passive: true });
  }

  /* ---------- Header scroll state ---------- */
  function initHeaderScroll() {
    var header = document.querySelector(".jv-header");
    if (!header) return;
    function update() { header.classList.toggle("is-scrolled", window.scrollY > 12); }
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".jv-reveal, .jv-stagger");
    if (!els.length) return;
    if (reduced || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }

  /* ---------- Scroll spy for in-page nav ---------- */
  function initScrollSpy() {
    var links = document.querySelectorAll('.jv-nav a[href^="#"], .jv-mobile-nav a[href^="#"]');
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    Array.prototype.forEach.call(links, function (a) {
      var id = (a.getAttribute("href") || "").slice(1);
      if (!id) return;
      var sec = document.getElementById(id);
      if (sec) {
        if (!map[id]) map[id] = [];
        map[id].push(a);
      }
    });
    var ids = Object.keys(map);
    if (!ids.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Array.prototype.forEach.call(links, function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        (map[entry.target.id] || []).forEach(function (a) {
          a.classList.add("is-active");
          a.setAttribute("aria-current", "location");
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ids.forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- Back to top ---------- */
  function initTop() {
    var btn = document.querySelector("[data-jv-top]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  function boot() { initNav(); initHeaderScroll(); initReveal(); initScrollSpy(); initTop(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
