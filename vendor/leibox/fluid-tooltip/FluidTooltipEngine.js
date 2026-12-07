// src/lib/motion-core/fluid-tooltip.mjs
import { gsap } from "gsap";
import { createSurface } from "./motion-runtime.js";

function createFluidTooltip(target, initial, defaults) {
  const external = Array.isArray(initial?.triggers) && initial.triggers.length > 0;
  const css = initial?.css ?? defaults.css;
  const markup = initial?.markup ?? defaults.markup;
  const logoSrc = initial?.logo ?? defaults.logo;
  let items = initial?.items ?? defaults.items;
  let gap = initial?.gap ?? 10;

  const scope = createSurface(target, { css, markup, width: 1288, height: external ? 0 : 1080, responsive: external }, initial);
  const { root, on } = scope;
  const scene = root.querySelector(".ft-scene"), stage = root.querySelector(".ft-stage");
  const rail = root.querySelector(".ft-rail"), tip = root.querySelector(".ft-tooltip"), track = root.querySelector(".ft-label-track");
  const buttons = external ? [...initial.triggers] : [...root.querySelectorAll(".ft-trigger")];
  const rows = [...root.querySelectorAll(".ft-label-row")], logo = root.querySelector(".ft-logo");
  const state = { x: 0, y: 0, track: 0, width: 252, opacity: 0 }, centers = [], widths = [], tops = [], lefts = [], xs = [];
  const paintingReady = Promise.resolve();
  let options = { ...initial }, active = items.some((item) => item.id === initial?.active) ? initial.active : items[0]?.id;
  let hint = -1, tween = null, hideTimer = 0, dead = false, ready = false;
  tip.id = "ft-tip-" + Math.random().toString(36).slice(2, 10);

  function paint() {
    if (dead) return;
    tip.style.transform = `translate(${state.x}px, ${state.y}px)`;
    tip.style.width = state.width + "px";
    tip.style.opacity = String(state.opacity);
    track.style.transform = external ? `translate(${-state.track}px, 0px)` : `translateY(${-state.y}px)`;
    if (scene) {
      scene.dataset.tooltipY = state.y.toFixed(3);
      scene.dataset.tooltipWidth = state.width.toFixed(3);
    }
  }
  function cancelHide() {
    if (hideTimer) {
      scope.clearTimeout(hideTimer);
      hideTimer = 0;
    }
  }
  function highlight(immediate = false) {
    if (external) return;
    buttons.forEach((button, index) => {
      const selected = items[index]?.id === active;
      button.setAttribute("aria-current", selected ? "page" : "false");
      const backgroundColor = selected ? "rgba(255,255,255,.11)" : index === hint ? "rgba(255,255,255,.025)" : "rgba(255,255,255,0)";
      if (immediate || scope.reduced()) gsap.set(button, { backgroundColor });
      else gsap.to(button, { backgroundColor, duration: 0.13, overwrite: true });
    });
  }
  function targetState(index) {
    if (!external) return { x: 0, y: centers[index] - 43, width: widths[index], opacity: 1 };
    return { x: xs[index], y: tops[index], track: lefts[index], width: widths[index], opacity: 1 };
  }
  function show(index, immediate = false) {
    if (dead || index < 0 || index >= items.length) return;
    cancelHide();
    hint = index;
    if (scene) scene.dataset.hint = items[index].id;
    tip.setAttribute("aria-label", rows[index].querySelector(".ft-label").textContent);
    if (!external) {
      tip.setAttribute("aria-hidden", "false");
      buttons.forEach((button, i) => {
        if (i === index) button.setAttribute("aria-describedby", tip.id);
        else button.removeAttribute("aria-describedby");
      });
    }
    if (!ready) return;
    tween?.kill();
    highlight(immediate);
    const next = targetState(index);
    if (immediate || scope.reduced()) {
      Object.assign(state, next);
      paint();
      return;
    }
    const first = state.opacity < 0.01;
    if (first) {
      state.x = next.x;
      state.y = next.y;
      state.track = next.track;
      state.width = next.width;
      paint();
    }
    tween = gsap.to(state, { ...next, duration: first ? 0.15 : 0.43, ease: first ? "power2.out" : "expo.out", overwrite: true, onUpdate: paint });
  }
  function hide(immediate = false) {
    cancelHide();
    hint = -1;
    if (scene) scene.dataset.hint = "none";
    if (!external) {
      tip.setAttribute("aria-hidden", "true");
      buttons.forEach((button) => button.removeAttribute("aria-describedby"));
    }
    tween?.kill();
    highlight(immediate);
    if (immediate || scope.reduced()) {
      state.opacity = 0;
      paint();
    } else tween = gsap.to(state, { opacity: 0, duration: 0.15, ease: "power2.out", onUpdate: paint });
  }
  function leave() {
    cancelHide();
    hideTimer = scope.setTimeout(() => {
      hideTimer = 0;
      const focused = buttons.indexOf(root.activeElement);
      if (focused >= 0) show(focused);
      else hide();
    }, 75);
  }
  function select(index) {
    const next = items[index].id, changed = next !== active;
    active = next;
    if (scene) scene.dataset.active = active;
    highlight();
    show(index);
    if (changed) options.onSelect?.(active);
  }
  function fit() {
    if (dead) return;
    if (external) {
      const pad = track.offsetLeft;
      const room = scope.frame.clientWidth;
      let cursor = 0;
      buttons.forEach((button, index) => {
        const rect = scope.rect(button);
        const rowWidth = rows[index].offsetWidth;
        const width = Math.ceil(Math.min(rowWidth + pad * 2, room));
        const centered = rect.left + rect.width / 2 - width / 2;
        widths[index] = width;
        lefts[index] = Math.round(cursor);
        cursor += rowWidth + pad;
        xs[index] = Math.round(Math.min(Math.max(centered, 0), Math.max(0, room - width)));
        tops[index] = Math.round(rect.bottom + gap);
        rows[index].style.left = lefts[index] + "px";
      });
    } else {
      stage.style.setProperty("--ft-fit", String(Math.min(1, scene.clientHeight / 1080)));
      buttons.forEach((button, index) => {
        centers[index] = rail.offsetTop + button.offsetTop + button.offsetHeight / 2;
        rows[index].style.top = centers[index] - 43 + "px";
        widths[index] = Math.ceil(rows[index].offsetWidth + 64);
      });
    }
    if (ready && hint >= 0) {
      tween?.kill();
      Object.assign(state, targetState(hint));
      tip.setAttribute("aria-label", rows[hint].querySelector(".ft-label").textContent);
    }
    paint();
  }
  function profile() {
    if (external || !logo) return;
    const label = options.profileLabel ?? "LeiBox";
    rows[5]?.querySelector(".ft-label").replaceChildren(label);
    buttons[5]?.setAttribute("aria-label", label);
    logo.src = options.logoSrc || logoSrc;
  }
  buttons.forEach((button, index) => {
    on(button, "pointerenter", (event) => {
      if (!external && event.pointerType === "touch") return;
      show(index);
    });
    on(button, "pointerleave", (event) => {
      if (!external && event.pointerType === "touch") return;
      leave();
    });
    if (external) return;
    on(button, "focus", () => show(index));
    on(button, "blur", leave);
    on(button, "click", () => select(index));
    on(button, "keydown", (event) => {
      let next = index;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % buttons.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index + buttons.length - 1) % buttons.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = buttons.length - 1;
      else if (event.key === "Escape") {
        event.preventDefault();
        hide(true);
        return;
      } else return;
      event.preventDefault();
      buttons[next].focus();
    });
  });
  if (!external) {
    on(scene, "pointerdown", (event) => {
      if (!event.target.closest(".ft-trigger")) {
        root.activeElement?.blur();
        hide();
      }
    });
    on(scene, "keydown", (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      const index = Number(event.key) - 1;
      if (index >= 0 && index < 5) {
        event.preventDefault();
        buttons[index].focus();
        select(index);
      }
    });
    on(logo, "error", () => {
      if (logo.src !== logoSrc) logo.src = logoSrc;
    });
  }
  on(scope.document, "pointerdown", (event) => {
    if (external) {
      if (!buttons.some((button) => button.contains(event.target))) hide();
      return;
    }
    if (!event.composedPath().includes(scope.element)) hide();
  });
  const media = scope.matchMedia("(prefers-reduced-motion: reduce)");
  on(media, "change", () => {
    scope.controller.update({});
    if (scope.reduced()) {
      tween?.kill();
      gsap.killTweensOf(buttons);
      if (hint >= 0) show(hint, true);
      else hide(true);
    }
  });
  on(scope.document, "visibilitychange", () => {
    if (scope.document.hidden) {
      cancelHide();
      tween?.pause();
    } else tween?.resume();
  });
  const resize = new scope.ResizeObserver(fit);
  resize.observe(external ? scope.frame : scene);
  scope.addCleanup(() => resize.disconnect());
  profile();
  fit();
  highlight(true);
  if (scene) {
    scene.dataset.active = active;
    scene.dataset.hint = "none";
  }
  tip.setAttribute("aria-hidden", "true");
  scope.ready();
  Promise.all([scope.document.fonts.ready, paintingReady]).then(() => {
    if (dead) return;
    ready = true;
    fit();
    if (scene) scene.dataset.ready = "true";
    scope.body.dataset.motionReady = "true";
  });
  scope.addCleanup(() => {
    dead = true;
    cancelHide();
    tween?.kill();
    gsap.killTweensOf([state, ...buttons]);
  });
  return { ...scope.controller, refit: fit, update(next) {
    if (dead) return;
    options = { ...options, ...next };
    scope.controller.update(next);
    if (next.items) {
      items = next.items;
      rows.forEach((row, index) => {
        const item = items[index];
        if (!item) return;
        row.querySelector(".ft-label").textContent = item.label;
        const shortcut = row.querySelector("kbd");
        if (shortcut) shortcut.textContent = item.shortcut ?? "";
      });
    }
    if (next.gap !== void 0) gap = next.gap;
    if (next.reducedMotion !== void 0 && scope.reduced()) {
      tween?.kill();
      gsap.killTweensOf(buttons);
      if (hint < 0) state.opacity = 0;
    }
    if (items.some((item) => item.id === next.active)) {
      active = next.active;
      if (scene) scene.dataset.active = active;
      highlight();
    }
    if (next.profileLabel !== void 0 || next.logoSrc !== void 0) profile();
    fit();
  } };
}

