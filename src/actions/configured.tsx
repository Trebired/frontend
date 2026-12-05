import type { ReactNode } from "react";
import { Icon } from "#lbkpzw8nphru";
import { button } from "#6hfutrhvm6x6";
import { normalizeActionsConfig } from "./../config/actions.js";
import type { FrontendActionsConfig, FrontendActionTone, NormalizedFrontendActionsConfig } from "./../config/types/actions.js";
import type { SubmitActionButtonOptions } from "./types.js";

type ConfiguredActionButtonProps = {
  actionButton?: SubmitActionButtonOptions;
  button_attrs?: Record<string, unknown>;
  className?: string;
  disabled?: boolean;
  display?: "icon" | "text";
  form?: string;
  href?: string;
  id?: string;
  label?: ReactNode;
  lang?: string;
  tone?: FrontendActionTone;
  tooltip?: string;
  type?: "button" | "submit";
};

let configured: NormalizedFrontendActionsConfig = {};

function configureFrontendActions(actions: FrontendActionsConfig | undefined): void {
  configured = normalizeActionsConfig(actions);
}

function actionLabel(labels: Record<string, string>, lang: unknown): string {
  const wanted = String(lang || "").trim().toLowerCase().split("-")[0] || "";
  return labels[wanted] || labels.en || Object.values(labels)[0] || "";
}

function action_button(key: string, props: ConfiguredActionButtonProps = {}) {
  const action = configured[key];
  if (!action) throw new Error(`action_button :: no action named "${key}" in the frontend config actions`);
  const label = props.label || actionLabel(action.labels, props.lang);
  const iconOnly = props.display === "icon";
  const glyph = <Icon spec={action.icon} />;
  return button({
      type: props.type || action.type,
      className: props.className,
      tone: props.tone || action.tone || undefined,
      ...(props.disabled ? { disabled: true } : {}),
      ...(props.form ? { form: props.form } : {}),
      ...(props.id ? { id: props.id } : {}),
      ...(props.href ? { href: props.href } : {}),
      ...(props.actionButton ? { actionButton: props.actionButton } : {}),
      ...(iconOnly ? { icon: true, size: "lg" as const, tooltip: String(props.tooltip || label) } : {}),
      ...(props.button_attrs && typeof props.button_attrs === "object" ? props.button_attrs : {}),
      children: iconOnly ? glyph : <>{glyph} {label}</>,
  });
}

export { action_button, configureFrontendActions };
export type { ConfiguredActionButtonProps };
