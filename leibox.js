import { mountStackedMetadata } from "./vendor/leibox/stacked-metadata/StackedMetadataEngine.js";
import { mountInlineTextMorph } from "./vendor/leibox/inline-text-morph/InlineTextMorphEngine.js";
import { mountBrandLineCards } from "./vendor/leibox/brand-line-cards/BrandLineCardsEngine.js";
import { mountFluidTooltip } from "./vendor/leibox/fluid-tooltip/FluidTooltipEngine.js";
import { mountTactilePushButton } from "./vendor/leibox/tactile-push-button/TactilePushButtonEngine.js";

const chinese = "zh-Hans";
const language = () => (document.documentElement.lang === chinese ? "zh" : "en");
const text = (value) => value[language()];
const motionPaused = () => document.documentElement.classList.contains("motion-paused");

const dimensions = [
  {
    letter: "C",
    id: "context",
    accent: "#8f591b",
    node: "#efb456",
    name: { en: "Organizational Context Grounding", zh: "组织上下文锚定" },
    short: { en: "Context grounding", zh: "上下文锚定" },
    tagline: { en: "Turn scattered records into usable evidence.", zh: "把分散的记录转化为可用证据。" },
    path: "M19.28 5.89A9.5 9.5 0 1 0 19.28 18.11L16.6 15.86A6 6 0 1 1 16.6 8.14Z",
    card: { ink: "143,89,27", background: "linear-gradient(180deg,#fffaf1,#f7e7c8)", scrim: "#f7e7c8cc", color: "#0f0d0c", focus: "#8f591b" },
  },
  {
    letter: "M",
    id: "modeling",
    accent: "#9c4d4e",
    node: "#ed8b80",
    name: { en: "Organizational Modeling", zh: "组织建模" },
    short: { en: "Organizational modeling", zh: "组织建模" },
    tagline: { en: "Understand how the organization works.", zh: "理解组织如何运作。" },
    path: "M2 20V4H6.5L12 12.5L17.5 4H22V20H18V9.5L13 16.5H11L6 9.5V20Z",
    card: { ink: "156,77,78", background: "linear-gradient(180deg,#fff8f6,#f6ded8)", scrim: "#f6ded8cc", color: "#0f0d0c", focus: "#9c4d4e" },
  },
  {
    letter: "W",
    id: "work",
    accent: "#7256a4",
    node: "#ad97e5",
    name: { en: "Organizational Work Patterns", zh: "组织工作模式" },
    short: { en: "Work patterns", zh: "工作模式" },
    tagline: { en: "Advance work through verified steps.", zh: "逐步验证，让工作可靠推进。" },
    path: "M1 4H5L7.5 14L10.5 5H13.5L16.5 14L19 4H23L19.5 20H15.5L12 10L8.5 20H4.5Z",
    card: { ink: "114,86,164", background: "linear-gradient(180deg,#faf8ff,#e7e0fa)", scrim: "#e7e0facc", color: "#0f0d0c", focus: "#7256a4" },
  },
  {
    letter: "E",
    id: "evolution",
    accent: "#386c50",
    node: "#8cc39c",
    name: { en: "Organizational Evolution", zh: "组织演进" },
    short: { en: "Evolution", zh: "组织演进" },
    tagline: { en: "Improve capabilities through feedback.", zh: "通过反馈持续改进能力。" },
    path: "M4 4H20V8H8.5V10H18V14H8.5V16H20V20H4Z",
    card: { ink: "56,108,80", background: "linear-gradient(180deg,#f5fbf6,#d8ecde)", scrim: "#d8ecdecc", color: "#0f0d0c", focus: "#386c50" },
  },
];

const dimensionById = Object.fromEntries(dimensions.map((dimension) => [dimension.id, dimension]));

function inject(root, css) {
  const style = document.createElement("style");
  style.textContent = css;
  root.append(style);
}

