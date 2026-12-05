import { resolveDocumentTarget } from "#er0dlx1gtbzh";
import { createDisclosure } from "#z2c0jqmjqds4";
import { bindStepLinks, renderSharedSteps } from "./dom.js";
import { stepsEnded } from "./model.js";
import { readPanelRecord } from "./record.js";
import { frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";

const lastSteps = new WeakMap();
const actionControls = new Set<HTMLElement>();
const busyDisabled = new WeakSet<HTMLElement>();

function resolveEl(target) {
  if (!target) return null;
  if (typeof target === "string") return resolveDocumentTarget(target);
  return target && target.nodeType === 1 ? target : null;
}

function resolvePanel(target) {
  const el = resolveEl(target);
  if (!el) return null;
  if (el.matches && el.matches(frontendDataSelector("steps-panel"))) return el;
  return el.querySelector ? el.querySelector(frontendDataSelector("steps-panel")) : null;
}

bindStepLinks();

function stepsOf(panel) {
  if (!lastSteps.has(panel)) {
    const record = readPanelRecord(panel);
    lastSteps.set(panel, record ? record.steps.slice() : []);
  }
  return lastSteps.get(panel);
}

function syncTitle(panel: HTMLElement) {
  const root = panel.closest(frontendDataSelector("disclosure")) || panel;
  const title = root.querySelector(frontendDataSelector("steps-title"));
  const name = stepsEnded(stepsOf(panel)) ? "steps-last-title" : "steps-default-title";
  const text = panel.getAttribute(frontendDataAttr(name));
  if (title && text) title.textContent = text;
}

function syncCopy(panel: HTMLElement) {
  const copy = panel.querySelector(frontendDataSelector("steps-copy"));
  if (!copy) return;
  const steps = stepsOf(panel);
  const last = steps.length ? steps[steps.length - 1] : null;
  const message = last && last.message ? String(last.message) : "";
  copy.textContent = message || panel.getAttribute(frontendDataAttr("steps-default-copy")) || "";
}

function paint(panel) {
  const list = panel.querySelector(frontendDataSelector("steps-list"));
  if (list) renderSharedSteps(document, list, stepsOf(panel));
  syncTitle(panel);
  syncCopy(panel);
}

function readStepsPanelRecord(target) {
  const panel = resolvePanel(target);
  return panel ? readPanelRecord(panel) : null;
}

function renderStepsPanel(target, entries) {
  const panel = resolvePanel(target);
  if (!panel) return;
  if (Array.isArray(entries)) lastSteps.set(panel, entries.slice());
  paint(panel);
}

function open(target) {
  const panel = resolvePanel(target);
  const disclosure = panel && panel.closest(frontendDataSelector("disclosure"));
  if (!disclosure) return;
  const controller = createDisclosure(disclosure);
  if (controller) controller.open(false);
}

function setStepsProgress(target, percentInput) {
  const panel = resolvePanel(target);
  const bar = panel && panel.querySelector(frontendDataSelector("progress"));
  if (!bar) return;

  const fill = bar.querySelector(frontendDataSelector("progress-fill"));
  const labelEl = panel.querySelector(frontendDataSelector("progress-label"));
  const percent = Number(percentInput);

  if (!Number.isFinite(percent)) {
    bar.setAttribute(frontendDataAttr("progress-indeterminate"), "true");
    bar.style.removeProperty("--progress-percent");
    if (fill) fill.style.width = "";
    if (labelEl) labelEl.textContent = "";
    return;
  }

  const clamped = Math.max(0, Math.min(100, percent));
  const label = Math.round(clamped) + "%";
  bar.removeAttribute(frontendDataAttr("progress-indeterminate"));
  bar.style.setProperty("--progress-percent", clamped + "%");
  if (fill) fill.style.width = clamped + "%";
  if (labelEl) labelEl.textContent = label;
}

function collectControls(scope): HTMLElement[] {
  if (!scope || scope === true || scope === document) {
    return Array.from(actionControls).filter((control) => control.isConnected);
  }
  if (Array.isArray(scope)) {
    return scope.filter((control) => control instanceof HTMLElement);
  }
  if (scope instanceof Set) {
    return Array.from(scope).filter(
      (control) => control instanceof HTMLElement,
    );
  }
  return scope instanceof HTMLElement ? [scope] : [];
}

function registerActionControls(controls) {
  for (const control of collectControls(controls)) {
    actionControls.add(control);
  }
  return function unregisterActionControls() {
    for (const control of collectControls(controls)) {
      actionControls.delete(control);
    }
  };
}

function setActionsBusy(scope, busy) {
  for (const control of collectControls(scope)) {
    if (busy && !control.hasAttribute("disabled")) {
      busyDisabled.add(control);
      control.setAttribute("disabled", "true");
    }
    if (!busy && busyDisabled.has(control)) {
      busyDisabled.delete(control);
      control.removeAttribute("disabled");
    }
  }
}

const stepsController = {
  resolvePanel,
  readRecord: readStepsPanelRecord,
  renderStepsPanel,
  open,
  progress: setStepsProgress,
  registerActionControls,
  setActionsBusy,
};

export {
  resolvePanel,
  readStepsPanelRecord,
  renderStepsPanel,
  open,
  setStepsProgress as progress,
  registerActionControls,
  setActionsBusy,
};
export default stepsController;
