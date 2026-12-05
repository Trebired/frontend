import { ActionForm } from "#gknmswavy1t3";
import { Button as FrontendButton, Container as FrontendContainer } from "#4woymc9xhupl";
import type {
  ActionFormProps,
  AvatarProps,
  ButtonProps,
  ContainerProps,
  CsrfInputProps,
  FlagProps,
  PillProps,
  SeparatorProps,
  StatusDotProps,
  bar_props,
  circle_props,
  list_props,
  masonry_props,
} from "./types.js";
import {
  primitiveButtonClassName,
  primitiveContainerClassName,
  primitiveGridClassName,
  primitiveInlineRowClassName,
  primitiveStackClassName,
  primitiveStatusDotClassName,
  primitiveTextClassName,
} from "./classes.js";
import { actionButtonAttrs, actionTriggerAttrs, joinClassNames, toText, wrapTriggerHostNode } from "./shared.js";
import { frontendClassName, frontendContainerClassName, frontendDataAttrs } from "#5vbaqj4pirp3";
import { badge as badgeNode } from "./badge.js";

function primitiveTooltipText(tooltip: ButtonProps["tooltip"]) {
  return typeof tooltip === "string" ? tooltip.trim() : "";
}

function primitiveTooltipAttrs(tooltipText: string, title: ButtonProps["title"]) {
  if (!tooltipText) return title ? { title } : {};
  return {
    ...frontendDataAttrs({ "tooltip": tooltipText }),
    "aria-description": tooltipText,
  };
}

const POPOVER_ITEM_CLASS = frontendClassName("popover-item");

function isPopoverItem(className: unknown) {
  return toText(className).split(/\s+/u).includes(POPOVER_ITEM_CLASS);
}

function popoverItemButton(props: ButtonProps) {
  const {
    actionButton, actionTrigger, active, align: _align, badge: badgeValue, children, className, icon: _icon,
    size: _size, title, tone: _tone, tooltip, type = "button", variant: _variant, ...rest
  } = props;
  return (
    <button
    type={type}
    className={toText(className)}
    {...frontendDataAttrs({ "active": active ? "true" : undefined })}
    {...actionButtonAttrs(actionButton)}
    {...actionTriggerAttrs(actionTrigger)}
    {...rest}
    {...primitiveTooltipAttrs(primitiveTooltipText(tooltip), title)}
    >
    {children}
    {badgeNode({ value: badgeValue })}
    </button>
  );
}

function primitiveButton(props: ButtonProps) {
  if (isPopoverItem(props.className)) return popoverItemButton(props);
  const {
    actionButton,
    actionTrigger,
    active,
    align,
    badge,
    children,
    className,
    icon,
    size,
    title,
    tone,
    tooltip,
    variant,
    ...rest
  } = props;
  return (
    <FrontendButton
    className={primitiveButtonClassName({
          active,
          align,
          className,
          icon,
          size,
          tone,
          tooltip,
          variant,
    })}
    {...frontendDataAttrs({ "active": active ? "true" : undefined })}
    {...actionButtonAttrs(actionButton)}
    {...actionTriggerAttrs(actionTrigger)}
    {...rest}
    {...primitiveTooltipAttrs(primitiveTooltipText(tooltip), title)}
    variant={variant}
    >
    {children}
    {badgeNode({ value: badge })}
    </FrontendButton>
  );
}

function primitiveContainer(props: ContainerProps) {
  const {
    actionTrigger, center, children, className, gap, grow, horizontalCenter,
    layout, noShrink, padding, scroll, verticalCenter, ...rest
  } = props;
  const classOptions = { center, className, gap, grow, horizontalCenter, layout, noShrink, padding, scroll, verticalCenter };
  return wrapTriggerHostNode(
    <FrontendContainer className={primitiveContainerClassName(classOptions)} {...rest}>
    {children}
    </FrontendContainer>,
    actionTrigger,
  );
}

function action_form(props: ActionFormProps) {
  const {
    action,
    body,
    children,
    ignoreResponseAction,
    lifecycle,
    method = "post",
    success,
    successTab,
    ...rest
  } = props;
  return (
    <ActionForm
    {...rest}
    action={action}
    body={body}
    ignoreResponseAction={ignoreResponseAction}
    lifecycle={lifecycle}
    method={method}
    success={success}
    successTab={successTab}
    >
    {children}
    </ActionForm>
  );
}

function csrfInput(props: CsrfInputProps) {
  const value = toText(props.token);
  if (props.optional === true && !value) return null;
  return <input type="hidden" name="_csrf" value={value} />;
}

function flag(props: FlagProps) {
  const country = String(props.country || "").trim().toUpperCase();
  if (!country) return null;
  const label = props.label ?? country;
  return (
    <span
    aria-label={label}
    className={joinClassNames(frontendClassName(`flag:${country}`), props.className)}
    role="img"
    style={props.style}
    />
  );
}

