/* Interactive web guide. Content remains readable without JavaScript. */
(function () {
  "use strict";
  const article = document.querySelector(".docs-article");
  if (!article) return;
  const toc = document.getElementById("docsToc");
  const toggle = document.getElementById("tocToggle");
  const links = Array.from(toc.querySelectorAll('a[href^="#"]'));
  const sections = Array.from(article.querySelectorAll(".doc-section"));
  const search = document.getElementById("docsSearch");
  const results = document.getElementById("searchResults");
  const matches = document.getElementById("searchMatches");
  const count = document.getElementById("searchCount");
  let workspace = "ribbon";
  let timer;
  let searchOpenDetails = [];
  const dict = function () { return I18N[document.documentElement.lang] || I18N["zh-CN"]; };
  const reduceMotion = function () { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; };

  function closeToc() {
    toc.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", function () {
    const open = toc.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    results.hidden = true;
  });
  links.forEach(function (link) { link.addEventListener("click", closeToc); });

  function updateActiveSection() {
    const offset = window.matchMedia("(max-width: 768px)").matches ? 210 : 120;
    let active = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= offset) active = section;
    });
    links.forEach(function (link) {
      const selected = link.hash === "#" + active.id;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  let scrollPending = false;
  window.addEventListener("scroll", function () {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(function () { updateActiveSection(); scrollPending = false; });
  }, { passive: true });
  window.addEventListener("resize", updateActiveSection);
  updateActiveSection();

  document.querySelectorAll("[data-workspace]").forEach(function (button) {
    button.addEventListener("click", function () {
      workspace = button.dataset.workspace;
      document.querySelectorAll("[data-workspace]").forEach(function (item) {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      updateWorkspace();
    });
  });
  function updateWorkspace() {
    const description = document.getElementById("workspaceDescription");
    description.dataset.i18n = "docs.workspace.detail." + workspace;
    description.textContent = dict()[description.dataset.i18n];
  }

  const searchable = Array.from(article.querySelectorAll("h2, h3, p, li[data-i18n], summary, td[data-i18n], dd"));
  searchable.forEach(function (element, index) { if (!element.id) element.id = "doc-text-" + index; });
  function clearHighlights() {
    article.querySelectorAll("mark[data-search]").forEach(function (mark) {
      const parent = mark.parentNode;
      mark.replaceWith(document.createTextNode(mark.textContent));
      parent.normalize();
    });
  }
  function highlight(element, query) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      const value = node.textContent;
      const lower = value.toLocaleLowerCase();
      let start = 0;
      let position = lower.indexOf(query);
      if (position < 0) return;
      const fragment = document.createDocumentFragment();
      while (position >= 0) {
        fragment.append(document.createTextNode(value.slice(start, position)));
        const mark = document.createElement("mark");
        mark.dataset.search = "";
        mark.textContent = value.slice(position, position + query.length);
        fragment.append(mark);
        start = position + query.length;
        position = lower.indexOf(query, start);
      }
      fragment.append(document.createTextNode(value.slice(start)));
      node.replaceWith(fragment);
    });
  }
  function runSearch() {
    clearHighlights();
    searchOpenDetails.forEach(function (detail) { detail.open = false; });
    searchOpenDetails = [];
    matches.replaceChildren();
    const query = search.value.trim().toLocaleLowerCase();
    results.hidden = !query;
    if (!query) { count.textContent = ""; return; }
    closeToc();
    const found = searchable.filter(function (element) { return element.textContent.toLocaleLowerCase().includes(query); });
    count.textContent = found.length ? dict()["docs.search.count"].replace("{count}", found.length) : dict()["docs.search.empty"];
    found.forEach(function (element, index) {
      highlight(element, query);
      const detail = element.closest("details");
      if (detail && !detail.open) { detail.open = true; searchOpenDetails.push(detail); }
      if (index >= 12) return;
      const section = element.closest(".doc-section");
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#" + element.id;
      link.append(document.createTextNode(section.querySelector("h2").textContent));
      const snippet = document.createElement("small");
      const text = element.textContent;
      const offset = Math.max(0, text.toLocaleLowerCase().indexOf(query) - 20);
      snippet.textContent = (offset ? "…" : "") + text.slice(offset, offset + 90) + (text.length > offset + 90 ? "…" : "");
      link.append(snippet);
      link.addEventListener("click", function (event) {
        event.preventDefault();
        results.hidden = true;
        history.pushState(null, "", "#" + section.id);
        element.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
        element.classList.remove("doc-search-target");
        requestAnimationFrame(function () { element.classList.add("doc-search-target"); });
        element.setAttribute("tabindex", "-1");
        element.focus({ preventScroll: true });
      });
      item.append(link);
      matches.append(item);
    });
  }
  search.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(runSearch, 120); });
  search.addEventListener("focus", function () { if (search.value.trim()) runSearch(); });
  document.addEventListener("click", function (event) {
    if (!results.contains(event.target) && !search.contains(event.target)) results.hidden = true;
  });
  document.addEventListener("keydown", function (event) {
    const editing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable;
    if (event.key === "/" && !editing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault(); search.focus();
    }
    if (event.key === "Escape") {
      results.hidden = true;
      if (toc.classList.contains("open")) { closeToc(); toggle.focus(); }
      else if (document.activeElement === search) search.blur();
    }
  });
  document.addEventListener("neptune:language", function () {
    updateWorkspace();
    if (search.value.trim()) runSearch();
  });

  // Include folded explanations when the visitor prints the guide.
  let printClosed = [];
  window.addEventListener("beforeprint", function () {
    printClosed = Array.from(article.querySelectorAll("details:not([open])"));
    printClosed.forEach(function (detail) { detail.open = true; });
  });
  window.addEventListener("afterprint", function () {
    printClosed.forEach(function (detail) { detail.open = false; });
    printClosed = [];
  });
})();
