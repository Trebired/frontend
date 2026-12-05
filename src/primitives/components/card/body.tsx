import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { Icon } from "#lbkpzw8nphru";
import { search_config_script } from "#f1earyowcgbb";
import type {
  BodyProps,
  SelectCardItem,
  SelectCardsProps,
  attr_map,
} from "#xb7hv37sq5h5";
import {
  primitiveGridClassName,
  primitiveInlineRowClassName,
  primitiveStackClassName,
  primitiveTextClassName,
} from "#0rl8rpgzssot";
import { InlineRow, Stack } from "#tlkyab3pczjn";
import { joinClassNames, toText, wrapTriggerHostNode } from "#6mupcizo1mwq";
import { frontendClassName, frontendContainerClassName, frontendDataAttrs } from "#5vbaqj4pirp3";
import { INTERACTIVE_TARGET_SELECTOR } from "#er0dlx1gtbzh";

const CARD_BODY_DIVIDER_CLASS = frontendClassName("card-body-divider");

function stripGapClasses(value: string) {
  return value
  .split(/\s+/)
  .filter(Boolean)
  .filter((token) => !/^gap(?:-[a-z0-9]+)?$/iu.test(token))
  .join(" ");
}

function liveCardNode(props: BodyProps, node: ReactNode) {
  const kind = toText(props.live?.kind);
  const id = toText(props.live?.id);
  const channel = toText(props.live?.channel);
  if (!kind || !id || !channel) return node;
  return (
    <span
    {...frontendDataAttrs({ "live-card": "" })}
    {...frontendDataAttrs({ "live-channel": channel })}
    {...frontendDataAttrs({ "live-id": id })}
    {...frontendDataAttrs({ "live-kind": kind })}
    style={{ display: "contents" }}
    >
    {node}
    </span>
  );
}

function resolveWidth(props: BodyProps) {
  if (props.width === "full") return "full";
  if (props.width === "fit") return "fit";
  return props.titleWidthFit !== false ? "fit" : "full";
}

function resolvedTitleClassName(props: BodyProps) {
  return primitiveTextClassName({
      breakWord: true,
      className: props.titleClassName,
      widthFit: resolveWidth(props) === "fit",
  });
}

function resolvedSubtitleClassName(props: BodyProps) {
  return primitiveTextClassName({
      breakWord: true,
      className: props.subtitleClassName,
      muted: true,
      size: "sm",
  });
}

function titleStyle(titleClassName: string) {
  const usesWidthFit = titleClassName.split(/\s+/).includes("width-fit");
  return { flex: usesWidthFit ? "0 1 auto" : "1 1 auto" };
}

function card_icon(props: { children?: ReactNode; className?: string }) {
  if (!props.children) return null;
  return (
    <InlineRow
    aria-hidden="true"
    className={joinClassNames(frontendClassName("card-icon"), props.className)}
    gap="xs"
    noStretch
    verticalCenter
    >
    {props.children}
    </InlineRow>
  );
}

function iconBlock(props: BodyProps, showDivider: boolean) {
  if (!props.icon) return null;
  return (
    <>
    {card_icon({ children: props.icon })}
    {showDivider ? <span aria-hidden="true" className={CARD_BODY_DIVIDER_CLASS} /> : null}
    </>
  );
}

function titleSpan(props: BodyProps, titleClassName: string) {
  return (
    <span
    className={titleClassName}
    style={titleStyle(titleClassName)}
    {...((props.titleAttrs || {}) as attr_map)}
    >
    {props.title}
    </span>
  );
}

function titleRow(
  props: BodyProps,
  titleClassName: string,
  showTitleMeta: boolean,
  showActions: boolean,
) {
  const hasAside = Boolean((showTitleMeta && props.meta) || (showActions && props.actions));
  if (!props.title && !hasAside) return null;
  if (!hasAside) return titleSpan(props, titleClassName);
  const actionsClassName = toText(
    props.actionsClassName,
    primitiveInlineRowClassName({ fit: true, gap: "xs2" }),
  );
  return (
    <InlineRow gap="xs">
    {titleSpan(props, titleClassName)}
    {showTitleMeta && props.meta ? props.meta : null}
    {showActions && props.actions ? (
        <div className={frontendClassName("right")}>
        <div className={actionsClassName}>{props.actions}</div>
        </div>
      ) : null}
    </InlineRow>
  );
}

