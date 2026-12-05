import { frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";
import {
  dropdownOptionValue,
  getDropdownOptions,
  resolveNamedDropdownInput,
  searchManager,
  setDropdownLabel as setSharedDropdownLabel,
  setDropdownOptionConfig,
} from "#z2c0jqmjqds4";
import { getGroupsFromLogs, getLevelsFromLogs, getOriginInstancesFromLogs } from "./filters.js";
import { logsT, safeStr } from "./utils.js";
import type { LogsPage } from "./types.js";

type DropdownInput = HTMLInputElement | HTMLSelectElement;

function getById(root: HTMLElement | null, id: string) {
  const local =
  root && root.querySelector
  ? root.querySelector<HTMLElement>("#" + id)
  : null;
  if (local) return local;
  const global = document.getElementById(id);
  return global instanceof HTMLElement ? global : null;
}

function resolveLogsDropdownRoot(
  page: LogsPage,
  inputEl: DropdownInput | null,
  rootId: string,
  marker: string,
) {
  const root = page && page.ui ? page.ui.root : null;
  const localRoot =
  inputEl && inputEl.closest
  ? inputEl.closest<HTMLElement>(frontendDataSelector("dropdown-root"))
  : null;
  if (localRoot) return localRoot;

  const byId = getById(root, rootId);
  if (byId) return byId;

  const byMarker = root
  ? root.querySelector<HTMLElement>(`${frontendDataSelector("log-filter-dropdown", "${marker}")}`)
  : null;
  return byMarker || null;
}

function resolveLogsDropdownInput(
  page: LogsPage,
  inputEl: DropdownInput | null,
  rootEl: HTMLElement | null,
  inputId: string,
  marker: string,
  name: string,
) {
  const root = page && page.ui ? page.ui.root : null;
  return resolveNamedDropdownInput({
      root,
      inputEl,
      rootEl,
      inputId,
      marker,
      name,
  });
}

function resolveDropdownList(
  page: LogsPage,
  rootEl: HTMLElement | null,
  listId: string,
) {
  const byId = getById(page && page.ui ? page.ui.root : null, listId);
  if (byId) return byId;

  const options = rootEl ? getDropdownOptions(rootEl) : null;
  const linkedList = options
  ? (options.querySelector(frontendDataSelector("dropdown-list")) as HTMLElement | null)
  : null;
  if (linkedList) return linkedList;

  return rootEl && rootEl.querySelector
  ? rootEl.querySelector<HTMLElement>(frontendDataSelector("dropdown-list"))
  : null;
}

type OptionLabel = (value: string) => string;

function optionLabelForValue(value: string) {
  const text = safeStr(value);
  return text || "all";
}

function getDropdownLabelHtml(listEl: HTMLElement, value: string) {
  const item = Array.from(
    listEl.querySelectorAll<HTMLElement>(frontendDataSelector("dropdown-option")),
  ).find(function(li) {
      return dropdownOptionValue(li) === value;
  });

  return item ? item.innerHTML : "";
}

function setLogsDropdownLabel(
  rootEl: HTMLElement | null,
  listEl: HTMLElement,
  value: string,
  labelFor: OptionLabel = optionLabelForValue,
) {
  if (!rootEl) return;

  const label = labelFor(value);
  const html = getDropdownLabelHtml(listEl, value);
  setSharedDropdownLabel(rootEl, label, html);
}

function cleanDropdownValues(values: string[]) {
  return Array.from(
    new Set(
      (Array.isArray(values) ? values : [])
      .map((value) => safeStr(value))
      .filter((value) => value && value !== "all"),
    ),
  );
}

function existingDropdownValues(listEl: HTMLElement) {
  return Array.from(
    listEl.querySelectorAll<HTMLLIElement>(frontendDataSelector("dropdown-option")),
  ).map(function(li) {
      return dropdownOptionValue(li);
  });
}

function valuesChanged(existingValues: string[], nextValues: string[]) {
  if (existingValues.length !== nextValues.length) {
    return true;
  }

  for (let i = 0; i < nextValues.length; i += 1) {
    if (existingValues[i] !== nextValues[i]) {
      return true;
    }
  }

  return false;
}

function appendDropdownValue(
  listEl: HTMLElement,
  value: string,
  selected: boolean,
  labelFor: OptionLabel = optionLabelForValue,
) {
  const li = document.createElement("li");
  const label = labelFor(value);
  li.setAttribute(frontendDataAttr("dropdown-option"), "");
  setDropdownOptionConfig(li, {
      label,
      selected,
      value,
  });
  li.hidden = false;

  if (listEl.closest(frontendDataSelector("search-panel-root"))) {
    li.setAttribute(frontendDataAttr("search-item"), "");
    const script = document.createElement("script");
    script.setAttribute(frontendDataAttr("search-item-config"), "");
    script.hidden = true;
    script.type = "application/json";
    script.textContent = JSON.stringify({ text: label.toLowerCase() }).replace(
      /</g,
      "\\u003c",
    );
    li.appendChild(script);
  }

  const span = document.createElement("span");
  span.textContent = label;
  li.appendChild(span);
  listEl.appendChild(li);
}

function rebuildDropdownList(
  listEl: HTMLElement,
  nextValues: string[],
  next: string,
  labelFor: OptionLabel = optionLabelForValue,
) {
  listEl.textContent = "";

  for (const value of nextValues) {
    appendDropdownValue(listEl, value, value === next, labelFor);
  }
}

function refreshDropdownSearch(listEl: HTMLElement) {
  if (
    searchManager &&
      typeof searchManager.refreshSearchResults === "function"
  ) {
    const searchRoot = listEl.closest(frontendDataSelector("search-panel-root"));
    if (searchRoot) searchManager.refreshSearchResults(searchRoot);
  }
}

function syncDropdown(
  rootEl: HTMLElement | null,
  inputEl: DropdownInput | null,
  listEl: HTMLElement | null,
  values: string[],
  labelFor: OptionLabel = optionLabelForValue,
) {
  if (!inputEl || !listEl) return;

  const current = safeStr(inputEl.value) || "all";
  const cleanValues = cleanDropdownValues(values);
  const nextValues = ["all"].concat(cleanValues);
  const changed = valuesChanged(existingDropdownValues(listEl), nextValues);
  const next = nextValues.includes(current) ? current : "all";

  if (!changed) {
    inputEl.value = next;
    setLogsDropdownLabel(rootEl, listEl, next, labelFor);
    return;
  }

  rebuildDropdownList(listEl, nextValues, next, labelFor);
  inputEl.value = next;
  setLogsDropdownLabel(rootEl, listEl, next, labelFor);
  inputEl.dispatchEvent(new Event("change", { bubbles: true }));
  refreshDropdownSearch(listEl);
}

export function syncGroupSelect(page: LogsPage) {
  const rootEl = resolveLogsDropdownRoot(
    page,
    page.ui.groupSelect,
    page.domIds.groupDropdown,
    "group",
  );
  const inputEl = resolveLogsDropdownInput(
    page,
    page.ui.groupSelect,
    rootEl,
    page.domIds.groupInput,
    "group",
    page.domIds.groupInputName,
  );
  const listEl = resolveDropdownList(page, rootEl, page.domIds.groupList);
  const groups = getGroupsFromLogs(page);

  page.ui.groupSelect = inputEl;
  syncDropdown(rootEl, inputEl, listEl, groups);
}

export function syncLevelSelect(page: LogsPage) {
  const rootEl = resolveLogsDropdownRoot(
    page,
    page.ui.levelSelect,
    page.domIds.levelDropdown,
    "level",
  );
  const inputEl = resolveLogsDropdownInput(
    page,
    page.ui.levelSelect,
    rootEl,
    page.domIds.levelInput,
    "level",
    page.domIds.levelInputName,
  );
  const listEl = resolveDropdownList(page, rootEl, page.domIds.levelList);

  page.ui.levelSelect = inputEl;
  syncDropdown(rootEl, inputEl, listEl, getLevelsFromLogs(page));
  syncOriginInstanceSelect(page);
}

function originInstanceLabel(value: string) {
  return value === "all" ? logsT("allInstances") : logsT("instance", { index: value });
}

function syncOriginInstanceSelect(page: LogsPage) {
  const rootEl = resolveLogsDropdownRoot(page, page.ui.originInstanceSelect, page.domIds.originInstanceDropdown, "instance");
  const inputEl = resolveLogsDropdownInput(
    page,
    page.ui.originInstanceSelect,
    rootEl,
    page.domIds.originInstanceInput,
    "instance",
    page.domIds.originInstanceInputName,
  );
  const listEl = resolveDropdownList(page, rootEl, page.domIds.originInstanceList);
  const instances = getOriginInstancesFromLogs(page);
  const several = instances.length > 1;
  page.state.originInstances = several ? instances : [];
  page.ui.originInstanceSelect = inputEl;
  if (page.ui.originInstanceFilter) page.ui.originInstanceFilter.hidden = !several;
  syncDropdown(rootEl, inputEl, listEl, several ? instances : [], originInstanceLabel);
}