function tokenMarkup(key) {
  return `<button type="button" class="itm-token" data-group="${key}"><span class="itm-icon-window" aria-hidden="true"></span><span class="itm-text" aria-hidden="true"><span class="itm-label"></span></span><span class="itm-measure" aria-hidden="true"></span></button>`;
}

function badgeIcon(dimension) {
  return `<g><rect x="5" y="5" width="54" height="54" rx="16" fill="${dimension.accent}"/><g transform="translate(15.2 15.2) scale(1.4)" fill="#fff"><path d="${dimension.path}"/></g></g>`;
}

const thesisGroups = [
  { key: "context", label: { en: "Organizational context grounding", zh: "组织上下文锚定" }, words: { en: ["context", "evidence", "records", "history"], zh: ["组织上下文", "组织证据", "组织记录", "组织历史"] } },
  { key: "modeling", label: { en: "Organizational modeling", zh: "组织建模" }, words: { en: ["models", "roles", "rules", "routines"], zh: ["模型", "角色", "规则", "流程"] } },
  { key: "work", label: { en: "Organizational work patterns", zh: "组织工作模式" }, words: { en: ["work", "tasks", "handoffs", "reviews"], zh: ["工作", "任务", "交接", "评审"] } },
  { key: "evolution", label: { en: "Organizational evolution", zh: "组织演进" }, words: { en: ["evolve", "adapt", "improve", "learn"], zh: ["演进", "适应", "改进", "学习"] } },
];

const thesisLines = {
  en: [
    { before: "Ground every decision in ", key: "context", after: "," },
    { before: "build organizational ", key: "modeling", after: "," },
    { before: "carry out ", key: "work", after: " step by step," },
    { before: "and ", key: "evolution", after: " from what happens." },
  ],
  zh: [
    { before: "在", key: "context", after: "中锚定每一次决策，" },
    { before: "构建组织", key: "modeling", after: "，" },
    { before: "一步步推进", key: "work", after: "，" },
    { before: "并从结果中", key: "evolution", after: "。" },
  ],
};

const thesisCss = `
.itm-scene{background:transparent;color:var(--ink);font-family:var(--sans)}
.itm-sentence{left:0;top:0;width:1044px;height:100%;display:grid;align-content:center;justify-items:center;letter-spacing:-.02em}
.itm-token::before{background:#e1e7df}
.itm-token:hover::before{background:#d8e0d6}
.itm-token:active::before{background:#ced8cc}
.itm-token:focus-visible::before{outline:3px solid var(--focus);outline-offset:4px}
`;

function mountThesis() {
  const target = document.getElementById("thesis");
  if (!target) return null;

  const lines = thesisLines[language()];
  const markup = `<div class="itm-scene notranslate" translate="no" aria-label="${text({ en: "The survey in one sentence", zh: "一句话概括本综述" })}"><div class="itm-stage"><div class="itm-sentence">${lines
    .map((line) => `<span class="itm-line"><span aria-hidden="true">${line.before}</span>${tokenMarkup(line.key)}<span aria-hidden="true">${line.after}</span></span>`)
    .join("")}</div></div><span class="itm-accessible itm-sr"></span><span class="itm-status itm-sr" aria-live="polite"></span></div>`;

  const component = mountInlineTextMorph(target, {
    markup,
    height: 420,
    reducedMotion: motionPaused(),
    groups: thesisGroups.map((group) => ({
      key: group.key,
      label: text(group.label),
      initial: 0,
      items: group.words[language()].map((word, index) => ({
        text: word,
        icon: group.key,
        rotation: index % 2 ? -7 : 7,
      })),
    })),
    icons: Object.fromEntries(dimensions.map((dimension) => [dimension.id, badgeIcon(dimension)])),
    sentence: (values) => text({
      en: `Ground every decision in ${values[0]}, build organizational ${values[1]}, carry out ${values[2]} step by step, and ${values[3]} from what happens.`,
      zh: `在${values[0]}中锚定每一次决策，构建组织${values[1]}，一步步推进${values[2]}，并从结果中${values[3]}。`,
    }),
    itemLabel: (group, item, next) => text({
      en: `${item.text} (${group.label}). Show ${next.text}.`,
      zh: `${item.text}（${group.label}）。切换到${next.text}。`,
    }),
  });

  inject(component.root, thesisCss);
  target.hidden = false;
  const bridge = document.getElementById("thesis-bridge");
  if (bridge) bridge.removeAttribute("hidden");
  return component;
}

