/* Fig Performance — dark mode toggle.
 * Sets html[data-theme] to "light" or "dark", persisted in localStorage
 * under "fp-theme". With no saved choice, follows prefers-color-scheme.
 * No dependencies. Fails silently if the button isn't on the page.
 */
(function () {
  "use strict";
  var KEY = "fp-theme";
  var root = document.documentElement;

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var btn = document.querySelector(".theme-toggle");
    if (btn) btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var system = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  apply(saved || system);

  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".theme-toggle");
    if (!btn) return;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
  });

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      var stillSaved = null;
      try { stillSaved = localStorage.getItem(KEY); } catch (err) {}
      if (!stillSaved) apply(e.matches ? "dark" : "light");
    });
  }
})();
