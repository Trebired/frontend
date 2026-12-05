import { frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";

type LiveFormSnapshot = {
  checked: boolean;
  files: File[];
  value: string;
};

function formFieldKey(
  element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
) {
  if (element instanceof HTMLInputElement && element.type === "file") {
    return element.id || element.name;
  }
  const name = element.name || element.id;
  if (!name) return "";
  if (
    element instanceof HTMLInputElement &&
      (element.type === "checkbox" || element.type === "radio")
  ) {
    return `${name}:${element.value}`;
  }
  return name;
}

function inputFiles(element: HTMLInputElement) {
  return element.files ? Array.from(element.files) : [];
}

function restoreInputFiles(element: HTMLInputElement, files: File[]) {
  if (!files.length) {
    element.value = "";
    return true;
  }
  if (typeof DataTransfer !== "function") return false;
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  try {
    element.files = transfer.files;
    return true;
  } catch {
    return false;
  }
}

function fieldEdited(element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  if (element instanceof HTMLSelectElement) {
    return Array.from(element.options).some((option) => option.selected !== option.defaultSelected);
  }
  if (element instanceof HTMLTextAreaElement) return element.value !== element.defaultValue;
  if (element.type === "hidden") return true;
  if (element.type === "file") return inputFiles(element).length > 0;
  if (element.type === "checkbox" || element.type === "radio") return element.checked !== element.defaultChecked;
  return element.value !== element.defaultValue;
}

function captureFormState(root: ParentNode) {
  const state = new Map<string, LiveFormSnapshot>();
  root.querySelectorAll<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>(
    "input,select,textarea",
  ).forEach((element) => {
      const key = formFieldKey(element);
      if (!key || !fieldEdited(element)) return;
      state.set(key, {
          checked: element instanceof HTMLInputElement ? element.checked : false,
          files: element instanceof HTMLInputElement && element.type === "file"
          ? inputFiles(element)
          : [],
          value: element instanceof HTMLInputElement && element.type === "file"
          ? ""
          : element.value,
      });
  });
  return state;
}

function restoreFormElementState(
  element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  snapshot: LiveFormSnapshot,
) {
  if (element instanceof HTMLInputElement && element.type === "file") {
    restoreInputFiles(element, snapshot.files);
    return;
  }
  element.value = snapshot.value;
  if (element instanceof HTMLInputElement) element.checked = snapshot.checked;
}

function restoreFormState(
  root: ParentNode,
  state: Map<string, LiveFormSnapshot>,
) {
  root.querySelectorAll<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>(
    "input,select,textarea",
  ).forEach((element) => {
      const snapshot = state.get(formFieldKey(element));
      if (!snapshot) return;
      restoreFormElementState(element, snapshot);
  });
}

function captureWizardSteps(root: ParentNode) {
  const state = new Map<string, string>();
  root.querySelectorAll("wizard-root").forEach((wizardRoot) => {
      if (!(wizardRoot instanceof HTMLElement) || !wizardRoot.id) return;
      const activeStep = wizardRoot.querySelector(
        `wizard-step${frontendDataSelector("wizard-step-state", "active")}`,
      );
      if (activeStep instanceof HTMLElement && activeStep.id) {
        state.set(wizardRoot.id, activeStep.id);
      }
  });
  return state;
}

function restoreWizardStepChildren(
  wizardRoot: HTMLElement,
  targetStepId: string,
) {
  Array.from(wizardRoot.children).forEach((child) => {
      if (
        !(child instanceof HTMLElement) ||
          child.tagName.toLowerCase() !== "wizard-step"
      ) {
        return;
      }
      const isTarget = child.id === targetStepId;
      child.hidden = !isTarget;
      if (isTarget) {
        child.setAttribute(frontendDataAttr("wizard-step-state"), "active");
        child.removeAttribute("aria-hidden");
        child.removeAttribute("inert");
        return;
      }
      child.removeAttribute(frontendDataAttr("wizard-step-state"));
      child.setAttribute("aria-hidden", "true");
      child.setAttribute("inert", "");
  });
}

function restoreWizardSteps(root: ParentNode, state: Map<string, string>) {
  if (!state.size) return;
  root.querySelectorAll("wizard-root").forEach((wizardRoot) => {
      if (!(wizardRoot instanceof HTMLElement) || !wizardRoot.id) return;
      const targetStepId = state.get(wizardRoot.id);
      if (targetStepId) restoreWizardStepChildren(wizardRoot, targetStepId);
  });
}

function importChildNodes(element: Element) {
  return Array.from(element.childNodes).map((node) => {
      return document.importNode(node, true);
  });
}

export {
  captureFormState,
  captureWizardSteps,
  importChildNodes,
  restoreFormState,
  restoreWizardSteps,
};
export type { LiveFormSnapshot };
