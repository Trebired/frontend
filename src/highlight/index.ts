import { frontendCssVar, frontendDataAttr, frontendDataSelector, frontendEventName } from "#5vbaqj4pirp3";

type HighlightOptions = {
  duration?: number;
  scroll?: boolean;
};

type ActiveHighlight = {
  frame: number;
  ring: HTMLElement;
  target: HTMLElement;
  timer: ReturnType<typeof setTimeout>;
};

const HIGHLIGHT_ATTR = frontendDataAttr("highlight");
const HIGHLIGHT_RING_ATTR = frontendDataAttr("highlight-ring");
const HIGHLIGHT_DURATION_VAR = frontendCssVar("highlight-duration");
const HIGHLIGHT_QUEUE_KEY = "tbf.highlight.pending";
const DEFAULT_DURATION_MS = 1600;
const QUEUE_MAX_AGE_MS = 20000;
const TARGET_WAIT_MS = 10000;
const RING_GAP_PX = 4;
const VIEWPORT_MARGIN_PX = 24;

let active: ActiveHighlight | null = null;
let navigationListenerBound = false;
let stopWaiting: (() => void) | null = null;

function normalizeHighlightId(value: unknown) {
  const id = typeof value === "string" ? value.trim() : "";
  return id && !/\s/u.test(id) ? id : "";
}

function highlightAttrs(id: unknown): Record<string, string> {
  const value = normalizeHighlightId(id);
  return value ? {[HIGHLIGHT_ATTR]: value } : {};
}

function highlightTargetOf(trigger: Element | null | undefined) {
  return trigger ? normalizeHighlightId(trigger.getAttribute(HIGHLIGHT_ATTR)) : "";
}

function clearHighlight() {
  if (!active) return;
  cancelAnimationFrame(active.frame);
  clearTimeout(active.timer);
  active.ring.remove();
  active = null;
}

function activeHighlightTarget(): HTMLElement | null {
  return active && active.target.isConnected ? active.target : null;
}

function cancelPendingHighlight() {
  if (stopWaiting) stopWaiting();
}

function bindNavigationClear() {
  if (navigationListenerBound) return;
  navigationListenerBound = true;
  document.addEventListener(frontendEventName("live-navigation"), () => {
      cancelPendingHighlight();
      clearHighlight();
  });
}

function isOutsideViewport(target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  const height = window.innerHeight || document.documentElement.clientHeight;
  return rect.top < VIEWPORT_MARGIN_PX || rect.bottom > height - VIEWPORT_MARGIN_PX;
}

function isClippedByScroller(target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  for (let node = target.parentElement; node && node !== document.body; node = node.parentElement) {
    const overflowY = getComputedStyle(node).overflowY;
    if (overflowY !== "auto" && overflowY !== "scroll") continue;
    const box = node.getBoundingClientRect();
    if (rect.top < box.top || rect.bottom > box.bottom) return true;
  }
  return false;
}

function scrollToTarget(target: HTMLElement) {
  if (!isOutsideViewport(target) && !isClippedByScroller(target)) return;
  target.scrollIntoView({ behavior: "auto", block: "center" });
}

function ringRadius(target: HTMLElement) {
  const radius = Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
  return `${radius + RING_GAP_PX}px`;
}

function placeRing(ring: HTMLElement, target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  ring.style.top = `${rect.top - RING_GAP_PX}px`;
  ring.style.left = `${rect.left - RING_GAP_PX}px`;
  ring.style.width = `${rect.width + RING_GAP_PX * 2}px`;
  ring.style.height = `${rect.height + RING_GAP_PX * 2}px`;
}

function ringLayer(target: HTMLElement) {
  const modal = target.closest(frontendDataSelector("modal"));
  const zIndex = modal ? Number.parseInt(getComputedStyle(modal).zIndex, 10) : Number.NaN;
  return Number.isFinite(zIndex) ? String(zIndex + 1) : "";
}

function createRing(target: HTMLElement, duration: number) {
  const ring = document.createElement("div");
  ring.style.zIndex = ringLayer(target);
  ring.setAttribute(HIGHLIGHT_RING_ATTR, "");
  ring.setAttribute("aria-hidden", "true");
  ring.style.setProperty(HIGHLIGHT_DURATION_VAR, `${duration}ms`);
  ring.style.borderRadius = ringRadius(target);
  placeRing(ring, target);
  document.body.append(ring);
  return ring;
}

function followTarget(id: string, target: HTMLElement, scroll: boolean) {
  if (!active) return;
  const current = document.getElementById(id) || (target.isConnected ? target : null);
  if (!current) {
    clearHighlight();
    return;
  }
  active.target = current;
  if (scroll) scrollToTarget(current);
  placeRing(active.ring, current);
  active.frame = requestAnimationFrame(() => followTarget(id, current, scroll));
}

function highlightElement(id: unknown, options: HighlightOptions = {}) {
  if (typeof document === "undefined") return false;
  const value = normalizeHighlightId(id);
  const target = document.getElementById(value);
  if (!target) return false;
  clearHighlight();
  bindNavigationClear();
  const scroll = options.scroll !== false;
  if (scroll) scrollToTarget(target);
  const duration = Math.max(200, Number(options.duration) || DEFAULT_DURATION_MS);
  const ring = createRing(target, duration);
  active = { frame: 0, ring, target, timer: setTimeout(clearHighlight, duration) };
  active.frame = requestAnimationFrame(() => followTarget(value, target, scroll));
  return true;
}

function highlightWhenPresent(id: unknown, options: HighlightOptions = {}) {
  const value = normalizeHighlightId(id);
  if (!value || typeof document === "undefined") return;
  cancelPendingHighlight();
  bindNavigationClear();
  let frame = 0;
  const observer = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(attempt);
  });
  const timer = setTimeout(() => stop(), TARGET_WAIT_MS);
  function stop() {
    observer.disconnect();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (stopWaiting === stop) stopWaiting = null;
  }
  function attempt() {
    frame = 0;
    if (highlightElement(value, options)) stop();
  }
  stopWaiting = stop;
  observer.observe(document.body, { childList: true, subtree: true });
  requestAnimationFrame(() => requestAnimationFrame(attempt));
}

function routeOf(url: string) {
  try {
    const parsed = new URL(url, window.location.href);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "";
  }
}

function queueHighlight(url: string, id: unknown) {
  const value = normalizeHighlightId(id);
  const route = routeOf(url);
  if (!value || !route) return;
  try {
    sessionStorage.setItem(HIGHLIGHT_QUEUE_KEY, JSON.stringify({ at: Date.now(), id: value, route }));
  } catch {}
}

function readQueuedHighlight() {
  try {
    const raw = sessionStorage.getItem(HIGHLIGHT_QUEUE_KEY);
    sessionStorage.removeItem(HIGHLIGHT_QUEUE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function applyQueuedHighlight() {
  if (typeof window === "undefined") return;
  const queued = readQueuedHighlight();
  if (!queued || Date.now() - Number(queued.at) > QUEUE_MAX_AGE_MS) return;
  const here = `${window.location.pathname}${window.location.search}`;
  if (queued.route !== here) return;
  highlightWhenPresent(queued.id);
}

export type { HighlightOptions };
export {
  HIGHLIGHT_ATTR,
  HIGHLIGHT_RING_ATTR,
  activeHighlightTarget,
  applyQueuedHighlight,
  clearHighlight,
  highlightAttrs,
  highlightElement,
  highlightTargetOf,
  highlightWhenPresent,
  queueHighlight,
};
