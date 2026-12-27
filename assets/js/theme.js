(function () {
  "use strict";
  var saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (error) {
    saved = null;
  }

  var theme = saved === "light" || saved === "dark"
    ? saved
    : "light";

  var root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
})();