const venueNames = { emnlp: "EMNLP", naacl: "NAACL", acl: "ACL", findings: "Findings", industry: "Industry" };

function venueFromUrl(href) {
  const url = new URL(href);
  if (url.hostname === "aclanthology.org") {
    const track = (url.pathname.split("/").filter(Boolean)[0] ?? "").split(".")[1] ?? "";
    return track.split("-").map((part) => venueNames[part] ?? part.toUpperCase()).join(" ");
  }
  if (url.hostname === "arxiv.org") return "arXiv";
  if (url.hostname.endsWith("neurips.cc")) return "NeurIPS";
  return url.hostname.replace(/^www\./, "");
}

function readPapers() {
  return [...document.querySelectorAll(".paper-group")].flatMap((group) => {
    const dimension = dimensions.find((candidate) => group.classList.contains(candidate.id));
    if (!dimension) return [];
    return [...group.querySelectorAll("dl > div")].map((row) => {
      const link = row.querySelector("a");
      const question = row.querySelector("dd");
      return {
        dimension,
        name: link.textContent.trim(),
        href: link.href,
        year: row.querySelector("dt span")?.textContent.trim() ?? "",
        venue: venueFromUrl(link.href),
        question: { en: question.textContent.trim(), zh: question.dataset.zh ?? "" },
      };
    });
  });
}

const paperStackCss = `
.sm-scene{background:transparent;min-height:0;padding:2px 0 4px;font-family:var(--sans)}
.sm-scene[data-theme=light]{--sm-bg:var(--surface);--sm-fg:var(--ink);--sm-muted:var(--muted);--sm-tag:var(--paper);--sm-ring:var(--link)}
.sm-list{width:min(680px,100%);transform:none}
.sm-heading{height:auto;margin:0 0 .5rem .1rem;font-size:1rem;letter-spacing:0}
.sm-heading svg{width:1rem;height:1rem}
.sm-row{--sm-phase:1!important;--sm-stack:var(--sm-full)!important}
.sm-title{font-size:1.3rem;letter-spacing:-.02em;font-weight:550}
.sm-title a{color:inherit;text-decoration:none}
.sm-title a:hover{text-decoration:underline;text-underline-offset:.18em}
.sm-title a:focus-visible{outline:2px solid var(--focus);outline-offset:4px;border-radius:.3rem}
.sm-tag{top:1.45rem;height:2.1rem;padding:0 .65rem;gap:.35rem;font-size:.85rem;border:1px solid var(--line)}
.sm-tag>span{opacity:1}
.sm-tag svg{width:1rem;height:1rem}
.sm-row[data-priority=c]{--sm-ring:#8f591b}
.sm-row[data-priority=m]{--sm-ring:#9c4d4e}
.sm-row[data-priority=w]{--sm-ring:#7256a4}
.sm-row[data-priority=e]{--sm-ring:#386c50}
@container (max-width:600px){
  .sm-list{width:100%}
  .sm-row{height:4rem}
  .sm-title{left:2rem;font-size:1.05rem}
  .sm-tag{top:1.05rem;height:1.9rem;padding:0 .55rem;gap:.25rem;font-size:.8rem;max-width:7.5rem}
  .sm-tag svg{width:.9rem;height:.9rem}
  .sm-priority{display:none}
  .sm-progress{top:1.45rem}
}
`;

