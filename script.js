/* NOIR® — interactions */
(function () {
  "use strict";

  var header = document.getElementById("header");
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");
  var bagCount = document.getElementById("bagCount");
  var bagBtn = document.getElementById("bagBtn");
  var toast = document.getElementById("toast");
  var toastTimer = null;
  var bag = [];

  /* ---------- Header state ---------- */
  function onScroll() {
    if (window.scrollY > window.innerHeight * 0.72) {
      header.classList.add("is-solid");
    } else {
      header.classList.remove("is-solid");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    mobileMenu.classList.toggle("open", open);
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  navToggle.addEventListener("click", function () {
    setMenu(!mobileMenu.classList.contains("open"));
  });
  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Marquee: duplicate content for a seamless loop ---------- */
  var track = document.getElementById("marqueeTrack");
  if (track && track.firstElementChild) {
    var unit = track.firstElementChild.outerHTML;
    track.innerHTML = unit + unit + unit + unit;
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Toast ---------- */
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2400);
  }

  /* ---------- Add to bag ---------- */
  document.querySelectorAll("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var name = btn.getAttribute("data-add");
      bag.push(name);
      bagCount.textContent = String(bag.length);
      showToast(name + " added to bag");
    });
  });

  bagBtn.addEventListener("click", function () {
    if (bag.length === 0) {
      showToast("Your bag is empty");
    } else {
      showToast("Bag: " + bag.length + " item" + (bag.length > 1 ? "s" : ""));
    }
  });

  /* ---------- Newsletter ---------- */
  var form = document.getElementById("newsletterForm");
  var note = document.getElementById("formNote");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input[type='email']");
      if (input && input.value.trim()) {
        note.textContent = "You're on the list. Welcome to NOIR.";
        input.value = "";
      }
    });
  }
})();