function contentColumn(
  props: BodyProps,
  showTitleMeta: boolean,
  showActions: boolean,
  showSegments: boolean,
) {
  const titleClassName = resolvedTitleClassName(props);
  return (
    <Stack gap="xs" grow>
    {titleRow(props, titleClassName, showTitleMeta, showActions)}
    {props.subtitle ? <div className={resolvedSubtitleClassName(props)}>{props.subtitle}</div> : null}
    {showSegments ? props.segments : null}
    {props.extra}
    </Stack>
  );
}

function titleOnly(props: BodyProps, showSegments: boolean) {
  return !props.subtitle && !(showSegments && props.segments) && !props.extra;
}

function contentBlock(
  props: BodyProps,
  bodyClassName: string,
  options: {
    hasIcon: boolean;
    showActions: boolean;
    showDivider: boolean;
    showSegments: boolean;
    showTitleMeta: boolean;
  },
) {
  return (
    <div
    className={primitiveInlineRowClassName({
          className: joinClassNames(
            frontendClassName("card-body"),
            titleOnly(props, options.showSegments) ? frontendClassName("title-only") : "",
            bodyClassName,
          ),
          gap: "xs",
    })}
    >
    {options.hasIcon ? iconBlock(props, options.showDivider) : null}
    {contentColumn(props, options.showTitleMeta, options.showActions, options.showSegments)}
    {props.aside ? <div className={frontendClassName("card-body-aside")}>{props.aside}</div> : null}
    </div>
  );
}

function selectCardNode(
  props: BodyProps,
  className: string,
  content: ReactNode,
  selected: boolean,
  disabled: boolean,
) {
  return (
    <div
    {...((props.dataAttrs || {}) as attr_map)}
    id={props.id}
    aria-disabled={disabled ? "true" : undefined}
    aria-selected={selected ? "true" : "false"}
    className={className || undefined}
    {...frontendDataAttrs({ "card-item": "", "excluded": selected ? undefined : "true", "selected": selected ? "true" : undefined })}
    {...frontendDataAttrs({ "select-card": "" })}
    {...frontendDataAttrs({ "value": toText(props.select?.value) || undefined })}
    role="button"
    style={{ textAlign: "left", width: "100%" }}
    tabIndex={disabled ? -1 : selected || props.select?.focusable ? 0 : -1}
    >
    {content}
    </div>
  );
}

function searchableBodyNode(props: BodyProps, node: ReactNode) {
  return props.search ? (
    <span {...frontendDataAttrs({ "search-item": "" })} style={{ display: "contents" }}>
    {search_config_script({ config: props.search, kind: "item" })}
    {node}
    </span>
  ) : node;
}

function bodyState(props: BodyProps) {
  const typeConfig = props.type && typeof props.type === "object" ? props.type : {};
  const showIcon = typeConfig.icon !== false;
  const selected = (props.select && props.select.selected === true) || props.active === true;
  return {
    baseClassName: joinClassNames(frontendContainerClassName(props.container), props.className),
    bodyClassName: stripGapClasses(toText(props.bodyClassName)),
    disabled: props.select && props.select.disabled === true,
    options: {
      hasIcon: Boolean(showIcon && props.icon),
      showActions: typeConfig.actions !== false,
      showDivider: props.showDivider !== false && typeConfig.divider !== false,
      showSegments: typeConfig.segments !== false,
      showTitleMeta: typeConfig.titleMeta !== false,
    },
    selected,
  };
}

function activatedFromRow(event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) {
  const target = event.target instanceof Element ? event.target.closest(INTERACTIVE_TARGET_SELECTOR) : null;
  return !target || target === event.currentTarget;
}

