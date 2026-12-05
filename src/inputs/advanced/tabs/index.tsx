import { frontendClassName, frontendDataAttr, frontendDataAttrs } from "#5vbaqj4pirp3";
import type { ReactNode } from "react";
import { icon, joinClassNames, toString, useRenderCurrentUrl } from "#dqy2d22qyujv";
import {
  number,
  primitiveInlineRowClassName,
  primitiveStackClassName,
} from "#hzrmwbvgt2ax";
import type {
  tab_panel_props,
  tabs_item,
  tabs_model,
  tabs_props,
} from "./model.js";
import { buildTabsModel, routeInitialValue } from "./model.js";
import "./client.js";

function renderTabContent(item: tabs_item) {
  return (
    <>
    <span className={frontendClassName("tab-label")}>{item.label}</span>
    {item.number == null ? null : (
        <span className={frontendClassName("right")}>{number({ value: item.number })}</span>
    )}
    </>
  );
}

function renderTabButton(item: tabs_item, activeId: string) {
  const isActive = toString(item.id) === activeId;
  const buttonClassName = joinClassNames([
      frontendClassName("tab"),
      toString(item.buttonClassName),
  ]);
  return (
    <button
    {...((item.buttonAttributes || {}) as any)}
    key={`tab_button_${item.id}`}
    type="button"
    className={buttonClassName}
    aria-controls={item.id}
    aria-selected={isActive ? "true" : "false"}
    {...frontendDataAttrs({ "tab-button": "" })}
    {...(toString(item.route)
        ? { [frontendDataAttr("tab-route")]: toString(item.route) }
        : {})}
    hidden={item.hidden === true}
    {...(toString(item.value) ? { value: toString(item.value) } : {})}
    >
    {renderTabContent(item)}
    </button>
  );
}

function renderAdvancedTabList(props: tabs_props, model: tabs_model) {
  return (
    <div
    {...((props.listAttributes || {}) as any)}
    className={model.listClassName}
    {...frontendDataAttrs({ "tabs-list": "" })}
    >
    {model.items.map((item) => renderTabButton(item, model.activeId))}
    </div>
  );
}

function nestedIndicator() {
  return (
    <div className={frontendClassName("tabs-nested-indicator-row")} aria-hidden="true">
    {icon({ className: frontendClassName("tabs-nested-indicator-icon"), spec: "remixicon arrow-down-s-line" })}
    </div>
  );
}

function tabRows(props: tabs_props, model: tabs_model): Array<{ content: ReactNode; row: number }> {
  return [{ content: renderAdvancedTabList(props, model), row: 1 }];
}

function resolvedLeadingRow(model: tabs_model, rows: Array<{ row: number }>) {
  if (!model.hasHeaderLeading || model.requestedHeaderLeadingRow <= 0) return 0;
  return rows.some((row) => row.row === model.requestedHeaderLeadingRow)
  ? model.requestedHeaderLeadingRow
  : 1;
}

function renderTabsRow(
  props: tabs_props,
  row: { content: ReactNode; row: number },
  leadingRow: number,
) {
  if (leadingRow !== row.row) return <div key={`tabs_row_${row.row}`}>{row.content}</div>;
  return (
    <div
    key={`tabs_row_${row.row}`}
    className={joinClassNames([
          primitiveInlineRowClassName({
              className: frontendClassName("tabs-row"),
              gap: "xs",
              verticalCenter: true,
          }),
          toString(props.headerClassName),
    ])}
    {...frontendDataAttrs({ "tabs-row": "" })}
    {...frontendDataAttrs({ "tabs-row-index": String(row.row) })}
    >
    {props.headerLeading}
    <div className={frontendClassName("tabs-row-main")} {...frontendDataAttrs({ "tabs-row-main": "" })}>
    {row.content}
    </div>
    </div>
  );
}

function renderTabsList(props: tabs_props, model: tabs_model) {
  const rows = tabRows(props, model);
  const leadingRow = resolvedLeadingRow(model, rows);
  return (
    <div
    className={primitiveStackClassName({ className: frontendClassName("tabs-stack"), gap: "sm" })}
    {...frontendDataAttrs({ "tabs-stack": "" })}
    >
    {rows.map((row) => renderTabsRow(props, row, leadingRow))}
    {nestedIndicator()}
    </div>
  );
}

function familyContent(props: tabs_props, model: tabs_model) {
  const headerClassName = joinClassNames([
      model.hasHeaderLeading ? primitiveInlineRowClassName({ gap: "xs" }) : "",
      toString(props.headerClassName),
  ]);
  if (model.hasHeaderLeading && model.requestedHeaderLeadingRow <= 0) {
    return (
      <div className={headerClassName}>
      {props.headerLeading}
      {renderTabsList(props, model)}
      </div>
    );
  }
  return renderTabsList(props, model);
}

function renderFamily(props: tabs_props, model: tabs_model) {
  return (
    <div
    {...((props.familyAttributes || {}) as any)}
    className={model.familyClassName}
    {...frontendDataAttrs({ "tabs-family": "" })}
    >
    {familyContent(props, model)}
    </div>
  );
}

function TabsRoot(props: tabs_props) {
  const currentUrl = useRenderCurrentUrl();
  const model = buildTabsModel(props, currentUrl);
  const familyKey = toString(props.familyKey);
  return (
    <div
    {...((props.rootAttributes || {}) as any)}
    {...(model.rootId ? { id: model.rootId } : {})}
    className={toString(props.rootClassName) || undefined}
    {...frontendDataAttrs({ "tabs-root": "" })}
    {...(familyKey ? { [frontendDataAttr("tabs-family-key")]: familyKey } : {})}
    >
    {renderFamily(props, model)}
    </div>
  );
}

function advancedTabs(props: tabs_props) {
  return <TabsRoot {...props} />;
}

function useTabPanelHidden(
  familyKey: string,
  route: string,
  defaultActive = false,
) {
  const currentUrl = useRenderCurrentUrl();
  const selected = routeInitialValue(currentUrl, familyKey);
  return selected ? selected !== toString(route) : !defaultActive;
}

function AdvancedTabPanel(props: tab_panel_props) {
  const routeHidden = useTabPanelHidden(
    props.familyKey,
    props.route,
    props.defaultActive === true,
  );
  const hidden = props.hidden === true || routeHidden;
  return (
    <div
    {...((props.attributes || {}) as any)}
    {...frontendDataAttrs({ "tabs-pane": "" })}
    id={props.id}
    className={toString(props.className) || undefined}
    hidden={hidden}
    >
    {props.children}
    </div>
  );
}

function tab_panel(props: tab_panel_props) {
  return <AdvancedTabPanel {...props} />;
}

export { tab_panel };
export type { tab_panel_props, tabs_item, tabs_props };
export default advancedTabs;
