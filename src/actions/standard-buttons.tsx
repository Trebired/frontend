import { createElement, type ReactNode } from "react";
import { Icon } from "#lbkpzw8nphru";
import { button } from "#6hfutrhvm6x6";
import { actionLabel, type ActionLabelKey } from "./labels.js";
import { copyTargetId } from "./clipboard.js";
import { type PrimitiveButtonSize, type PrimitiveButtonVariant, type PrimitiveStatusTone } from "#0rl8rpgzssot";
import { frontendDataAttr, frontendDataAttrs } from "#5vbaqj4pirp3";
import type { SubmitActionButtonOptions } from "./types.js";
import { runtimeActionButtonState, type RuntimeActionKind, type RuntimeActionState, type RuntimeStopMode } from "./runtime.js";

type StandardActionButtonProps = {
  actionButton?: SubmitActionButtonOptions;
  button_attrs?: Record<string, unknown>;
  className?: string;
  disabled?: boolean;
  form?: string;
  id?: string;
  lang?: string;
  label?: string;
  tone?: PrimitiveStatusTone;
  type?: "button" | "submit";
};

type RuntimeActionButtonProps = StandardActionButtonProps & {
  runtime?: RuntimeActionState;
};

type CopyButtonProps = {
  attrs?: Record<string, unknown>;
  children?: ReactNode;
  className?: string;
  lang?: string;
  size?: PrimitiveButtonSize;
  target: string;
  title?: string;
  tooltip?: string;
  value?: string;
  variant?: PrimitiveButtonVariant;
};

type RemoveConfirmationProps = {
  confirmText?: string;
  description?: string;
  lang?: string;
  title?: string;
};

const ACTION_META: Record<string, {
  className?: string;
  icon: string;
  key: ActionLabelKey;
  tone?: PrimitiveStatusTone;
  type: "button" | "submit";
}> = {
  forceStop: { icon: "remixicon stop-circle-fill", key: "forceStop", tone: "red", type: "submit" },
  restart: { icon: "remixicon restart-line", key: "restart", tone: "red", type: "submit" },
  start: { icon: "remixicon play-line", key: "start", type: "submit" },
  stop: { icon: "remixicon stop-circle-line", key: "stop", tone: "red", type: "submit" },
};

function standardActionButton(
  kind: keyof typeof ACTION_META,
  props: StandardActionButtonProps = {},
) {
  const meta = ACTION_META[kind];
  return button({
      type: props.type || meta.type,
      className: props.className || meta.className,
      tone: props.tone || meta.tone,
      ...(props.disabled ? { disabled: true } : {}),
      ...(props.form ? { form: props.form } : {}),
      ...(props.id ? { id: props.id } : {}),
      ...(props.actionButton ? { actionButton: props.actionButton } : {}),
      ...(props.button_attrs && typeof props.button_attrs === "object"
        ? props.button_attrs
        : {}),
      children: (
        <>
        <Icon spec={meta.icon} /> {actionLabel(meta.key, props.lang, props.label)}
        </>
      ),
  });
}

function runtimeActionButton(
  kind: "forceStop" | "restart" | "start" | "stop",
  props: RuntimeActionButtonProps,
) {
  const { runtime, ...rest } = props;
  if (!runtime) return standardActionButton(kind, rest);
  const action: RuntimeActionKind = kind === "forceStop" ? "stop" : kind;
  const stopMode: RuntimeStopMode = kind === "forceStop" ? "force" : "graceful";
  const state = runtimeActionButtonState(action, stopMode, runtime);
  return standardActionButton(kind, {
      ...rest,
      button_attrs: { ...(rest.button_attrs || {}), ...state.attrs },
      disabled: rest.disabled === true || state.disabled,
  });
}

function force_stop_button(props: RuntimeActionButtonProps = {}) {
  return runtimeActionButton("forceStop", props);
}

function restart_button(props: RuntimeActionButtonProps = {}) {
  return runtimeActionButton("restart", props);
}

function start_button(
  props: RuntimeActionButtonProps & { confetti?: boolean } = {},
) {
  return runtimeActionButton("start", {
      ...props,
      button_attrs: {
        ...(props.button_attrs || {}),
        ...(props.confetti ? { [frontendDataAttr("confetti")]: "true" } : {}),
      },
  });
}

function stop_button(props: RuntimeActionButtonProps = {}) {
  return runtimeActionButton("stop", props);
}

function copy_button(props: CopyButtonProps) {
  const target = copyTargetId(props.target);
  const tooltip = String(
    props.tooltip || props.title || actionLabel("copy", props.lang),
  ).trim();
  return createElement(
    "copy-button",
    { className: "copy-button-host", style: { display: "contents" } },
    <script {...frontendDataAttrs({ "copy-config": "" })} hidden type="application/json">
    {JSON.stringify({
          target,
          ...(typeof props.value === "string" ? { value: props.value } : {}),
      }).replace(/</g, "\\u003c")}
    </script>,
    button({
        type: "button",
        className: props.className,
        icon: !props.children,
        size: props.size || "md",
        ...(props.variant ? { variant: props.variant } : {}),
        tooltip: true,
        "aria-controls": target,
        "aria-label": String(props.title || actionLabel("copy", props.lang)),
        ...(props.attrs || {}),
        ...(typeof props.value === "string" ? { value: props.value } : {}),
        title: tooltip,
        children: props.children || (
          <>
          <Icon spec="remixicon clipboard-line" {...frontendDataAttrs({ "copy-icon": "idle" })} />
          <Icon hidden spec="remixicon checkbox-circle-line" {...frontendDataAttrs({ "copy-icon": "done" })} />
          </>
        ),
    }),
  );
}

function removeConfirmationAttrs(props: RemoveConfirmationProps = {}) {
  return {
    [frontendDataAttr("confirm-confirm-text")]: actionLabel(
      "remove",
      props.lang,
      props.confirmText,
    ),
    [frontendDataAttr("confirm-description")]: String(props.description || "").trim(),
    [frontendDataAttr("confirm-mode")]: "classic",
    [frontendDataAttr("confirm-title")]: actionLabel("removeItem", props.lang, props.title),
  };
}

export {
  copy_button,
  force_stop_button,
  removeConfirmationAttrs,
  restart_button,
  standardActionButton,
  start_button,
  stop_button,
};
export type {
  CopyButtonProps,
  RemoveConfirmationProps,
  RuntimeActionButtonProps,
  StandardActionButtonProps,
};
