import { queryAll, type BindRoot } from "#er0dlx1gtbzh";
import { frontendDataAttr, frontendDataSelector, frontendElementClass } from "#5vbaqj4pirp3";
import {
  addDays,
  addMonths,
  clampDayKey,
  formatDayKey,
  isDayKey,
  monthKey,
  monthTitle,
  monthWeeks,
  sameMonth,
  todayKey,
  weekdayLabels,
  weekStartDay,
  weekStartOf,
} from "./../date_picker/model.js";

const bound = new WeakSet<Element>();
const DAY_ATTR = frontendDataAttr("date-field-day");

type FieldParts = {
  grid: HTMLTableElement;
  hidden: HTMLInputElement;
  lang?: string;
  max: string;
  min: string;
  panel: HTMLElement;
  placeholder: string;
  title: HTMLElement | null;
  trigger: HTMLElement;
};

type FieldState = { focus: string; view: string };

function attr(element: Element, name: string) {
  return element.getAttribute(frontendDataAttr(name)) || "";
}

function allowed(parts: FieldParts, day: string) {
  return !(parts.min && day < parts.min) && !(parts.max && day > parts.max);
}

function dayButton(parts: FieldParts, state: FieldState, day: string) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = frontendElementClass("date-picker", "day");
  button.textContent = String(Number(day.slice(8)));
  button.setAttribute(DAY_ATTR, day);
  button.setAttribute(frontendDataAttr("popover-close"), "");
  button.setAttribute("aria-label", formatDayKey(day, parts.lang, { dateStyle: "full" }));
  button.setAttribute("aria-pressed", String(day === parts.hidden.value));
  if (day === todayKey()) button.setAttribute("aria-current", "date");
  if (!sameMonth(day, state.view)) button.setAttribute(frontendDataAttr("date-picker-outside"), "true");
  button.disabled = !allowed(parts, day);
  button.tabIndex = day === state.focus ? 0 : -1;
  return button;
}

function renderGrid(parts: FieldParts, state: FieldState) {
  const firstDay = weekStartDay(parts.lang);
  const head = document.createElement("thead");
  const labels = head.insertRow();
  weekdayLabels(parts.lang, firstDay).forEach((label) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.abbr = label.long;
      cell.textContent = label.short;
      labels.append(cell);
  });
  const body = document.createElement("tbody");
  monthWeeks(state.view, firstDay).forEach((week) => {
      const row = body.insertRow();
      week.forEach((day) => {
          const cell = row.insertCell();
          cell.setAttribute("role", "gridcell");
          cell.append(dayButton(parts, state, day));
      });
  });
  const title = monthTitle(state.view, parts.lang);
  parts.grid.setAttribute("aria-label", title);
  parts.grid.replaceChildren(head, body);
  if (parts.title) parts.title.textContent = title;
}

function setValue(parts: FieldParts, day: string) {
  if (parts.hidden.value === day) return;
  parts.hidden.value = day;
  const text = parts.trigger.querySelector(`.${frontendElementClass("date-field", "value")}`);
  if (text) text.textContent = day ? formatDayKey(day, parts.lang) : parts.placeholder;
  if (day) parts.trigger.removeAttribute(frontendDataAttr("date-field-empty"));
  else parts.trigger.setAttribute(frontendDataAttr("date-field-empty"), "true");
  parts.hidden.dispatchEvent(new Event("change", { bubbles: true }));
}

function keyTarget(event: KeyboardEvent, day: string, lang?: string) {
  const months = event.shiftKey ? 12 : 1;
  const firstDay = weekStartDay(lang);
  const moves: Record<string, ()=>string> = {
    ArrowDown: () => addDays(day, 7),
    ArrowLeft: () => addDays(day, -1),
    ArrowRight: () => addDays(day, 1),
    ArrowUp: () => addDays(day, -7),
    End: () => addDays(weekStartOf(day, firstDay), 6),
    Home: () => weekStartOf(day, firstDay),
    PageDown: () => addMonths(day, months),
    PageUp: () => addMonths(day, -months),
  };
  return moves[event.key] ? moves[event.key]() : null;
}

