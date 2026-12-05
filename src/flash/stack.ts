import { applyZIndex, promoteZIndex } from "#ccvonx3uhbte";
import { sizeFlashIcon } from "./elements.js";
import { FRONTEND_PREFIX, frontendClassName, frontendCssVar, frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";

const FLASH_STACK_ID = `${FRONTEND_PREFIX}_flash_stack`;
const FLASH_BASE_Z_INDEX = 1020;
const FLASH_PRIORITY_WEIGHT = new Map([
    ["low", 0],
    ["normal", 1],
    ["high", 2],
]);
let resizeBound = false;

function ensureFlashStack() {
  if (typeof document === "undefined" || !document.body) return null;
  const existing = document.getElementById(FLASH_STACK_ID);
  if (existing instanceof HTMLElement) return existing;
  const stack = document.createElement("div");
  stack.id = FLASH_STACK_ID;
  stack.className = frontendClassName("flash-stack");
  stack.setAttribute(frontendDataAttr("flash-stack"), "");
  stack.setAttribute(frontendDataAttr("expanded"), "false");
  applyZIndex(stack, { fallback: FLASH_BASE_Z_INDEX });
  document.body.appendChild(stack);
  bindFlashStackResize(stack);
  stack.addEventListener("mouseenter", () => {
      stack.setAttribute(frontendDataAttr("expanded"), "true");
      layoutFlashStack(stack);
  });
  stack.addEventListener("mouseleave", () => {
      stack.setAttribute(frontendDataAttr("expanded"), "false");
      layoutFlashStack(stack);
  });
  return stack;
}

function raiseFlashStack(stack: HTMLElement) {
  promoteZIndex(stack, { fallback: FLASH_BASE_Z_INDEX });
}

function orderedFlashItems(stack: HTMLElement) {
  return Array.from(stack.querySelectorAll<HTMLElement>(frontendDataSelector("flash")))
  .map((item, index) => ({ index, item }))
  .sort((a, b) => {
      const diff = priorityWeight(a.item) - priorityWeight(b.item);
      return diff === 0 ? a.index - b.index : diff;
  })
  .map(({ item }) => item);
}

function layoutFlashStack(stack: HTMLElement) {
  const items = orderedFlashItems(stack);
  const expanded = stack.getAttribute(frontendDataAttr("expanded")) === "true";
  let offset = 0;
  items.forEach((item, index) => {
      sizeFlashIcon(item);
      item.style.zIndex = String(1000 + index + 1);
      item.style.setProperty(frontendCssVar("flash-y"), `${expanded ? -offset : -index * 9}px`);
      offset += item.getBoundingClientRect().height + 10;
  });
  stack.style.height = flashStackHeight(items, expanded, offset);
}

function flashStackHeight(items: HTMLElement[], expanded: boolean, offset: number) {
  if (!items.length) return "0px";
  if (expanded) return `${offset}px`;
  return `${items[0].getBoundingClientRect().height + (items.length - 1) * 9}px`;
}

function hideFlashElement(stack: HTMLElement, element: HTMLElement) {
  element.setAttribute(frontendDataAttr("hiding"), "true");
  window.setTimeout(() => {
      element.remove();
      layoutFlashStack(stack);
    }, 220);
}

function priorityWeight(item: HTMLElement) {
  const priority = String(
    item.getAttribute(frontendDataAttr("flash-stack-priority")) ||
      item.getAttribute(frontendDataAttr("flash-stack-priority")) ||
      "normal",
  ).toLowerCase();
  return FLASH_PRIORITY_WEIGHT.get(priority) ?? FLASH_PRIORITY_WEIGHT.get("normal")!;
}

function bindFlashStackResize(stack: HTMLElement) {
  if (resizeBound || typeof window === "undefined") return;
  resizeBound = true;
  window.addEventListener("resize", () => layoutFlashStack(stack));
}

export {
  FLASH_STACK_ID,
  ensureFlashStack,
  hideFlashElement,
  layoutFlashStack,
  raiseFlashStack,
};
