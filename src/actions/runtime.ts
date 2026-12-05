import { frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";

type RuntimeActionKind = "restart" | "start" | "stop";
type RuntimeStopMode = "force" | "graceful";
type RuntimeStatusInput = unknown;

type RuntimeActionState = {
  locked?: boolean;
  pendingAction?: unknown;
  status: RuntimeStatusInput | RuntimeStatusInput[];
  waiting?: boolean;
};

type RuntimeActionAllowedInput = {
  kind: RuntimeActionKind;
  pendingAction?: unknown;
  status: RuntimeStatusInput | RuntimeStatusInput[];
  stopMode?: RuntimeStopMode;
};

type RuntimeActionApplyState = {
  busy?: Element | null;
  pendingAction?: unknown;
  status: RuntimeStatusInput | RuntimeStatusInput[];
  waiting?: boolean;
};

const RUNTIME_STATUSES = ["queued", "starting", "running", "stopping", "stopped", "failed", "unknown"] as const;
const ACTION_ATTR = frontendDataAttr("runtime-action");
const STOP_MODE_ATTR = frontendDataAttr("runtime-stop-mode");
const LOCKED_ATTR = frontendDataAttr("runtime-locked");

function normalizeRuntimeStatus(input: unknown): string {
  const status = String(input ?? "").trim().toLowerCase();
  return (RUNTIME_STATUSES as readonly string[]).includes(status) ? status : "";
}

function normalizeKind(input: unknown): RuntimeActionKind {
  const kind = String(input ?? "").trim().toLowerCase();
  return kind === "restart" || kind === "stop" ? kind : "start";
}

function allowedWhilePending(kind: RuntimeActionKind, stopMode: RuntimeStopMode, pending: string): boolean {
  if (pending === "stop") return kind === "stop" && stopMode === "force";
  return kind === "stop";
}

function allowedForStatus(kind: RuntimeActionKind, stopMode: RuntimeStopMode, status: string): boolean {
  if (status === "unknown") return false;
  if (status === "running") return kind !== "start";
  if (status === "queued" || status === "starting") return kind === "stop";
  if (status === "stopping") return kind === "stop" && stopMode === "force";
  return kind === "start";
}

function statusList(input: RuntimeStatusInput | RuntimeStatusInput[]): RuntimeStatusInput[] {
  return Array.isArray(input) ? input : [input];
}

function runtimeActionAllowed(input: RuntimeActionAllowedInput): boolean {
  const kind = normalizeKind(input.kind);
  const stopMode: RuntimeStopMode = input.stopMode === "force" ? "force" : "graceful";
  const pending = String(input.pendingAction ?? "").trim().toLowerCase();
  if (pending) return allowedWhilePending(kind, stopMode, pending);
  return statusList(input.status).some((status) => allowedForStatus(kind, stopMode, normalizeRuntimeStatus(status)));
}

function runtimeActionButtonState(kind: RuntimeActionKind, stopMode: RuntimeStopMode, state: RuntimeActionState) {
  const allowed = runtimeActionAllowed({ kind, pendingAction: state.pendingAction, status: state.status, stopMode });
  return {
    attrs: {
      [ACTION_ATTR]: kind,
      [STOP_MODE_ATTR]: stopMode,
      ...(state.locked ? {[LOCKED_ATTR]: "true" } : {}),
    },
    disabled: state.locked === true || state.waiting === true || !allowed,
  };
}

function runtimeButtonsIn(root: ParentNode): HTMLButtonElement[] {
  return Array.from(root.querySelectorAll<HTMLButtonElement>(`button${frontendDataSelector("runtime-action")}`));
}

function applyRuntimeActionStates(buttons: Iterable<Element>, state: RuntimeActionApplyState): void {
  for (const button of buttons) {
    if (!(button instanceof HTMLButtonElement) || !button.hasAttribute(ACTION_ATTR)) continue;
    const kind = normalizeKind(button.getAttribute(ACTION_ATTR));
    const stopMode: RuntimeStopMode = button.getAttribute(STOP_MODE_ATTR) === "force" ? "force" : "graceful";
    const enabled = !button.hasAttribute(LOCKED_ATTR) &&
      button !== state.busy &&
      state.waiting !== true &&
      runtimeActionAllowed({ kind, pendingAction: state.pendingAction, status: state.status, stopMode });
    button.disabled = !enabled;
  }
}

export {
  applyRuntimeActionStates,
  normalizeRuntimeStatus,
  RUNTIME_STATUSES,
  runtimeActionAllowed,
  runtimeActionButtonState,
  runtimeButtonsIn,
};
export type {
  RuntimeActionAllowedInput,
  RuntimeActionApplyState,
  RuntimeActionKind,
  RuntimeActionState,
  RuntimeStopMode,
};
