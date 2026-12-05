import type { ReactNode } from "react";
import { frontendDataAttr, frontendDataAttrs } from "#5vbaqj4pirp3";
import { toString } from "#dqy2d22qyujv";
import dropdown from "#79y0zfcyhzga";
import { Icon } from "#lbkpzw8nphru";
import shared_steps_panel from "#hpgy4recky69";
import type { StepsRecord } from "./../steps/record.js";
import { jsonScript } from "#ndsvdqv80epr";
import { container } from "#6hfutrhvm6x6";
import { primitiveStackClassName } from "#0rl8rpgzssot";
import { InlineRow, Text, TitleDescription } from "#tlkyab3pczjn";
import { LiveRegion } from "#i6fiia6z4x10";

type attr_map = Record<string, string | number | boolean | null | undefined>;

type RuntimeActionProgressProps = {
  container?: string;
  dataAttrs?: Record<string, string>;
  emptyCopy?: string;
  groupHeaders?: Record<string, ReactNode> | null;
  itemContainer?: string;
  lang?: string;
  record?: StepsRecord | null;
};

type RuntimeControlsCardLive = {
  channel: string;
  event: string | string[];
  region: string;
  room?: string;
};

type RuntimeControlsCardProps = {
  actions?: ReactNode;
  attrs?: Record<string, string>;
  children?: ReactNode;
  container?: string;
  description?: ReactNode;
  itemContainer?: string;
  live?: RuntimeControlsCardLive;
  message?: ReactNode;
  steps?: RuntimeActionProgressProps | null;
  title: ReactNode;
};

type RuntimeActivityBootstrapProps = {
  activity?: unknown;
};

type runtime_dropdown_props = {
  className?: string;
  disabled?: boolean;
  id?: string;
  inputId?: string;
  inputProps?: attr_map;
  label?: string;
  name?: string;
  placeholder?: string;
  value?: string;
  wrapperClassName?: string;
};

function runtimeOption(value: unknown) {
  const normalized = toString(value, "nodejs").toLowerCase();
  if (normalized === "bun")
  return { iconSpec: "simple-icons bun", label: "Bun", value: "bun" };
  if (normalized === "deno")
  return { iconSpec: "simple-icons deno", label: "Deno", value: "deno" };
  return {
    iconSpec: "simple-icons nodedotjs",
    label: "Node.js",
    value: "nodejs",
  };
}

function runtimeOptionContent(option: ReturnType<typeof runtimeOption>) {
  return (
    <>
    <Icon spec={option.iconSpec} />
    {option.label}
    </>
  );
}

function runtimeOptions() {
  return ["nodejs", "bun", "deno"].map((value) => {
      const option = runtimeOption(value);
      return {
        html: runtimeOptionContent(option),
        label: option.label,
        value: option.value,
      };
  });
}

function runtime_action_progress(props: RuntimeActionProgressProps = {}) {
  return shared_steps_panel({
      container: props.container,
      itemContainer: props.itemContainer,
      type: "disclosure",
      lang: props.lang,
      progressBarAttr: frontendDataAttr("runtime-action-progress-bar"),
      dataAttrs: {
        ...(props.dataAttrs || {}),
        [frontendDataAttr("runtime-action-progress-panel")]: "",
      },
      emptyCopy:
      String(props.emptyCopy || "").trim() || "No steps yet.",
      hidden: false,
      groupHeaders: props.groupHeaders,
      record: props.record,
  });
}

function runtimeControls(props: RuntimeControlsCardProps) {
  const controls = (
    <>
    {props.actions ? <InlineRow gap="xs" wrap>{props.actions}</InlineRow> : null}
    {props.message ? <Text as="p" muted size="sm">{props.message}</Text> : null}
    </>
  );
  const live = props.live;
  if (!live) return controls;
  return (
    <LiveRegion
    as="div"
    channel={live.channel}
    className={primitiveStackClassName({ gap: "sm" })}
    event={live.event}
    region={live.region}
    room={live.room}
    >
    {controls}
    </LiveRegion>
  );
}

function runtime_controls_card(props: RuntimeControlsCardProps) {
  const steps = props.steps
  ? runtime_action_progress({ container: props.container, itemContainer: props.itemContainer, ...props.steps })
  : null;
  return container({
      ...(props.attrs || {}),
      children: (
        <>
        <TitleDescription description={props.description} gap="xs" title={props.title} />
        {props.children}
        {runtimeControls(props)}
        {steps}
        </>
      ),
      gap: "sm",
      name: props.container,
  });
}

function runtime_activity_bootstrap(props: RuntimeActivityBootstrapProps) {
  return (
    <script
    type="application/json"
    {...frontendDataAttrs({ "runtime-activity-bootstrap": "" })}
    dangerouslySetInnerHTML={{
        __html: jsonScript(
          props && props.activity && typeof props.activity === "object"
          ? props.activity
          : {},
        ),
    }}
    />
  );
}

function runtime_dropdown(props: runtime_dropdown_props) {
  const selected = runtimeOption(props.value);
  return dropdown({
      className: toString(props.className, "width-max"),
      disabled: props.disabled === true,
      id: props.id,
      inputId: props.inputId,
      inputProps: props.inputProps,
      label: props.label,
      name: toString(props.name, "runtime"),
      options: runtimeOptions(),
      placeholder: toString(props.placeholder, selected.label),
      selectedHtml: runtimeOptionContent(selected),
      value: selected.value,
      wrapperClassName: props.wrapperClassName,
  });
}

export {
  runtime_action_progress,
  runtime_activity_bootstrap,
  runtime_controls_card,
  runtime_dropdown,
};
export type {
  RuntimeActionProgressProps,
  RuntimeActivityBootstrapProps,
  RuntimeControlsCardLive,
  RuntimeControlsCardProps,
  runtime_dropdown_props,
};
