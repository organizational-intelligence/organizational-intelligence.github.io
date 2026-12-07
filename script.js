const chineseLocale = "zh-Hans";
const messages = {
  en: {
    benchmarkCount: (visible, total) => `Showing ${visible} of ${total} benchmarks`,
    indirectCount: (count) => `+${count} indirect`,
    coverageCount: (explicit, indirect) =>
      `${explicit} explicit evaluations${indirect ? `, ${indirect} with indirect evidence` : ""}`,
    copied: "BibTeX copied.",
    selected: "BibTeX selected. Use your device’s copy command.",
  },
  [chineseLocale]: {
    benchmarkCount: (visible, total) => `显示 ${visible} 项基准，共 ${total} 项`,
    indirectCount: (count) => `另有 ${count} 项间接证据`,
    coverageCount: (explicit, indirect) =>
      `${explicit} 项直接评估${indirect ? `，另有 ${indirect} 项间接证据` : ""}`,
    copied: "已复制 BibTeX。",
    selected: "已选中 BibTeX，请使用设备的复制命令。",
  },
};

function setupLanguage(onChange) {
  const switcher = document.querySelector(".language-switch");
  const buttons = Array.from(switcher.querySelectorAll("[data-language]"));
  const translations = Array.from(document.querySelectorAll("[data-zh]"), (element) => ({
    element,
    english: element.textContent,
    chinese: element.dataset.zh,
  }));
  const translatedAttributes = ["aria-label", "alt", "content", "placeholder"].flatMap((name) =>
    Array.from(document.querySelectorAll(`[data-zh-${name}]`), (element) => ({
      element,
      name,
      english: element.getAttribute(name),
      chinese: element.getAttribute(`data-zh-${name}`),
    })),
  );
  let renderedLanguage;

  function setLanguage(language) {
    if (renderedLanguage === language) return;
    renderedLanguage = language;
    const isChinese = language === chineseLocale;
    document.documentElement.lang = language;
    for (const { element, english, chinese } of translations) {
      element.textContent = isChinese ? chinese : english;
    }
    for (const { element, name, english, chinese } of translatedAttributes) {
      element.setAttribute(name, isChinese ? chinese : english);
    }
    const next = isChinese ? "en" : chineseLocale;
    for (const button of buttons) {
      button.dataset.language = next;
      const label = button.querySelector(".button-inner span") ?? button;
      label.textContent = next === chineseLocale ? "中文" : "EN";
    }
    onChange(messages[language]);
  }

  function syncLanguageFromUrl() {
    const parameter = new URLSearchParams(window.location.search).get("lang");
    if (parameter === "zh") {
      setLanguage(chineseLocale);
    } else if (parameter === "en" || window.location.protocol !== "file:") {
      setLanguage("en");
    } else {
      setLanguage(document.documentElement.lang);
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const language = button.dataset.language;
      if (language === document.documentElement.lang) return;
      const url = new URL(window.location.href);
      url.searchParams.set("lang", language === chineseLocale ? "zh" : "en");
      if (url.protocol !== "file:") window.history.replaceState(window.history.state, "", url);
      setLanguage(language);
    });
  }

  window.addEventListener("popstate", syncLanguageFromUrl);
  syncLanguageFromUrl();
  switcher.hidden = false;
}