function mountPapers() {
  const target = document.getElementById("paper-stack");
  const detail = document.getElementById("paper-detail");
  const fallback = document.querySelector(".paper-groups");
  if (!target || !detail || !fallback) return null;

  const papers = readPapers();
  if (!papers.length) return null;

  function renderDetail(index) {
    const paper = papers[index < 0 ? 0 : index];
    detail.className = `paper-detail ${paper.dimension.id}`;
    detail.replaceChildren(...detailNodes(paper));
  }

  function detailNodes(paper) {
    const meta = document.createElement("p");
    meta.className = "paper-detail-meta";
    const mark = document.createElement("span");
    mark.className = "dimension-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = paper.dimension.letter;
    const dimension = document.createElement("span");
    dimension.textContent = text(paper.dimension.name);
    const venue = document.createElement("span");
    venue.className = "paper-detail-venue";
    venue.textContent = `${paper.venue} · ${paper.year}`;
    meta.append(mark, dimension, venue);

    const title = document.createElement("h3");
    const link = document.createElement("a");
    link.href = paper.href;
    link.textContent = paper.name;
    title.append(link);

    const question = document.createElement("p");
    question.className = "paper-detail-question";
    question.textContent = text(paper.question);

    return [meta, title, question];
  }

  const component = mountStackedMetadata(target, {
    theme: "light",
    heading: text({ en: "Eight papers across CMWE", zh: "CMWE 四个维度的八篇论文" }),
    items: papers.map((paper) => ({
      title: paper.name,
      href: paper.href,
      priority: paper.dimension.letter,
      date: paper.year,
      assignee: paper.venue,
    })),
    expanded: 0,
    height: 0,
    reducedMotion: motionPaused(),
    onExpandChange: renderDetail,
  });

  component.root.querySelector(".sm-scene")?.setAttribute("aria-label", text({ en: "Selected papers", zh: "精选论文" }));
  inject(component.root, paperStackCss);
  renderDetail(0);
  target.hidden = false;
  detail.hidden = false;
  fallback.hidden = true;
  return component;
}

const signalCardsCss = `
.motion-body{font-family:var(--sans)}
.motion-frame{transform:none!important}
.gallery{width:100%;min-height:0;padding:0;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}
.card{border-radius:1.25rem}
.caption-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.35rem 1.1rem}
.card-link{color:inherit;font-size:clamp(12px,3.65cqi,15px);line-height:1.4;letter-spacing:-.025em;text-decoration-thickness:1px;text-underline-offset:5px}
${dimensions.map((dimension) => `.card.cmwe-${dimension.id}{--ink:${dimension.card.color};--focus:${dimension.card.focus};--scrim:${dimension.card.scrim};background:${dimension.card.background}}`).join("\n")}
@media (max-width:900px){.gallery{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:600px){.gallery{grid-template-columns:1fr;width:100%;gap:1rem;padding:0}}
`;

function mountCards() {
  const target = document.getElementById("signal-cards");
  if (!target) return null;

  const cards = dimensions.map((dimension) => `
    <article class="card cmwe-${dimension.id}" data-brand="${dimension.id}" aria-labelledby="card-${dimension.id}-name">
      <canvas class="art" aria-hidden="true"></canvas>
      <header class="brand"><svg class="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path></path></svg><h2 id="card-${dimension.id}-name">${text(dimension.short)}</h2></header>
      <div class="caption">
        <p class="tagline">${text(dimension.tagline)}</p>
        <div class="caption-actions">
          <a class="card-link" href="#${dimension.id}">${text({ en: "Read the section", zh: "阅读该部分" })} <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </article>`).join("");

  const markup = `<div class="gallery" role="group" aria-label="${text({ en: "The four CMWE capabilities", zh: "CMWE 的四项能力" })}">${cards}</div>`;

  const component = mountBrandLineCards(target, {
    markup,
    height: 420,
    reducedMotion: motionPaused(),
    detections: false,
    brands: Object.fromEntries(dimensions.map((dimension, index) => [dimension.id, {
      name: text(dimension.short),
      ink: dimension.card.ink,
      seed: [11, 29, 47, 71][index],
      pose: { x: 0.17, y: 0.18, size: 0.66 },
      path: dimension.path,
    }])),
  });

  inject(component.root, signalCardsCss);
  target.hidden = false;
  return component;
}

