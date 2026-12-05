import { HTMLAttributes, ReactNode } from "react";
import { CanvasPanel as FrontendCanvasPanel } from "#4woymc9xhupl";
import { FullscreenTarget } from "#vbkfq413o3u7";
import { objectRecord as objectAttrs } from "#ndsvdqv80epr";
import { appendClassName, joinClassNames } from "./shared.js";
import { container } from "./controls.js";
import { Grid, Text, TitleDescription } from "./layout.js";
import {
  primitivePaddingClass,
  primitiveStackClassName,
} from "./classes.js";
import { frontendClassName, frontendClassNames, frontendDataAttrs } from "#5vbaqj4pirp3";

type TableProps = HTMLAttributes<HTMLTableElement> & {
  children?: ReactNode;
};

type SummaryStat = {
  container?: string;
  label: string;
  note: string;
  value: unknown;
  valueProps?: Record<string, unknown>;
};

type SummaryCardProps = {
  container?: string;
  description: ReactNode;
  itemContainer?: string;
  stats: SummaryStat[];
  title: ReactNode;
};

type CanvasPanelCompatProps = {
  canvasBackground?: boolean;
  children?: ReactNode;
  container?: string;
  content?: ReactNode;
  contentClassName?: string;
  extendGroup?: string;
  extendId?: string;
  fullscreen?: boolean;
  id?: string;
  lang?: string;
  panelClassName?: string;
  rootAttrs?: Record<string, unknown>;
  scroll?: boolean;
  title?: ReactNode;
  toolbar?: boolean;
  toolbarContent?: ReactNode;
};

function table(props: TableProps) {
  const { children, className, ...rest } = props;
  return (
    <table {...rest} className={joinClassNames(className)} {...frontendDataAttrs({ "table": "" })}>
    {children}
    </table>
  );
}

function summary_stat_card(stat: SummaryStat) {
  return container({
      gap: "xs",
      name: stat.container,
      children: (
        <>
        <span className={frontendClassName("label")}>{stat.label}</span>
        <strong {...(stat.valueProps || {})}>
        {String(stat.value == null ? "" : stat.value)}
        </strong>
        <Text muted size="sm">{stat.note}</Text>
        </>
      ),
  });
}

function summary_card(props: SummaryCardProps) {
  const stats = Array.isArray(props.stats) ? props.stats : [];
  return container({
      gap: "sm",
      name: props.container,
      children: (
        <>
        {titleDescriptionNode(props.title, props.description)}
        <Grid auto="sm" gap="sm">
        {stats.map((stat) => summary_stat_card({ container: props.itemContainer, ...stat }))}
        </Grid>
        </>
      ),
  });
}

function title_description_card(props: { container?: string; description: ReactNode; title: ReactNode }) {
  return container({
      gap: "sm",
      name: props.container,
      children: titleDescriptionNode(props.title, props.description),
  });
}

function canvas_panel(props: CanvasPanelCompatProps) {
  const content = props.content == null ? props.children : props.content;
  const rootAttrs = objectAttrs(props.rootAttrs);
  const CanvasPanel = FrontendCanvasPanel as any;
  const fullscreenId = props.fullscreen === true && props.extendId ? String(props.extendId) : undefined;
  const panel = (
    <CanvasPanel
    {...rootAttrs}
    {...(props.id ? { id: String(props.id) } : {})}
    actions={props.toolbar === false ? undefined : props.toolbarContent}
    className={panelClassName(props)}
    container={props.container}
    fullscreenGroup={fullscreenId ? props.extendGroup : undefined}
    fullscreenId={fullscreenId}
    lang={props.lang}
    title={props.toolbar === false ? undefined : props.title}
    >
    <div className={contentClassName(props)}>{content}</div>
    </CanvasPanel>
  );
  if (fullscreenId || !props.extendId || !props.extendGroup) return panel;
  return (
    <FullscreenTarget fullscreenId={props.extendId} group={props.extendGroup}>
    {panel}
    </FullscreenTarget>
  );
}

function titleDescriptionNode(title: ReactNode, description: ReactNode) {
  return <TitleDescription className={frontendClassName("title-desc")} description={description} title={title} />;
}

function panelClassName(props: CanvasPanelCompatProps) {
  return appendClassName(
    appendClassName(
      primitiveStackClassName({
          className: [
            frontendClassName("canvas-panel"),
            frontendClassName("overflow-hidden"),
            primitivePaddingClass("xs"),
          ],
      }),
      String(props.panelClassName || frontendClassName("height-max")),
    ),
    props.canvasBackground === false ? "" : frontendClassName("bg-canvas"),
  );
}

function contentClassName(props: CanvasPanelCompatProps) {
  return appendClassName(
    props.contentClassName,
    appendClassName(
      frontendClassName("canvas-panel-content"),
      props.scroll === true ? frontendClassNames("scroll", "scroll-min") : "",
    ),
  );
}

export {
  canvas_panel,
  summary_card,
  summary_stat_card,
  table,
  title_description_card,
};
export type {
  CanvasPanelCompatProps,
  SummaryCardProps,
  SummaryStat,
  TableProps,
};
