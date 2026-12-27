(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var themeToggle = document.querySelector(".theme-toggle");

  function currentTheme() {
    return root.getAttribute("data-theme") || "light";
  }

  function updateThemeControls() {
    var theme = currentTheme();
    var next = theme === "dark" ? "light" : "dark";
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", "Switch to " + next + " theme");
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
      themeToggle.querySelector(".theme-toggle-label").textContent = theme === "dark" ? "Dark mode" : "Light mode";
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0B1118" : "#F2F3F1");
  }

  updateThemeControls();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      root.style.colorScheme = next;
      try {
        localStorage.setItem("theme", next);
      } catch (error) {
        // Theme state remains available for the current page.
      }
      updateThemeControls();
    });
  }

  var menuToggle = document.querySelector(".menu-toggle");
  var navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      var open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      menuToggle.querySelector(".sr-only").textContent = open ? "Open menu" : "Close menu";
      navLinks.classList.toggle("is-open", !open);
    });

    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.querySelector(".sr-only").textContent = "Open menu";
        navLinks.classList.remove("is-open");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.querySelector(".sr-only").textContent = "Open menu";
        navLinks.classList.remove("is-open");
        menuToggle.focus();
      }
    });
  }

  var sliceName = document.querySelector(".slice-name");
  if (sliceName) {
    sliceName.classList.add("is-slicing");
  }

  var scrollProgress = document.querySelector(".scroll-progress span");
  var scrollEffectsFrame = 0;

  var pointerSpotlight = document.querySelector(".pointer-spotlight");
  var customPointer = document.querySelector(".custom-pointer");

  if (pointerSpotlight && customPointer && finePointer) {
    var pointerX = root.clientWidth / 2;
    var pointerY = window.innerHeight / 2;
    var spotlightX = pointerX;
    var spotlightY = pointerY;
    var spotlightFrame = 0;

    function moveSpotlight() {
      spotlightFrame = 0;
      spotlightX += (pointerX - spotlightX) * 0.18;
      spotlightY += (pointerY - spotlightY) * 0.18;
      pointerSpotlight.style.transform = "translate3d(" + spotlightX + "px," + spotlightY + "px,0)";
      if (Math.abs(pointerX - spotlightX) > 0.4 || Math.abs(pointerY - spotlightY) > 0.4) {
        spotlightFrame = requestAnimationFrame(moveSpotlight);
      }
    }

    window.addEventListener("pointermove", function (event) {
      pointerX = event.clientX;
      pointerY = event.clientY;
      document.body.classList.add("has-custom-pointer");
      pointerSpotlight.classList.add("is-visible");
      customPointer.classList.add("is-visible");
      customPointer.style.transform = "translate3d(" + pointerX + "px," + pointerY + "px,0)";
      if (!spotlightFrame) spotlightFrame = requestAnimationFrame(moveSpotlight);
    });
    document.documentElement.addEventListener("pointerleave", function () {
      document.body.classList.remove("has-custom-pointer");
      pointerSpotlight.classList.remove("is-visible");
      customPointer.classList.remove("is-visible");
    });
    window.addEventListener("resize", function () {
      pointerX = Math.max(0, Math.min(pointerX, root.clientWidth));
      pointerY = Math.max(0, Math.min(pointerY, window.innerHeight));
      if (!spotlightFrame) spotlightFrame = requestAnimationFrame(moveSpotlight);
    });
  }

  var hero = document.querySelector(".hero");
  var heroCopy = document.querySelector(".hero-copy");
  var depthElements = Array.from(document.querySelectorAll(".depth-motion"));
  var depthItems = [];
  var heroTop = 0;
  var isMobile = window.matchMedia("(max-width: 720px)").matches;

  function updateScrollEffects() {
    scrollEffectsFrame = 0;
    var scrollY = window.scrollY;
    var height = document.documentElement.scrollHeight - window.innerHeight;
    var progress = height > 0 ? Math.max(0, Math.min(1, scrollY / height)) : 0;

    if (scrollProgress) scrollProgress.style.transform = "scaleX(" + progress + ")";
    if (heroCopy) {
      var distance = Math.max(-160, Math.min(160, heroTop - scrollY));
      heroCopy.style.transform = isMobile ? "" : "translate3d(0," + (-distance * 0.075) + "px,0)";
    }

    if (isMobile) return;

    var viewportHeight = window.innerHeight;
    depthItems.forEach(function (item) {
      var top = item.top - scrollY;
      if (top > viewportHeight || top + item.height < 0) return;

      var centerOffset = (viewportHeight * 0.5 - (top + item.height * 0.5)) / viewportHeight;
      var normalized = Math.max(-0.55, Math.min(0.55, centerOffset));
      var depthY = (-normalized * item.factor * 100).toFixed(2) + "px";
      var scrollRx = (normalized * item.factor * 8).toFixed(2) + "deg";

      if (item.element.style.getPropertyValue("--depth-y") !== depthY) {
        item.element.style.setProperty("--depth-y", depthY);
      }
      if (item.element.style.getPropertyValue("--scroll-rx") !== scrollRx) {
        item.element.style.setProperty("--scroll-rx", scrollRx);
      }
    });
  }

  function scheduleScrollEffects() {
    if (scrollEffectsFrame) return;
    scrollEffectsFrame = requestAnimationFrame(updateScrollEffects);
  }

  function refreshScrollMetrics() {
    isMobile = window.matchMedia("(max-width: 720px)").matches;
    if (hero) heroTop = hero.getBoundingClientRect().top + window.scrollY;

    if (isMobile) {
      depthElements.forEach(function (element) {
        element.style.setProperty("--depth-y", "0px");
        element.style.setProperty("--scroll-rx", "0deg");
      });
      depthItems = [];
    } else {
      depthItems = depthElements.map(function (element) {
        var rect = element.getBoundingClientRect();
        return {
          element: element,
          top: rect.top + window.scrollY,
          height: rect.height,
          factor: Number(element.getAttribute("data-depth")) || 0.12
        };
      });
    }

    scheduleScrollEffects();
  }
  window.addEventListener("scroll", scheduleScrollEffects, { passive: true });
  window.addEventListener("resize", refreshScrollMetrics);
  document.querySelectorAll("details").forEach(function (details) {
    details.addEventListener("toggle", refreshScrollMetrics);
  });
  refreshScrollMetrics();

  if ("IntersectionObserver" in window) {
    root.classList.add("reveal-ready");
    var revealItems = document.querySelectorAll("[data-reveal]");
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  var year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  var portrait = document.querySelector(".portrait-wrap");
  var dialog = document.querySelector(".portrait-dialog");
  var closeDialog = document.querySelector(".dialog-close");

  if (portrait && dialog) {
    portrait.addEventListener("click", function () {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    });
  }

  if (dialog && closeDialog) {
    closeDialog.addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  if (finePointer) {
    document.querySelectorAll(".project-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--pointer-rx", (-y * 2.4).toFixed(2) + "deg");
        card.style.setProperty("--pointer-ry", (x * 2.4).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--pointer-rx", "0deg");
        card.style.setProperty("--pointer-ry", "0deg");
      });
    });
  }

  var navItems = Array.from(document.querySelectorAll(".nav-links a"));
  var sections = navItems
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navItems.forEach(function (link) {
          var active = link.getAttribute("href") === "#" + entry.target.id;
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }
})();