function mountToc() {
  const target = document.getElementById("toc");
  if (!target) return null;

  const sources = [...document.querySelectorAll(".site-nav a[href^='#']")];
  const sections = sources.map((source) => document.querySelector(source.hash)).filter(Boolean);
  if (!sections.length) return null;

  const list = document.createElement("ol");
  list.className = "toc-list";
  const links = sources.map((source) => {
    const link = document.createElement("a");
    link.href = source.hash;
    const label = document.createElement("span");
    label.className = "toc-label";
    label.textContent = source.textContent.trim();
    const tick = document.createElement("span");
    tick.className = "toc-tick";
    tick.setAttribute("aria-hidden", "true");
    link.append(label, tick);
    const item = document.createElement("li");
    item.append(link);
    list.append(item);
    return link;
  });
  const progress = document.createElement("span");
  progress.className = "toc-progress";
  progress.setAttribute("aria-hidden", "true");
  target.replaceChildren(list, progress);

  let frame = 0;

  function sync() {
    frame = 0;
    const top = window.scrollY;
    const limit = document.documentElement.scrollHeight - window.innerHeight;
    const anchor = top + window.innerHeight * 0.32;
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top + top <= anchor) active = index;
    });
    if (limit <= 0 || top >= limit - 2) active = sections.length - 1;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    target.style.setProperty("--toc-progress", String(limit > 0 ? Math.min(1, top / limit) : 0));
    target.classList.toggle("is-visible", top > window.innerHeight * 0.55);
  }

  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(sync);
  }

  function onClick(event) {
    const index = links.indexOf(event.target.closest("a"));
    if (index < 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    sections[index].scrollIntoView({ behavior: motionPaused() ? "auto" : "smooth", block: "start" });
    window.history.replaceState(window.history.state, "", links[index].hash);
  }

  function onKeydown(event) {
    const index = links.indexOf(document.activeElement);
    if (index < 0) return;
    let next;
    if (event.key === "ArrowDown") next = Math.min(links.length - 1, index + 1);
    else if (event.key === "ArrowUp") next = Math.max(0, index - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = links.length - 1;
    else return;
    event.preventDefault();
    links[next].focus({ preventScroll: true });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  list.addEventListener("click", onClick);
  list.addEventListener("keydown", onKeydown);
  target.hidden = false;
  sync();

  return {
    update: sync,
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      target.replaceChildren();
      target.hidden = true;
    },
  };
}

let components = [];

function mountLanguageSwitch() {
  const switcher = document.querySelector(".language-switch");
  const buttons = switcher ? Array.from(switcher.querySelectorAll("[data-language]")) : [];
  if (buttons.length === 0) return null;
  return mountTactilePushButton(switcher, { light: true, buttons });
}

const coverageTipCss = `
.ft-tooltip{--ft-h:2.6rem;--ft-pad:.95rem;--ft-fs:.95rem;position:absolute;left:0;top:0;width:12rem;height:var(--ft-h);overflow:hidden;border-radius:calc(var(--ft-h)/2);background:#17211c;color:#f3f6f3;box-shadow:0 12px 30px rgba(15,29,23,.24);pointer-events:none;opacity:0;will-change:transform,width,opacity}
.ft-label-track{position:absolute;left:var(--ft-pad);top:0;will-change:transform}
.ft-label-row{position:absolute;left:0;top:0;display:flex;align-items:center;gap:.7rem;height:var(--ft-h);width:max-content;white-space:nowrap;font-size:var(--ft-fs);font-weight:600;letter-spacing:-.01em}
.ft-label-row kbd{min-width:1.5rem;padding:.22rem .35rem;border-radius:.5rem;background:rgba(255,255,255,.14);color:#cdd8d0;font-family:inherit;font-size:.78rem;font-weight:700;text-align:center}
@media (max-width:30rem){.ft-tooltip{--ft-h:2.3rem;--ft-pad:.75rem;--ft-fs:.85rem}}
`;

function mountCoverageTip() {
  const table = document.getElementById("benchmark-table");
  const section = table?.closest(".benchmark");
  if (!table || !section) return null;

  const headings = Array.from(table.querySelectorAll("thead th[data-dimension]"));
  if (headings.length === 0) return null;

  const items = headings.map((heading) => ({
    id: heading.dataset.dimension,
    label: heading.getAttribute("aria-label"),
    shortcut: heading.dataset.dimension,
  }));
  const rows = items
    .map((item) => `<div class="ft-label-row" data-label="${item.id}" aria-hidden="true"><span class="ft-label">${item.label}</span><kbd>${item.shortcut}</kbd></div>`)
    .join("");

  const host = document.createElement("div");
  host.id = "coverage-tip";
  section.append(host);

  const component = mountFluidTooltip(host, {
    triggers: headings,
    items,
    gap: 10,
    reducedMotion: motionPaused(),
    css: coverageTipCss,
    markup: `<div class="ft-tooltip" role="tooltip" aria-hidden="true"><div class="ft-label-track">${rows}</div></div>`,
  });
  inject(component.root, ".motion-frame,.motion-body{overflow:visible}");

  const scroller = table.closest(".table-scroll");
  const refit = () => component.refit();
  scroller?.addEventListener("scroll", refit, { passive: true });
  window.addEventListener("resize", refit);

  return {
    update: (next) => component.update(next),
    destroy() {
      scroller?.removeEventListener("scroll", refit);
      window.removeEventListener("resize", refit);
      component.destroy();
      host.remove();
    },
  };
}

const heroCursors = [
  { selector: ".hero-actions .button-secondary", name: "Lei", color: "#0d99ff" },
  { selector: ".hero-actions .button-primary", name: "Ada", color: "#9747ff" },
  { selector: ".hero-actions .button-outline", name: "Kai", color: "#ff24bd" },
];

const cursorTiming = { fadeIn: 0.45, press: 0.15, drag: 0.9, ripple: 0.45, hold: 1.9, fadeOut: 0.5 };
const frameInset = 4;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (value) => Math.max(0, Math.min(1, value));

const cursorArrow =
  '<svg class="hero-cursor-arrow" width="14" height="20" viewBox="0 0 14 20"><path d="M0 0V18.2L5.1 13.4H12.9Z" fill="var(--cursor)" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const cursorCross =
  '<svg class="hero-cursor-cross" width="18" height="18" viewBox="-9 -9 18 18"><path d="M0-9V9M-9 0H9" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0-9V9M-9 0H9" stroke="#111" stroke-width="1.6" stroke-linecap="round"/></svg>';

function mountHeroFrames() {
  if (motionPaused()) return null;

  const hosts = heroCursors
    .map(({ selector, name, color }) => {
      const button = document.querySelector(selector);
      if (!button) return null;

      const host = document.createElement("span");
      host.className = "hero-frame";
      button.before(host);
      host.append(button);

      const box = document.createElement("span");
      box.className = "hero-frame-box";
      box.setAttribute("aria-hidden", "true");
      box.innerHTML =
        '<i class="hero-frame-handle hero-frame-handle-tl"></i><i class="hero-frame-handle hero-frame-handle-tr"></i><i class="hero-frame-handle hero-frame-handle-bl"></i><i class="hero-frame-handle hero-frame-handle-br"></i><span class="hero-frame-size"></span>';

      const cursor = document.createElement("span");
      cursor.className = "hero-cursor";
      cursor.setAttribute("aria-hidden", "true");
      cursor.style.setProperty("--cursor", color);
      cursor.innerHTML = `${cursorArrow}${cursorCross}<span class="hero-cursor-tag">${name}</span><span class="hero-cursor-ripple"></span>`;

      host.append(box, cursor);
      button.classList.add("is-framing");
      for (const child of button.children) child.style.clipPath = "inset(-10px 100% -10px 0)";
      return {
        host,
        button,
        box,
        size: box.querySelector(".hero-frame-size"),
        cursor,
        ripple: cursor.querySelector(".hero-cursor-ripple"),
      };
    })
    .filter(Boolean);

  if (hosts.length === 0) return null;

  const { fadeIn, press, drag, ripple, hold, fadeOut } = cursorTiming;
  const dragStart = fadeIn + press;
  const release = dragStart + drag;
  const fadeStart = release + hold;
  const total = fadeStart + fadeOut;
  let frame = 0;

  function draw(now) {
    const t = (now - start) / 1000;
    if (t >= total) {
      hide();
      return;
    }

    const growth = easeInOut(clamp01((t - dragStart) / drag));
    const alpha = t < fadeIn ? t / fadeIn : t > fadeStart ? clamp01((total - t) / fadeOut) : 1;
    const rippleK = (t - release) / ripple;
    const holding = t >= fadeIn && t < release;

    for (const item of hosts) {
      const width = (item.button.offsetWidth + frameInset * 2) * growth;
      const height = (item.button.offsetHeight + frameInset * 2) * growth;
      item.box.style.width = `${width}px`;
      item.box.style.height = `${height}px`;
      item.box.style.opacity = t < dragStart ? 0 : alpha;
      item.size.textContent = `${Math.round(width)} × ${Math.round(height)}`;
      item.cursor.style.transform = `translate(${width - frameInset}px, ${height - frameInset}px)`;
      item.cursor.style.opacity = alpha;
      item.cursor.classList.toggle("is-cross", holding);
      item.cursor.classList.toggle("is-down", holding);
      item.button.classList.toggle("is-framing", t < release);

      const edge = item.host.getBoundingClientRect().left + width - frameInset;
      for (const child of item.button.children) {
        const hidden = Math.max(0, child.getBoundingClientRect().right - edge);
        child.style.clipPath = `inset(-10px ${hidden}px -10px 0)`;
      }

      if (rippleK >= 0 && rippleK <= 1) {
        const radius = 3 + 14 * rippleK;
        item.ripple.style.width = item.ripple.style.height = `${radius * 2}px`;
        item.ripple.style.left = item.ripple.style.top = `${-radius}px`;
        item.ripple.style.opacity = (1 - rippleK) * 0.7;
      } else {
        item.ripple.style.opacity = 0;
      }
    }

    frame = requestAnimationFrame(draw);
  }

  function reveal() {
    for (const item of hosts) {
      item.button.classList.remove("is-framing");
      for (const child of item.button.children) child.style.clipPath = "";
    }
  }

  function hide() {
    cancelAnimationFrame(frame);
    frame = 0;
    reveal();
    for (const item of hosts) {
      item.box.style.opacity = 0;
      item.cursor.style.opacity = 0;
    }
  }

  let start = 0;
  frame = requestAnimationFrame((now) => {
    start = now;
    draw(now);
  });

  return {
    update(next) {
      if (next?.reducedMotion) hide();
    },
    destroy() {
      cancelAnimationFrame(frame);
      reveal();
      for (const item of hosts) item.host.replaceWith(item.button);
    },
  };
}

function mountAll() {
  components.forEach((component) => component.destroy());
  components = [mountThesis(), mountPapers(), mountCards(), mountToc(), mountCoverageTip(), mountLanguageSwitch(), mountHeroFrames()].filter(Boolean);
}

mountAll();

new MutationObserver(mountAll).observe(document.documentElement, { attributeFilter: ["lang"] });
new MutationObserver(() => {
  const reducedMotion = motionPaused();
  components.forEach((component) => component.update({ reducedMotion }));
}).observe(document.documentElement, { attributeFilter: ["class"] });
