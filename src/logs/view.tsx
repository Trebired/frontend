import { createElement } from "react";
import content from "./content.js";
import { canvas_panel } from "#kwgj7f15gqem";
import { createLogsViewModel } from "./view/model.js";
import { logDetailModal } from "./view/detail_modal.js";
import { logsStatsPanel } from "./view/stats.js";
import { logsToolbar } from "./view/toolbar.js";
import type { view_props } from "./view/model.js";
import {
  primitivePaddingClass,
  primitiveStackClassName,
} from "#hzrmwbvgt2ax";
import { frontendClassName, frontendDataAttr, frontendDataAttrs } from "#5vbaqj4pirp3";

function jsonScriptConfig(config: Record<string, unknown>) {
  return {
    __html: JSON.stringify(config).replace(/</g, "\\u003c"),
  };
}

function view(props: view_props) {
  const model = createLogsViewModel(props);
  return createElement(
    "div",
    {
      id: model.ids.root,
      className: model.resolvedRootClassName,
      [frontendDataAttr("item-container")]: model.itemContainer || undefined,
      [frontendDataAttr("logs-partial")]: "",
      [frontendDataAttr("logs-instance-id")]: model.logsInstanceId,
    },
    <>
    <script
    {...frontendDataAttrs({ "logs-view-config": "" })}
    hidden
    type="application/json"
    dangerouslySetInnerHTML={jsonScriptConfig({
          ...props.config,
          fullscreenGroup: model.logsExtendGroup,
          fullscreenId: model.logsInstanceId,
    })}
    />
    {canvas_panel({
          container: model.container,
          content: content({ ids: model.ids }),
          contentClassName: primitiveStackClassName({
              className: [
                primitivePaddingClass("xs"),
                frontendClassName("log-box-shell"),
              ],
          }),
          extendGroup: model.logsExtendGroup,
          extendId: model.logsInstanceId,
          fullscreen: true,
          lang: model.lang,
          panelClassName: model.panelClassName,
          title: model.title,
          toolbarContent: logsToolbar(model),
    })}
    {logsStatsPanel(model)}
    {logDetailModal(model)}
    </>,
  );
}

export type { view_props };
export default view;
