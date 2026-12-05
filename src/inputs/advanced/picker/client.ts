import { queryAll, type BindRoot } from "#er0dlx1gtbzh";
import { frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";
import { applySelectCardState } from "./../../select_cards.js";

const PICKER_SELECTOR = frontendDataSelector("picker");
const CARD_SELECTOR = frontendDataSelector("tab-button");
const NEXT_KEYS = new Set(["ArrowDown", "ArrowRight"]);
const PREVIOUS_KEYS = new Set(["ArrowLeft", "ArrowUp"]);

let listening = false;

function pickerCards(root: Element) {
  return queryAll<HTMLElement>(root, CARD_SELECTOR).filter((card) => card.closest(PICKER_SELECTOR) === root);
}

function cardDisabled(card: HTMLElement) {
  return card.getAttribute("aria-disabled") === "true";
}

function syncPicker(root: Element) {
  pickerCards(root).forEach((card) => applySelectCardState(card, card.getAttribute("aria-selected") === "true"));
}

function moveSelection(root: Element, card: HTMLElement, step: number) {
  const enabled = pickerCards(root).filter((candidate) => !cardDisabled(candidate));
  if (!enabled.length) return;
  const next = enabled[(Math.max(0, enabled.indexOf(card)) + step + enabled.length) % enabled.length]!;
  next.click();
  next.focus();
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target instanceof Element ? event.target : null;
  const card = target ? target.closest<HTMLElement>(CARD_SELECTOR) : null;
  const root = card ? card.closest(PICKER_SELECTOR) : null;
  if (!card || !root || card !== target) return;
  if (event.key === "Enter" || event.key === " ") card.click();
  else if (NEXT_KEYS.has(event.key)) moveSelection(root, card, 1);
  else if (PREVIOUS_KEYS.has(event.key)) moveSelection(root, card, -1);
  else return;
  event.preventDefault();
}

function onTabsChange(event: Event) {
  const root = event.target instanceof Element && event.target.matches(PICKER_SELECTOR) ? event.target : null;
  if (root) syncPicker(root);
}

function listen() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  document.addEventListener("tabs:change", onTabsChange);
  document.addEventListener("keydown", onKeydown);
}

function bindPickers(scope: BindRoot) {
  listen();
  const roots = queryAll<HTMLElement>(scope, PICKER_SELECTOR);
  if (scope instanceof Element && scope.matches(PICKER_SELECTOR)) roots.unshift(scope as HTMLElement);
  roots.forEach(syncPicker);
  return roots;
}

function pickerValue(target: Element | null) {
  if (!(target instanceof Element)) return "";
  const root = target.matches(PICKER_SELECTOR) ? target : target.querySelector(PICKER_SELECTOR);
  const card = root ? pickerCards(root).find((candidate) => candidate.getAttribute("aria-selected") === "true") : null;
  return card ? String(card.getAttribute(frontendDataAttr("tab-route")) || "") : "";
}

export { bindPickers, PICKER_SELECTOR, pickerValue };
