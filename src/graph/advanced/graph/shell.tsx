import { HeadingDepth, headingLevelForDepth } from "#7ly3b59upz0n";
import { Container, icon } from "#4fte8m1x62rd";
import type { graph_props } from "./types.js";
import { renderGroupedDetails, renderRowDetails } from "./details.js";
import {
  InlineRow,
  Text,
  primitiveButtonClassName,
  primitiveContainerClassName,
  primitiveInlineRowClassName,
} from "#hzrmwbvgt2ax";
import { frontendClassName, frontendClassNames, frontendCssVar, frontendDataAttrs, frontendElementClass } from "#5vbaqj4pirp3";

function renderGraphToolbar(props: graph_props) {
  if (!props.toolbarContent) return null;

  return (
    <Container
    className={primitiveInlineRowClassName({ className: frontendClassName("canvas-panel-toolbar"), gap: "sm", wrap: true })}
    name={props.container}
    >
    {props.toolbarContent}
    </Container>
  );
}

function stateOverlayColor(model: any) {
  if (model.resolvedState === "empty") {
    return `var(${frontendCssVar("text-muted")}, currentColor)`;
  }
  return model.resolvedStateTone === "warn"
  ? `var(${frontendCssVar("status-warning-color")}, var(${frontendCssVar("focus")}, currentColor))`
  : `var(${frontendCssVar("status-error-color")}, var(${frontendCssVar("focus")}, currentColor))`;
}

function graphShellStateOverlay(model: any) {
  if (model.resolvedState === "warning" || model.resolvedState === "empty") {
    return (
      <InlineRow
      style={{
          position: "absolute",
          inset: 0,
          alignItems: "center",
          justifyContent: "center",
          color: stateOverlayColor(model),
      }}
      >
      <div className={frontendClassNames("center", "column", "gap-sm")} style={{ alignItems: "center" }}>
      {icon({
            spec: model.resolvedStateIcon,
            style: {
              fontSize: model.resolvedState === "empty" ? "40px" : "56px",
              lineHeight: 1,
            },
      })}
      {model.resolvedStateMessage ? (
          <Text as="span" size="sm">{model.resolvedStateMessage}</Text>
        ) : null}
      </div>
      </InlineRow>
    );
  }

  if (!model.isLoading) return null;
  return (
    <InlineRow
    style={{
        position: "absolute",
        inset: 0,
        alignItems: "center",
        justifyContent: "center",
    }}
    >
    <div className={frontendClassName("center")}>
    <div className={frontendClassNames("loader", "md")} aria-hidden="true"></div>
    </div>
    </InlineRow>
  );
}

function renderGraphCanvas(model: any, mountClassName = "") {
  return (
    <HeadingDepth>
    {(depth) => renderGraphMount(model, mountClassName, headingLevelForDepth(depth))}
    </HeadingDepth>
  );
}

function renderGraphMount(model: any, mountClassName: string, titleLevel: number) {
  return (
    <div id={`${model.graphId}_mount`} className={mountClassName} {...frontendDataAttrs({ "heading-level": titleLevel })}>
    <div
    className={frontendClassNames("bg-canvas", "padding-sm", "radius-md", "border")}
    style={{
        height: "220px",
        position: "relative",
    }}
    >
    {graphShellStateOverlay(model)}
    </div>
    </div>
  );
}

function renderTimelinePlaceholder(reserved: any) {
  return (
    <div aria-hidden="true" className={frontendElementClass("graph", "timeline")}>
    {reserved.toolbar ? (
        <div className={frontendElementClass("graph", "timeline-toolbar")}>
        <span className={primitiveButtonClassName({ size: "sm", variant: "secondary" })} style={{ visibility: "hidden" }}>
        {"\u00a0"}
        </span>
        </div>
      ) : null}
    <div className={frontendElementClass("graph", "timeline-track")} />
    <div className={frontendElementClass("graph", "timeline-labels")} />
    {Array.from({ length: reserved.series }, (_, index) => (
          <div className={frontendElementClass("graph", "timeline-stat")} key={index} />
    ))}
    </div>
  );
}

function renderTimelineSlot(model: any) {
  if (!model.timelineEnabled) return null;
  return (
    <div id={`${model.graphId}_timeline`}>
    {model.timelineReserved ? renderTimelinePlaceholder(model.timelineReserved) : null}
    </div>
  );
}

function renderGraphDetails(model: any, container?: string) {
  return (
    <>
    {model.groups.length ? renderGroupedDetails(model.groups, container) : null}
    {!model.groups.length && model.rows.length
      ? renderRowDetails(model.rows)
      : null}
    {model.descriptionValue ? (
        <Text as="span" muted size="sm">{model.descriptionValue}</Text>
      ) : null}
    </>
  );
}

function renderGraphTemplates(model: any) {
  return (
    <>
    {model.unitDropdownNode ? (
        <template id={model.unitDropdownTemplateId}>
        {model.unitDropdownNode}
        </template>
      ) : null}
    <template
    id={`${model.graphId}_boot`}
    dangerouslySetInnerHTML={{ __html: model.graphBoot }}
    />
    </>
  );
}

function graphRootClassName() {
  return primitiveContainerClassName({
      className: "graph-shell flex-1",
      gap: "sm",
  });
}

function renderGraphShell(props: graph_props, model: any) {
  const target = (
    <Container
    {...model.rootAttrs}
    className={graphRootClassName()}
    name={props.container}
    style={{ minHeight: 0 }}
    >
    {renderGraphToolbar(props)}
    {renderGraphCanvas(model, "graph-shell-mount")}
    {renderGraphDetails(model, props.container)}
    {renderTimelineSlot(model)}
    </Container>
  );
  return (
    <>
    {target}
    {renderGraphTemplates(model)}
    </>
  );
}

export { renderGraphShell };
