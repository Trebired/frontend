import { frontendDataAttr } from "#5vbaqj4pirp3";
import { normalizeSharedSteps } from "./model.js";
import type { SharedStepCardInput } from "./model.js";

type StepsRecord = {
  copy?: string;
  meta?: string;
  percent?: number | null;
  steps: SharedStepCardInput[];
  updatedAt?: string;
};

const MAX_SAVED_STEPS = 200;

const RECORD_ATTR = frontendDataAttr("steps-record");

function normalizeStepsRecord(input: unknown): StepsRecord | null {
  if (!input || typeof input !== "object") return null;
  const source = input as Record<string, unknown>;
  const steps = normalizeSharedSteps(source.steps).slice(-MAX_SAVED_STEPS);
  const percent = Number(source.percent);
  return {
    copy: String(source.copy || ""),
    meta: String(source.meta || ""),
    percent: source.percent == null || !Number.isFinite(percent) ? null : Math.max(0, Math.min(100, percent)),
    steps,
    updatedAt: String(source.updatedAt || ""),
  };
}

function readPanelRecord(panel: Element): StepsRecord | null {
  const raw = panel.getAttribute(RECORD_ATTR);
  if (!raw) return null;
  try {
    return normalizeStepsRecord(JSON.parse(raw));
  } catch {
    return null;
  }
}

function stepsRecordAttrs(record: StepsRecord | null | undefined) {
  const normalized = normalizeStepsRecord(record);
  const attrs: Record<string, string> = {};
  if (normalized && normalized.steps.length) attrs[RECORD_ATTR] = JSON.stringify(normalized);
  return attrs;
}

export type { StepsRecord };
export {
  MAX_SAVED_STEPS,
  normalizeStepsRecord,
  readPanelRecord,
  RECORD_ATTR,
  stepsRecordAttrs,
};