function activationProps(props: BodyProps) {
  const activate = props.onActivate;
  if (!activate) return {};
  return {
    "aria-current": props.active ? "true" as const : undefined,
    "onClick": (event: MouseEvent<HTMLElement>) => {
      if (activatedFromRow(event)) activate();
    },
    "onKeyDown": (event: KeyboardEvent<HTMLElement>) => {
      if ((event.key !== "Enter" && event.key !== " ") || event.target !== event.currentTarget) return;
      event.preventDefault();
      activate();
    },
    "role": "button",
    "tabIndex": 0,
  };
}

function plainBodyNode(props: BodyProps, baseClassName: string, content: ReactNode, selected: boolean) {
  const rendered = (
    <div
    {...((props.dataAttrs || {}) as attr_map)}
    id={props.id}
    className={baseClassName || undefined}
    {...frontendDataAttrs({ "card-item": "", "selected": selected ? "true" : undefined })}
    {...activationProps(props)}
    >
    {content}
    </div>
  );
  return liveCardNode(props, wrapTriggerHostNode(rendered, props.actionTrigger));
}

function card_body(props: BodyProps) {
  const state = bodyState(props);
  const content = contentBlock(props, state.bodyClassName, state.options);
  if (props.select) {
    return searchableBodyNode(
      props,
      wrapTriggerHostNode(
        selectCardNode(props, state.baseClassName, content, state.selected, Boolean(state.disabled)),
        props.actionTrigger,
      ),
    );
  }
  return searchableBodyNode(props, plainBodyNode(props, state.baseClassName, content, state.selected));
}

function selectLayoutClassName(props: SelectCardsProps) {
  return props.layout === "column"
  ? primitiveStackClassName({ className: props.className, gap: "sm" })
  : primitiveGridClassName({ auto: "md", className: props.className, gap: "sm" });
}

function selectExtra(item: SelectCardItem): ReactNode {
  if (!item.details && !item.content) return null;
  return (
    <>
    {item.details ? <div className={primitiveTextClassName({ muted: true, size: "sm" })}>{item.details}</div> : null}
    {item.content ? <div>{item.content}</div> : null}
    </>
  );
}

function selectFocusIndex(items: SelectCardItem[]) {
  if (items.some((item) => item.selected === true && item.disabled !== true)) return -1;
  return items.findIndex((item) => item.disabled !== true);
}

function selectCardItem(item: SelectCardItem, index: number, showIcon: boolean, focusIndex: number, container?: string) {
  const value = toText(item.value);
  const key = toText(item.id, value || `select-card-${index}`);
  return (
    <span key={key} style={{ display: "contents" }}>
    {card_body({
          className: joinClassNames(frontendClassName("height-max"), item.className),
          container,
          dataAttrs: item.attrs,
          extra: selectExtra(item),
          icon: showIcon && item.iconSpec ? <Icon spec={item.iconSpec} /> : null,
          meta: item.titleMeta,
          select: {
            buttonType: item.buttonType,
            disabled: item.disabled === true,
            focusable: index === focusIndex,
            selected: item.selected === true,
            value,
          },
          showDivider: showIcon,
          subtitle: item.description,
          title: item.title || "",
          titleWidthFit: false,
          width: "full",
    })}
    </span>
  );
}

function select(props: SelectCardsProps) {
  const items = Array.isArray(props.items) ? props.items.filter(Boolean) : [];
  const focusIndex = selectFocusIndex(items);
  const chosen = items.find((item) => item.selected === true && item.disabled !== true);
  return (
    <div className={selectLayoutClassName(props)} {...frontendDataAttrs({ "select-cards": "" })} {...((props.attrs || {}) as attr_map)}>
    {props.name ? (
        <input {...frontendDataAttrs({ "select-cards-input": "" })} name={props.name} type="hidden" value={toText(chosen && chosen.value)} />
      ) : null}
    {items.map((item, index) => selectCardItem(item, index, props.icon === true, focusIndex, props.itemContainer))}
    </div>
  );
}

export { card_body, card_icon, select, selectExtra };