function avatar(props: AvatarProps) {
  const sizeClass = props.size ? ` ${frontendClassName(String(props.size))}` : "";
  if (props.src) {
    return (
      <img
      alt={props.alt}
      className={joinClassNames(`${frontendClassName("avatar")}${sizeClass}`, props.className)}
      height={props.height}
      referrerPolicy="no-referrer"
      src={props.src}
      style={props.style}
      width={props.width}
      />
    );
  }
  return (
    <div
    aria-hidden="true"
    className={joinClassNames(`${frontendClassName("avatar")}${sizeClass} ${frontendClassName("unknown")}`, props.className)}
    style={props.style}
    />
  );
}

function pill(props: PillProps) {
  const { children, className, ...rest } = props;
  return (
    <span className={joinClassNames(frontendClassName("pill"), className)} {...rest}>
    {children}
    </span>
  );
}

function separator(props: SeparatorProps = {}) {
  const orientation = props.orientation === "vertical" ? "vertical" : "horizontal";
  const classNameText = toText(props.className);
  const visible =
  orientation === "vertical" ||
    props.visible === true ||
    /\bui-separator-visible\b/u.test(classNameText);
  if (!visible) return null;
  return (
    <div
    aria-orientation={orientation}
    className={joinClassNames(
        frontendClassName("ui-separator"),
        orientation === "vertical" ? frontendClassName("ui-separator-vertical") : frontendClassName("ui-separator-horizontal"),
        classNameText,
    )}
    role="separator"
    />
  );
}

function list<T = unknown>(props: list_props<T>) {
  const items = Array.isArray(props.items) ? props.items : [];
  const className = props.className
  ? toText(props.className)
  : primitiveStackClassName({ className: "list", gap: "xs" });
  const itemClassName = toText(props.itemClassName);
  return (
    <div className={className} style={props.style}>
    {items.map((item, index) => (
          <div
          {...((props.getItemProps ? props.getItemProps(item, index) : {}) as any)}
          className={itemClassName || undefined}
          key={props.getKey ? props.getKey(item, index) : `list_item_${index}`}
          >
          {props.renderItem(item, index)}
          </div>
    ))}
    </div>
  );
}

function masonryTracks(count: number) {
  return count === 1 ? { columns: 2 as const } : { auto: "lg" as const };
}

function masonry(props: masonry_props) {
  const { columns, gap, ...attrs } = props;
  const safeColumns = Array.isArray(columns)
  ? columns.filter((column) => column != null && column !== false)
  : [];
  return (
    <div {...attrs} className={primitiveGridClassName({ ...masonryTracks(safeColumns.length), className: attrs.className, gap: gap || "sm" })}>
    {safeColumns.map((column, index) => (
          <div className={primitiveStackClassName({ gap: gap || "sm" })} key={`masonry_column_${index}`}>
          {column}
          </div>
    ))}
    </div>
  );
}

function parse_wrapper_attributes(value?: string) {
  const raw = toText(value);
  if (!raw) return {};
  return raw.split(/\s+/).filter(Boolean).reduce((attrs, key) => {
      attrs[key] = "";
      return attrs;
    }, {} as Record<string, string>);
}

function bar(props: bar_props) {
  const percent = Number.isFinite(Number(props.percent))
  ? Math.max(0, Math.min(100, Number(props.percent)))
  : 0;
  const className = primitiveStackClassName({
      className: frontendContainerClassName(props.container),
      gap: props.gap || "xs",
  });
  return (
    <div className={className} hidden={props.hidden === true} {...parse_wrapper_attributes(props.wrapperAttributes)}>
    <div className={primitiveInlineRowClassName({ gap: "xs" })}>
    <span className={primitiveTextClassName({ size: "sm" })} {...frontendDataAttrs({ "progress-meta": "" })}>
    {String(props.meta || "")}
    </span>
    {props.showLabel === false ? null : (
        <span className={primitiveTextClassName({ muted: true, right: true, size: "sm" })} {...frontendDataAttrs({ "progress-label": "" })}>
        {String(props.label || "")}
        </span>
    )}
    </div>
    <div
    className={frontendClassName("progress")}
    {...frontendDataAttrs({ "progress": "" })}
    style={{ ["--progress-percent" as any]: `${percent}%` }}
    >
    <div {...frontendDataAttrs({ "progress-mount": "" })}>
    <span {...frontendDataAttrs({ "progress-fill": "" })} style={{ width: `${percent}%` }} />
    </div>
    </div>
    </div>
  );
}

function circle(props: circle_props) {
  return (
    <div
    aria-hidden="true"
    className={`${frontendClassName("loader-circle")} ${frontendClassName(String(props.size || "md"))}`}
    />
  );
}

function status_dot(props: StatusDotProps) {
  const { ariaHidden, className, size, title, tone, ...rest } = props;
  return (
    <span
    {...rest}
    className={primitiveStatusDotClassName({ className, size, tone })}
    {...(ariaHidden !== false ? { "aria-hidden": "true" } : {})}
    {...(title ? { title } : {})}
    />
  );
}

export {
  action_form,
  avatar,
  bar,
  primitiveButton as button,
  circle,
  primitiveContainer as container,
  csrfInput,
  flag,
  list,
  masonry,
  pill,
  separator,
  status_dot,
};
