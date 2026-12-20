/* Fig Performance — site search.
 * Opens a modal (triggered by .search-toggle, or Cmd/Ctrl+K), fetches
 * /assets/search-index.json once, and filters it client-side by substring
 * match across title + description, title matches ranked first.
 * No dependencies. Fails silently if the modal markup isn't on the page.
 */
(function () {
  "use strict";
  var modal = document.querySelector(".search-modal");
  if (!modal) return;

  var input = modal.querySelector("input");
  var list = modal.querySelector(".search-modal-results");
  var backdrop = modal.querySelector(".search-modal-backdrop");
  var closeBtn = modal.querySelector(".search-modal-close");
  var index = null;
  var activeIndex = -1;
  var lastFocused = null;

  function loadIndex() {
    if (index) return Promise.resolve(index);
    return fetch("/assets/search-index.json")
      .then(function (r) { return r.json(); })
      .then(function (data) { index = data; return data; })
      .catch(function () { index = []; return index; });
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render(results, query) {
    activeIndex = -1;
    if (!query) {
      list.innerHTML = '<li class="search-modal-hint">Search Fig Performance&rsquo;s guides, pricing and pages&hellip;</li>';
      return;
    }
    if (!results.length) {
      list.innerHTML = '<li class="search-modal-empty">No pages match &ldquo;' + escapeHtml(query) + '&rdquo;.</li>';
      return;
    }
    list.innerHTML = results.slice(0, 8).map(function (r) {
      return '<li><a href="' + r.url + '"><p class="search-result-title">' + escapeHtml(r.title) +
        '</p><p class="search-result-desc">' + escapeHtml(r.desc) + "</p></a></li>";
    }).join("");
  }

  function search(query) {
    var q = query.trim().toLowerCase();
    if (!q) { render([], ""); return; }
    var titleHits = [], descHits = [];
    (index || []).forEach(function (page) {
      var t = page.title.toLowerCase();
      if (t.indexOf(q) !== -1) { titleHits.push(page); return; }
      if (page.desc.toLowerCase().indexOf(q) !== -1) descHits.push(page);
    });
    render(titleHits.concat(descHits), query);
  }

  function open() {
    lastFocused = document.activeElement;
    modal.setAttribute("data-open", "true");
    document.body.classList.add("search-open");
    loadIndex().then(function () { render([], ""); });
    input.value = "";
    setTimeout(function () { input.focus(); }, 10);
    document.addEventListener("keydown", onKeydown);
  }

  function close() {
    modal.setAttribute("data-open", "false");
    document.body.classList.remove("search-open");
    document.removeEventListener("keydown", onKeydown);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function onKeydown(e) {
    if (e.key === "Escape") { close(); return; }
    var items = list.querySelectorAll("li:has(a)");
    if (!items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items.forEach(function (li) { li.removeAttribute("data-active"); });
      activeIndex += e.key === "ArrowDown" ? 1 : -1;
      if (activeIndex < 0) activeIndex = items.length - 1;
      if (activeIndex >= items.length) activeIndex = 0;
      items[activeIndex].setAttribute("data-active", "true");
      items[activeIndex].querySelector("a").scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && activeIndex >= 0) {
      var link = items[activeIndex].querySelector("a");
      if (link) { e.preventDefault(); window.location.href = link.getAttribute("href"); }
    }
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest(".search-toggle")) { e.preventDefault(); open(); }
  });
  if (backdrop) backdrop.addEventListener("click", close);
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (input) input.addEventListener("input", function () { search(input.value); });

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (modal.getAttribute("data-open") === "true") close(); else open();
    }
  });
})();