function setCurrentSection() {
  const current = window.location.hash;
  for (const link of document.querySelectorAll(".site-nav a")) {
    if (link.hash === current) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function setupBenchmarks() {
  const table = document.getElementById("benchmark-table");
  const form = document.getElementById("benchmark-filters");
  const count = document.getElementById("benchmark-count");
  const empty = document.getElementById("benchmark-empty");
  const summary = document.getElementById("coverage-summary");
  const scrollRegion = table.closest(".table-scroll");
  const query = form.elements.namedItem("query");
  const dimension = form.elements.namedItem("dimension");
  const status = form.elements.namedItem("status");
  const headings = Array.from(table.querySelectorAll("[data-dimension]"));
  const body = table.tBodies[0];
  const coverageMarkers = Array.from(body.querySelectorAll("[data-coverage]"));
  const rows = Array.from(body.rows, (row) => {
    const marks = Array.from(row.querySelectorAll("[data-coverage]"));
    return {
      element: row,
      name: normalizeBenchmarkName(row.cells[0].textContent),
      coverage: Object.fromEntries(headings.map((heading, index) => [
        heading.dataset.dimension,
        marks[index].dataset.coverage,
      ])),
    };
  });

  const summaryItems = headings.map((heading) => {
    const key = heading.dataset.dimension;
    const explicit = rows.filter((row) => row.coverage[key] === "explicit").length;
    const indirect = rows.filter((row) => row.coverage[key] === "indirect").length;
    const item = document.createElement("li");
    const value = document.createElement("strong");
    const name = document.createElement("span");
    const description = document.createElement("span");
    value.setAttribute("aria-hidden", "true");
    value.textContent = explicit;
    const partial = indirect ? document.createElement("small") : null;
    if (partial) value.append(partial);
    description.className = "sr-only";
    item.append(value, name, description);
    summary.append(item);
    return { heading, explicit, indirect, name, partial, description };
  });
  let locale = messages.en;
  let visible = rows.length;

  function updateCount() {
    count.textContent = locale.benchmarkCount(visible, rows.length);
  }

  function filterRows() {
    const term = normalizeBenchmarkName(query.value);
    const key = dimension.value;
    status.disabled = key === "";
    visible = 0;

    for (const row of rows) {
      const match = row.name.includes(term) && (!key || row.coverage[key] === status.value);
      row.element.hidden = !match;
      visible += Number(match);
    }

    updateCount();
    empty.hidden = visible > 0;
    scrollRegion.scrollTop = 0;
  }

  query.addEventListener("input", filterRows);
  dimension.addEventListener("change", filterRows);
  status.addEventListener("change", filterRows);
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("reset", () => requestAnimationFrame(filterRows));
  filterRows();
  summary.hidden = false;
  form.hidden = false;

  return (strings) => {
    locale = strings;
    const labels = Object.fromEntries(Array.from(status.options, (option) => [option.value, option.text]));
    for (const mark of coverageMarkers) {
      mark.nextElementSibling.textContent = labels[mark.dataset.coverage];
    }
    for (const { heading, explicit, indirect, name, partial, description } of summaryItems) {
      name.textContent = heading.getAttribute("aria-label");
      if (partial) partial.textContent = locale.indirectCount(indirect);
      description.textContent = locale.coverageCount(explicit, indirect);
    }
    updateCount();
  };
}

function normalizeBenchmarkName(name) {
  return name.normalize("NFKC").trim().toLowerCase().replaceAll("τ", "tau");
}

function setupFigureDialog() {
  const dialog = document.getElementById("figure-dialog");
  if (typeof dialog.showModal !== "function") return;

  const image = dialog.querySelector("img");
  const title = document.getElementById("figure-dialog-title");
  const fullSize = document.getElementById("figure-full-size");
  let trigger;

  function updateDescription() {
    if (!trigger) return;
    const figure = trigger.closest("figure");
    title.textContent = figure.querySelector("figcaption > span").textContent;
    image.alt = figure.querySelector("img").alt;
  }

  for (const link of document.querySelectorAll("[data-enlarge]")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      trigger = link;
      updateDescription();
      image.src = link.href;
      fullSize.href = link.href;
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) {
      dialog.close();
    }
  });

  dialog.addEventListener("close", () => {
    if (!dialog.open) trigger?.focus({ preventScroll: true });
  });

  return updateDescription;
}

function setupCitationCopy() {
  const button = document.querySelector("[data-copy]");
  const citation = document.querySelector("#bibtex code");
  const status = document.getElementById("copy-status");
  let locale = messages.en;
  let result;
  button.hidden = false;

  function updateStatus() {
    status.textContent = result ? locale[result] : "";
  }

  button.addEventListener("click", async () => {
    result = undefined;
    updateStatus();
    try {
      await navigator.clipboard.writeText(citation.textContent);
      result = "copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      result = "selected";
    }
    updateStatus();
  });

  return (strings) => {
    locale = strings;
    updateStatus();
  };
}

function setupMotion() {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const button = document.querySelector(".motion-toggle");
  const map = document.querySelector(".map");
  const header = document.querySelector(".site-header");
  const animations = new Set();
  let paused = false;

  function syncMotion() {
    const disabled = paused || preference.matches;
    root.classList.toggle("motion-paused", disabled);
    button.setAttribute("aria-pressed", String(paused));
    button.hidden = preference.matches;
    if (disabled) {
      for (const animation of animations) animation.finish();
    }
  }

  button.addEventListener("click", () => {
    paused = !paused;
    syncMotion();
  });
  preference.addEventListener("change", syncMotion);
  syncMotion();

  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      revealObserver.unobserve(entry.target);
      if (preference.matches || paused) continue;
      const animation = entry.target.animate([
        { opacity: 0, transform: "translateY(20px)" },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 700, easing: "cubic-bezier(.22, 1, .36, 1)" });
      animations.add(animation);
      animation.addEventListener("finish", () => animations.delete(animation), { once: true });
    }
  }, { threshold: .08 });
  for (const element of document.querySelectorAll(".section-intro, .paper-figure, .timeline > div, .dimension-copy, .evolution-list, .paper-group, .quality-list, .benchmark, .agenda-grid article, .citation-grid > div")) {
    revealObserver.observe(element);
  }

  const mapObserver = new IntersectionObserver(([entry]) => {
    map.classList.toggle("is-in-view", entry.isIntersecting);
  });
  mapObserver.observe(map);

  let scrollPending = false;
  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
    scrollPending = false;
  }
  window.addEventListener("scroll", () => {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(updateHeader);
  }, { passive: true });
  updateHeader();
}

setupMotion();
window.addEventListener("hashchange", setCurrentSection);
setCurrentSection();
const localizeBenchmarks = setupBenchmarks();
const localizeFigure = setupFigureDialog();
const localizeCitation = setupCitationCopy();
setupLanguage((strings) => {
  localizeBenchmarks(strings);
  localizeFigure?.();
  localizeCitation(strings);
});
