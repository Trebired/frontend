import { clampNumber, isProgrammaticFocus, queryAll, snapToDevicePixel, type BindRoot } from "#er0dlx1gtbzh";
import { adoptLayerTone, portalElement, promoteZIndex } from "#ccvonx3uhbte";
import { FRONTEND_PREFIX, frontendClassName, frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";

const TOOLTIP_BASE_Z_INDEX = 1100;
const TOOLTIP_LAYER_ID = `${FRONTEND_PREFIX}_tooltip`;
const TOOLTIP_SELECTOR = [
  frontendDataSelector("tooltip"),
  "[title]",
  `${frontendDataSelector("status-icon")}[aria-label]`,
].join(",");

type TooltipState = {
  layer: HTMLElement | null;
  openTrigger: HTMLElement | null;
  shown: boolean;
};

const tooltipState: TooltipState = {
  layer: null,
  openTrigger: null,
  shown: false,
};
const tooltipTexts = new WeakMap<HTMLElement, string>();
const tooltipCleanups = new WeakMap<HTMLElement, ()=>void>();
let pointerPressActive = false;
let listenersInstalled = false;

function isTooltipControl(trigger: HTMLElement) {
  return trigger.matches("button,a,[role='button']");
}

function controlHasText(trigger: HTMLElement) {
  return Boolean(String(trigger.textContent || "").trim());
}

function hasDeclaredTooltip(trigger: HTMLElement) {
  return trigger.hasAttribute(frontendDataAttr("tooltip"));
}

function allowsTooltip(trigger: HTMLElement) {
  if (!isTooltipControl(trigger)) return true;
  if (hasDeclaredTooltip(trigger)) return true;
  if (trigger.hasAttribute(frontendDataAttr("status-icon"))) return true;
  return !controlHasText(trigger);
}

function computeTooltipText(trigger: HTMLElement | null) {
  if (!trigger) return "";
  const configured = String(trigger.getAttribute(frontendDataAttr("tooltip")) || "").trim();
  if (!configured && tooltipTexts.has(trigger)) return String(tooltipTexts.get(trigger) || "").trim();
  const title = String(trigger.getAttribute("title") || "").trim();
  const status = trigger.hasAttribute(frontendDataAttr("status-icon"))
  ? String(trigger.getAttribute("aria-label") || "").trim()
  : "";
  const text = configured || title || status;
  tooltipTexts.set(trigger, text);
  return text;
}

function applyTooltipSemantics(trigger: HTMLElement | null, text: string) {
  if (!trigger) return;
  if (text && !trigger.getAttribute("aria-description")) {
    trigger.setAttribute("aria-description", text);
  }
}

function readTooltipText(trigger: HTMLElement | null) {
  const text = computeTooltipText(trigger);
  applyTooltipSemantics(trigger, text);
  return text;
}

function ensureTooltipLayer() {
  if (tooltipState.layer?.isConnected) return tooltipState.layer;
  const existing = document.getElementById(TOOLTIP_LAYER_ID);
  if (existing instanceof HTMLElement) {
    existing.setAttribute("role", "tooltip");
    tooltipState.layer = existing;
    portalElement(existing);
    return existing;
  }
  const layer = document.createElement("div");
  layer.id = TOOLTIP_LAYER_ID;
  layer.className = frontendClassName("tooltip");
  layer.setAttribute("role", "tooltip");
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute(frontendDataAttr("tooltip-layer"), "");
  portalElement(layer);
  tooltipState.layer = layer;
  return layer;
}

function measureLayer(layer: HTMLElement) {
  return { height: layer.offsetHeight, width: layer.offsetWidth };
}

function placeTooltip(trigger: HTMLElement, layer: HTMLElement) {
  adoptLayerTone(trigger, layer);
  const anchor = trigger.getBoundingClientRect();
  const tip = measureLayer(layer);
  const gap = 8;
  const gutter = 12;
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = document.documentElement.clientHeight || window.innerHeight;
  const fitsTop = anchor.top - gap - tip.height >= gutter;
  const top = fitsTop
  ? anchor.top - gap - tip.height
  : Math.min(anchor.bottom + gap, vh - tip.height - gutter);
  const centre = anchor.left + anchor.width / 2;
  const left = clampNumber(centre - tip.width / 2, gutter, Math.max(gutter, vw - tip.width - gutter));
  layer.style.top = `${snapToDevicePixel(Math.max(gutter, top))}px`;
  layer.style.left = `${snapToDevicePixel(left)}px`;
  layer.setAttribute(frontendDataAttr("placement"), fitsTop ? "top" : "bottom");
}

function isTextCut(trigger: HTMLElement) {
  return trigger.scrollWidth > trigger.clientWidth + 1 || trigger.scrollHeight > trigger.clientHeight + 1;
}

function wantsTooltip(trigger: HTMLElement) {
  return !trigger.hasAttribute(frontendDataAttr("tooltip-overflow")) || isTextCut(trigger);
}

function showTooltip(trigger: HTMLElement) {
  if (!wantsTooltip(trigger)) return false;
  const text = readTooltipText(trigger);
  if (!text) return false;
  if (trigger.hasAttribute("title")) trigger.removeAttribute("title");
  const layer = ensureTooltipLayer();
  layer.textContent = text;
  if (tooltipState.openTrigger === trigger && tooltipState.shown) return true;
  promoteZIndex(layer, { fallback: TOOLTIP_BASE_Z_INDEX });
  placeTooltip(trigger, layer);
  layer.setAttribute("aria-hidden", "false");
  layer.setAttribute(frontendDataAttr("open"), "true");
  tooltipState.openTrigger = trigger;
  tooltipState.shown = true;
  return true;
}

function hideTooltip() {
  const layer = tooltipState.layer;
  if (layer) {
    layer.removeAttribute(frontendDataAttr("open"));
    layer.setAttribute("aria-hidden", "true");
  }
  tooltipState.openTrigger = null;
  tooltipState.shown = false;
}

function bindTooltip(trigger: HTMLElement | null) {
  if (!(trigger instanceof HTMLElement) || tooltipCleanups.has(trigger)) return false;
  if (!allowsTooltip(trigger)) return false;
  computeTooltipText(trigger);
  const hoverBoundTooltip = () => {
    if (pointerPressActive) return;
    showTooltip(trigger);
  };
  const focusBoundTooltip = () => {
    if (isProgrammaticFocus()) return;
    showTooltip(trigger);
  };
  const hideBoundTooltip = () => hideTooltip();
  trigger.addEventListener("mouseenter", hoverBoundTooltip);
  trigger.addEventListener("mouseleave", hideBoundTooltip);
  trigger.addEventListener("focusin", focusBoundTooltip);
  trigger.addEventListener("focusout", hideBoundTooltip);
  tooltipCleanups.set(trigger, () => {
      trigger.removeEventListener("mouseenter", hoverBoundTooltip);
      trigger.removeEventListener("mouseleave", hideBoundTooltip);
      trigger.removeEventListener("focusin", focusBoundTooltip);
      trigger.removeEventListener("focusout", hideBoundTooltip);
  });
  installTooltipListeners();
  return true;
}

function bindTooltips(root: BindRoot = document) {
  queryAll<HTMLElement>(root, TOOLTIP_SELECTOR).forEach(bindTooltip);
}

function installTooltipListeners() {
  if (listenersInstalled || typeof document === "undefined") return;
  listenersInstalled = true;
  document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideTooltip();
  });
  document.addEventListener("pointerdown", () => {
      pointerPressActive = true;
      hideTooltip();
    }, true);
  document.addEventListener(
    "mousemove",
    () => {
      pointerPressActive = false;
    },
    { capture: true, passive: true },
  );
  document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") hideTooltip();
  });
  const replaceTooltip = () => {
    if (tooltipState.shown && tooltipState.openTrigger && tooltipState.layer) {
      placeTooltip(tooltipState.openTrigger, tooltipState.layer);
    }
  };
  window.addEventListener("resize", replaceTooltip);
  window.addEventListener("scroll", replaceTooltip, { capture: true, passive: true });
}

function setTooltipText(trigger: HTMLElement | null, text: string) {
  if (!(trigger instanceof HTMLElement)) return false;
  const previous = String(tooltipTexts.get(trigger) || "").trim();
  const next = String(text || "").trim();
  tooltipTexts.set(trigger, next);
  const description = trigger.getAttribute("aria-description") || "";
  if (next) {
    if (!description || description === previous) {
      trigger.setAttribute("aria-description", next);
    }
    bindTooltip(trigger);
  } else if (previous && description === previous) {
    trigger.removeAttribute("aria-description");
  }
  if (tooltipState.openTrigger === trigger && tooltipState.layer) {
    tooltipState.layer.textContent = tooltipTexts.get(trigger) || "";
    placeTooltip(trigger, tooltipState.layer);
  }
  return true;
}

export {
  TOOLTIP_LAYER_ID,
  TOOLTIP_SELECTOR,
  bindTooltip,
  bindTooltips,
  hideTooltip,
  setTooltipText,
  showTooltip,
};