function focusDay(parts: FieldParts, state: FieldState) {
  parts.grid.querySelector<HTMLButtonElement>(`[${DAY_ATTR}="${state.focus}"]`)?.focus({ preventScroll: true });
}

function bindPanel(parts: FieldParts, state: FieldState) {
  const show = (focus: string, moveFocus: boolean) => {
    state.focus = clampDayKey(focus, parts.min, parts.max);
    state.view = monthKey(state.focus);
    renderGrid(parts, state);
    if (moveFocus) focusDay(parts, state);
  };
  parts.panel.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const shift = target?.closest(`[${frontendDataAttr("date-field-shift")}]`);
      if (shift) {
        state.view = monthKey(addMonths(state.view, Number(shift.getAttribute(frontendDataAttr("date-field-shift")))));
        state.focus = clampDayKey(state.view, parts.min, parts.max);
        renderGrid(parts, state);
        return;
      }
      const day = target?.closest(`[${DAY_ATTR}]`)?.getAttribute(DAY_ATTR);
      if (day) setValue(parts, day);
      if (target?.closest(`[${frontendDataAttr("date-field-clear")}]`)) setValue(parts, "");
      if (target?.closest(`[${frontendDataAttr("date-field-today")}]`)) setValue(parts, clampDayKey(todayKey(), parts.min, parts.max));
  });
  parts.grid.addEventListener("keydown", (event) => {
      const next = keyTarget(event, state.focus, parts.lang);
      if (next == null) return;
      event.preventDefault();
      const moved = !sameMonth(next, state.view);
      state.focus = clampDayKey(next, parts.min, parts.max);
      if (moved) state.view = monthKey(state.focus);
      renderGrid(parts, state);
      focusDay(parts, state);
  });
  return show;
}

function fieldParts(field: HTMLElement): FieldParts | null {
  const hidden = field.querySelector<HTMLInputElement>("input[type=hidden]");
  const trigger = field.querySelector<HTMLElement>(frontendDataSelector("popover-trigger"));
  const panel = trigger ? document.getElementById(trigger.getAttribute("aria-controls") || "") : null;
  const grid = panel?.querySelector<HTMLTableElement>(frontendDataSelector("date-field-grid"));
  if (!hidden || !trigger || !panel || !grid) return null;
  return {
    grid,
    hidden,
    lang: attr(field, "date-field-lang") || undefined,
    max: attr(field, "date-field-max"),
    min: attr(field, "date-field-min"),
    panel,
    placeholder: attr(field, "date-field-placeholder"),
    title: panel.querySelector<HTMLElement>(frontendDataSelector("date-field-title")),
    trigger,
  };
}

function bindDateField(field: HTMLElement) {
  const parts = fieldParts(field);
  if (!parts) return;
  const start = () => (isDayKey(parts.hidden.value) ? parts.hidden.value : todayKey());
  const state: FieldState = { focus: start(), view: monthKey(start()) };
  const show = bindPanel(parts, state);
  show(start(), false);
  new MutationObserver(() => {
      if (parts.trigger.getAttribute("aria-expanded") !== "true") return;
      show(start(), false);
      window.requestAnimationFrame(() => {
          if (parts.panel.contains(document.activeElement)) focusDay(parts, state);
      });
  }).observe(parts.trigger, { attributeFilter: ["aria-expanded"] });
}

function bindDateFields(root: BindRoot = document) {
  if (typeof window === "undefined") return;
  queryAll<HTMLElement>(root, frontendDataSelector("date-field")).forEach((field) => {
      if (bound.has(field)) return;
      bound.add(field);
      bindDateField(field);
  });
}

export { bindDateFields };