// src/lib/motion-core/fluid-tooltip-entry.js
const CSS = ".ft-scene{position:relative;width:100%;height:var(--motion-height,1080px);overflow:hidden;isolation:isolate;background:#35363a;color:#f2f2f3;font-family:FluidTooltipInter,Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased}\n.ft-stage{position:absolute;left:50%;top:50%;width:1288px;height:1080px;background:var(--ft-painting,none) center/cover no-repeat;transform:translate(-50%,-50%) scale(var(--ft-fit,1));transform-origin:center;isolation:isolate}\n.ft-panel{position:absolute;inset:0 0 0 194px;border-left:2px solid #ffffff20;background:#35363a;box-shadow:-20px 0 46px #00000030}\n.ft-grain{position:absolute;inset:0;pointer-events:none;opacity:.024;z-index:4;background-image:var(--ft-grain)}\n.ft-rail{position:absolute;left:236px;top:218px;display:flex;flex-direction:column;gap:9px;width:100px}\n.ft-trigger{position:relative;display:grid;place-items:center;flex:0 0 100px;width:100px;height:100px;padding:0;border:0;border-radius:35px;background:transparent;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}\n.ft-trigger:focus-visible{outline:3px solid #e9edf7;outline-offset:5px}.ft-trigger svg{width:44px;height:44px;pointer-events:none}.ft-trigger[data-item=tasks] svg path:first-child{fill:currentColor;stroke:none}.ft-trigger[data-item=tasks] svg path:last-child{stroke-dasharray:36 3 1.7 3 1.7 3}.ft-trigger[data-item=focus] svg circle:last-child{fill:currentColor}\n.ft-logo{display:block;width:66px;height:66px;object-fit:contain;border:1px solid #ffffff50;border-radius:50%;background:#fff;padding:4px;pointer-events:none}\n.ft-tooltip{position:absolute;left:356px;top:0;width:252px;height:86px;overflow:hidden;border-radius:43px;background:#1e1e23;box-shadow:0 6px 22px #1b203a12;pointer-events:none;opacity:0;will-change:transform,width,opacity}\n.ft-label-track{position:absolute;left:32px;top:0;will-change:transform}.ft-label-row{position:absolute;left:0;display:flex;align-items:center;gap:18px;height:86px;width:max-content;white-space:nowrap;font-size:38px;font-weight:600;line-height:46px;letter-spacing:-.8px}\n.ft-label-row kbd{min-width:75px;padding:0;background:none;border:0;font:600 38px/46px FluidTooltipInter,Arial,Helvetica,sans-serif;letter-spacing:-1.2px;color:#89898e}\n.ft-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n\n.ft-scene{--ft-grain:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22180%22%3E%3Cfilter%20id%3D%22n%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%22.8%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22%20seed%3D%2217%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23n)%22%20opacity%3D%22.7%22%2F%3E%3C%2Fsvg%3E\")}";
const MARKUP = "<main class=\"ft-scene notranslate\" translate=\"no\" aria-label=\"Fluid navigation tooltips\"><div class=\"ft-stage\"><div class=\"ft-panel\" aria-hidden=\"true\"></div><nav class=\"ft-rail\" aria-label=\"Workspace shortcuts\"><button type=\"button\" class=\"ft-trigger\" data-item=\"today\" aria-label=\"Today\" aria-keyshortcuts=\"Meta+1 Control+1\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"44\" height=\"44\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-sun-medium\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"></circle><path d=\"M12 3v1\"></path><path d=\"M12 20v1\"></path><path d=\"M3 12h1\"></path><path d=\"M20 12h1\"></path><path d=\"m18.364 5.636-.707.707\"></path><path d=\"m6.343 17.657-.707.707\"></path><path d=\"m5.636 5.636.707.707\"></path><path d=\"m17.657 17.657.707.707\"></path></svg></button><button type=\"button\" class=\"ft-trigger\" data-item=\"tasks\" aria-label=\"Tasks\" aria-keyshortcuts=\"Meta+2 Control+2\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"44\" height=\"44\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-chart-pie\" aria-hidden=\"true\"><path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\"></path><path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\"></path></svg></button><button type=\"button\" class=\"ft-trigger\" data-item=\"calendar\" aria-label=\"Calendar\" aria-keyshortcuts=\"Meta+3 Control+3\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"44\" height=\"44\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-calendar\" aria-hidden=\"true\"><path d=\"M8 2v4\"></path><path d=\"M16 2v4\"></path><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"></rect><path d=\"M3 10h18\"></path></svg></button><button type=\"button\" class=\"ft-trigger\" data-item=\"focus\" aria-label=\"Focus\" aria-keyshortcuts=\"Meta+4 Control+4\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"44\" height=\"44\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-circle-dot\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><circle cx=\"12\" cy=\"12\" r=\"1\"></circle></svg></button><button type=\"button\" class=\"ft-trigger\" data-item=\"settings\" aria-label=\"Settings\" aria-keyshortcuts=\"Meta+5 Control+5\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"44\" height=\"44\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-settings\" aria-hidden=\"true\"><path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"></path><circle cx=\"12\" cy=\"12\" r=\"3\"></circle></svg></button><button type=\"button\" class=\"ft-trigger\" data-item=\"profile\" aria-label=\"LeiBox\"><img class=\"ft-logo\" src=\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJMZWlCb3giPjx0aXRsZT5MZWlCb3g8L3RpdGxlPjxwYXRoIGZpbGw9IiMwMDAiIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMjEyIDU5LjQwMyBBODggODggMCAwIDEgMzAwIDU5LjQwMyBMNDA0LjI1OCAxMTkuNTk3IEE4OCA4OCAwIDAgMSA0NDguMjU4IDE5NS44MDcgTDQ0OC4yNTggMzE2LjE5MyBBODggODggMCAwIDEgNDA0LjI1OCAzOTIuNDAzIEwzMDAgNDUyLjU5NyBBODggODggMCAwIDEgMjEyIDQ1Mi41OTcgTDEwNy43NDIgMzkyLjQwMyBBODggODggMCAwIDEgNjMuNzQyIDMxNi4xOTMgTDYzLjc0MiAxOTUuODA3IEE4OCA4OCAwIDAgMSAxMDcuNzQyIDExOS41OTcgWiBNMjQ3IDI3My42MTg4MDIxNTQgTDI0NyAzOTIuNjE4ODAyMTU0IEEyNyAyNyAwIDAgMCAyODcuNSA0MTYuMDAxNDg4MDU2IEwzOTAuNTU3MDIzMDUgMzU2LjUwMTQ4ODA1NiBBMjcgMjcgMCAwIDAgMzYzLjU1NzAyMzA1IDMwOS43MzYxMTYyNTIgTDMwMSAzNDUuODUzNDMwMzUgTDMwMSAyNzMuNjE4ODAyMTU0IEEyNyAyNyAwIDAgMCAyNDcgMjczLjYxODgwMjE1NCBaIi8+PC9zdmc+Cg==\" alt=\"\" draggable=\"false\"/></button></nav><div class=\"ft-tooltip\" role=\"tooltip\" aria-hidden=\"true\"><div class=\"ft-label-track\"><div class=\"ft-label-row\" data-label=\"today\" aria-hidden=\"true\"><span class=\"ft-label\">Today</span><kbd>⌘1</kbd></div><div class=\"ft-label-row\" data-label=\"tasks\" aria-hidden=\"true\"><span class=\"ft-label\">Tasks</span><kbd>⌘2</kbd></div><div class=\"ft-label-row\" data-label=\"calendar\" aria-hidden=\"true\"><span class=\"ft-label\">Calendar</span><kbd>⌘3</kbd></div><div class=\"ft-label-row\" data-label=\"focus\" aria-hidden=\"true\"><span class=\"ft-label\">Focus</span><kbd>⌘4</kbd></div><div class=\"ft-label-row\" data-label=\"settings\" aria-hidden=\"true\"><span class=\"ft-label\">Settings</span><kbd>⌘5</kbd></div><div class=\"ft-label-row\" data-label=\"profile\" aria-hidden=\"true\"><span class=\"ft-label\">LeiBox</span></div></div></div><div class=\"ft-grain\" aria-hidden=\"true\"></div></div></main>";
const ITEMS = [{"id":"today","label":"Today","shortcut":"⌘1"},{"id":"tasks","label":"Tasks","shortcut":"⌘2"},{"id":"calendar","label":"Calendar","shortcut":"⌘3"},{"id":"focus","label":"Focus","shortcut":"⌘4"},{"id":"settings","label":"Settings","shortcut":"⌘5"},{"id":"profile","label":"LeiBox","shortcut":""}];
const LOGO = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJMZWlCb3giPjx0aXRsZT5MZWlCb3g8L3RpdGxlPjxwYXRoIGZpbGw9IiMwMDAiIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMjEyIDU5LjQwMyBBODggODggMCAwIDEgMzAwIDU5LjQwMyBMNDA0LjI1OCAxMTkuNTk3IEE4OCA4OCAwIDAgMSA0NDguMjU4IDE5NS44MDcgTDQ0OC4yNTggMzE2LjE5MyBBODggODggMCAwIDEgNDA0LjI1OCAzOTIuNDAzIEwzMDAgNDUyLjU5NyBBODggODggMCAwIDEgMjEyIDQ1Mi41OTcgTDEwNy43NDIgMzkyLjQwMyBBODggODggMCAwIDEgNjMuNzQyIDMxNi4xOTMgTDYzLjc0MiAxOTUuODA3IEE4OCA4OCAwIDAgMSAxMDcuNzQyIDExOS41OTcgWiBNMjQ3IDI3My42MTg4MDIxNTQgTDI0NyAzOTIuNjE4ODAyMTU0IEEyNyAyNyAwIDAgMCAyODcuNSA0MTYuMDAxNDg4MDU2IEwzOTAuNTU3MDIzMDUgMzU2LjUwMTQ4ODA1NiBBMjcgMjcgMCAwIDAgMzYzLjU1NzAyMzA1IDMwOS43MzYxMTYyNTIgTDMwMSAzNDUuODUzNDMwMzUgTDMwMSAyNzMuNjE4ODAyMTU0IEEyNyAyNyAwIDAgMCAyNDcgMjczLjYxODgwMjE1NCBaIi8+PC9zdmc+Cg==";

function mountFluidTooltip(target, options = {}) {
  return createFluidTooltip(target, options, { css: CSS, markup: MARKUP, items: ITEMS, logo: LOGO });
}
export {
  mountFluidTooltip
};
