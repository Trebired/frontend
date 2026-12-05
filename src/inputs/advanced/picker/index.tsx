import type { ReactNode } from "react";
import { frontendClassName, frontendDataAttr, frontendDataAttrs } from "#5vbaqj4pirp3";
import { toString, useRenderCurrentUrl } from "#dqy2d22qyujv";
import { primitiveGridClassName, primitiveStackClassName } from "#hzrmwbvgt2ax";
import { Icon } from "#lbkpzw8nphru";
import { card_body } from "./../../../primitives/components/card/body.js";
import { routeInitialValue } from "./../tabs/model.js";
import { tab_panel } from "./../tabs/index.js";
import type { tab_panel_props } from "./../tabs/model.js";

type picker_item = {
  attrs?: Record<string, string>;
  description?: ReactNode;
  disabled?: boolean;
  iconSpec?: string;
  panelId: string;
  route: string;
  title: ReactNode;
};

type picker_props = {
  attrs?: Record<string, string>;
  className?: string;
  familyKey: string;
  initialValue?: string;
  items: Array<picker_item | null | undefined | false>;
  layout?: "column" | "grid";
};

type picker_panel_props = tab_panel_props;

function pickerItems(props: picker_props) {
  return (Array.isArray(props.items) ? props.items.filter(Boolean) : []) as picker_item[];
}

function activeRoute(items: picker_item[], props: picker_props, currentUrl: string) {
  const enabled = items.filter((item) => item.disabled !== true);
  const wanted = routeInitialValue(currentUrl, toString(props.familyKey)) || toString(props.initialValue);
  const match = enabled.find((item) => item.route === wanted);
  const chosen = match || enabled[0] || null;
  return chosen ? chosen.route : "";
}

function pickerCard(item: picker_item, active: string, showIcon: boolean) {
  const selected = item.route === active;
  return (
    <span key={item.route} style={{ display: "contents" }}>
    {card_body({
          className: frontendClassName("height-max"),
          dataAttrs: {
            ...(item.attrs || {}),
            "aria-controls": item.panelId,
            [frontendDataAttr("tab-button")]: "",
            [frontendDataAttr("tab-route")]: item.route,
          },
          icon: showIcon && item.iconSpec ? <Icon spec={item.iconSpec} /> : null,
          select: { disabled: item.disabled === true, focusable: selected, selected, value: item.route },
          showDivider: showIcon,
          subtitle: item.description,
          title: item.title,
          titleWidthFit: false,
          width: "full",
    })}
    </span>
  );
}

function listClassName(props: picker_props) {
  return props.layout === "column"
  ? primitiveStackClassName({ className: props.className, gap: "sm" })
  : primitiveGridClassName({ auto: "md", className: props.className, gap: "sm" });
}

function PickerRoot(props: picker_props) {
  const currentUrl = useRenderCurrentUrl();
  const items = pickerItems(props);
  const active = activeRoute(items, props, currentUrl);
  const showIcon = items.some((item) => Boolean(item.iconSpec));
  return (
    <div
    {...((props.attrs || {}) as any)}
    {...frontendDataAttrs({ picker: "", "tabs-root": "" })}
    {...{ [frontendDataAttr("tabs-family-key")]: toString(props.familyKey) }}
    >
    <div {...frontendDataAttrs({ "tabs-family": "" })}>
    <div className={listClassName(props)} {...frontendDataAttrs({ "tabs-list": "" })}>
    {items.map((item) => pickerCard(item, active, showIcon))}
    </div>
    </div>
    </div>
  );
}

function picker(props: picker_props) {
  return <PickerRoot {...props} />;
}

function picker_panel(props: picker_panel_props) {
  return tab_panel(props);
}

export { picker, picker_panel };
export type { picker_item, picker_panel_props, picker_props };
