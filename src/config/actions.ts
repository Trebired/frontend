import { assertPlainObject, invalidConfig, requiredText as text } from "./shared.js";

import type { FrontendActionsConfig, FrontendActionTone, NormalizedFrontendActionConfig, NormalizedFrontendActionsConfig } from "./types/actions.js";

const ACTION_FIELDS = ["icon", "labels", "tone", "type"];
const TONES: readonly FrontendActionTone[] = ["green", "highlight", "red", "yellow"];
const ROOT = "config.actions";

function normalizeLabels(value: unknown, pathLabel: string): Record<string, string> {
  const source = assertPlainObject(value, pathLabel);
  const out: Record<string, string> = {};
  for (const [lang, label] of Object.entries(source)) out[lang.trim().toLowerCase()] = text(label, `${pathLabel}.${lang}`);
  if (!Object.keys(out).length) throw invalidConfig(`${pathLabel} needs at least one language`);
  return out;
}

function normalizeTone(value: unknown, pathLabel: string): FrontendActionTone | "" {
  if (value === undefined) return "";
  if (!TONES.includes(value as FrontendActionTone)) throw invalidConfig(`${pathLabel} must be one of ${TONES.join(", ")}`);
  return value as FrontendActionTone;
}

function normalizeType(value: unknown, pathLabel: string): "button" | "submit" {
  if (value === undefined) return "submit";
  if (value !== "button" && value !== "submit") throw invalidConfig(`${pathLabel} must be "button" or "submit"`);
  return value;
}

function normalizeAction(value: unknown, pathLabel: string): NormalizedFrontendActionConfig {
  const source = assertPlainObject(value, pathLabel);
  for (const key of Object.keys(source)) {
    if (!ACTION_FIELDS.includes(key)) throw invalidConfig(`${pathLabel}.${key} is not supported`);
  }
  return {
    icon: text(source.icon, `${pathLabel}.icon`),
    labels: normalizeLabels(source.labels, `${pathLabel}.labels`),
    tone: normalizeTone(source.tone, `${pathLabel}.tone`),
    type: normalizeType(source.type, `${pathLabel}.type`),
  };
}

function normalizeActionsConfig(value: unknown): NormalizedFrontendActionsConfig {
  if (value === undefined) return {};
  const source = assertPlainObject(value, ROOT);
  const out: NormalizedFrontendActionsConfig = {};
  for (const [key, action] of Object.entries(source)) {
    if (!/^[a-z][a-zA-Z0-9]*$/u.test(key)) throw invalidConfig(`${ROOT}.${key} must be a camelCase name`);
    out[key] = normalizeAction(action, `${ROOT}.${key}`);
  }
  return out;
}

function defineActions<const T extends FrontendActionsConfig>(actions: T): T {
  return actions;
}

export { defineActions, normalizeActionsConfig };
