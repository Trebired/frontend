import type {
  ButtonHTMLAttributes,
  CSSProperties,
  FormHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from "react";
import type { BindActionTriggerOptions } from "#2qlqsnwrvrgx";
import type { SubmitActionButtonOptions } from "#7yo06l20dfgo";
import type {
  PrimitiveButtonVariant,
  PrimitiveIconButtonSize,
  PrimitiveStatusTone,
  PrimitiveGap,
  PrimitivePadding,
} from "./classes.js";

type attr_map = Record<string, unknown>;
type PrimitiveAttrs = {
  [key: string]: unknown;
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>&PrimitiveAttrs& {
  actionButton?: SubmitActionButtonOptions;
  actionTrigger?: BindActionTriggerOptions;
  active?: boolean;
  align?: "center" | "start";
  badge?: number | string | null;
  href?: string;
  icon?: boolean;
  rel?: string;
  size?: PrimitiveIconButtonSize;
  softRedirect?: boolean;
  target?: string;
  tone?: PrimitiveStatusTone;
  tooltip?: boolean | string;
  variant?: PrimitiveButtonVariant;
};

type ContainerProps = HTMLAttributes<HTMLElement>&PrimitiveAttrs& {
  actionTrigger?: BindActionTriggerOptions;
  as?: "a" | "article" | "div" | "li" | "section";
  center?: boolean;
  gap?: PrimitiveGap;
  grow?: boolean;
  horizontalCenter?: boolean;
  href?: string;
  interactive?: boolean;
  layout?: "column" | "none";
  name?: string;
  noShrink?: boolean;
  padding?: PrimitivePadding;
  scroll?: boolean;
  softRedirect?: boolean;
  variant?: string;
  verticalCenter?: boolean;
};

type ActionFormProps = Omit<
FormHTMLAttributes<HTMLFormElement>,
"action" | "children" | "method"
>& {
  action: string;
  body?: "json";
  children?: ReactNode;
  ignoreResponseAction?: boolean;
  lifecycle?: boolean;
  method?: string;
  success?: "soft-reload";
  successTab?: string;
} &PrimitiveAttrs;

type CsrfInputProps = {
  optional?: boolean;
  token: unknown;
};

type FlagProps = {
  className?: string;
  country: string;
  label?: string;
  style?: CSSProperties;
};

type AvatarProps = {
  alt?: string;
  className?: string;
  height?: string | number;
  size?: "lg" | "md" | "sm" | "xl" | "xl2" | "xl3" | "xl4" | "xl5";
  src?: string;
  style?: CSSProperties;
  width?: string | number;
};

type PillProps = HTMLAttributes<HTMLSpanElement>&PrimitiveAttrs& {
  children?: ReactNode;
};

type SeparatorProps = {
  className?: string;
  orientation?: "horizontal" | "vertical";
  visible?: boolean;
};

type list_props<T=unknown> = {
  className?: string;
  getItemProps?: (item: T, index: number) => Record<string, unknown>;
  getKey?: (item: T, index: number) => string | number;
  itemClassName?: string;
  items?: T[];
  renderItem: (item: T, index: number) => ReactNode;
  style?: CSSProperties;
};

type key_value_row = {
  attributes?: string;
  format?: "time";
  id?: string;
  label?: string;
  label_attributes?: string;
  value?: unknown;
  value_attributes?: string;
  value_html?: string;
  value_node?: ReactNode;
};

type key_value_group = {
  rows?: key_value_row[];
  title?: string;
};

type key_value_props = {
  className?: string;
  container?: string;
  groups?: key_value_group[];
  layout?: "column" | "inline";
  rowClassName?: string;
  rows?: key_value_row[];
  rowsClassName?: string;
  separated?: boolean;
};

type masonry_props = HTMLAttributes<HTMLDivElement>&PrimitiveAttrs& {
  columns?: ReactNode[];
  gap?: PrimitiveGap;
};

type bar_props = {
  container?: string;
  gap?: PrimitiveGap;
  hidden?: boolean;
  label?: string;
  meta?: string;
  percent?: number;
  showLabel?: boolean;
  wrapperAttributes?: string;
};

type circle_props = {
  size?: string;
};

type StatusDotTone =
|"blue"
|"cyan"
|"error"
|"gray"
|"green"
|"info"
|"ink"
|"muted"
|"purple"
|"red"
|"success"
|"warning"
|"yellow";

type StatusDotSize = "xs" | "sm" | "md" | "lg";

type StatusDotProps = PrimitiveAttrs& {
  ariaHidden?: boolean;
  className?: string;
  size?: StatusDotSize;
  title?: string;
  tone?: StatusDotTone;
};

type TimeCounterProps = {
  alwaysRender?: boolean;
  bare?: boolean;
  className?: string;
  count?: number | string;
  end?: string;
  id?: string;
  live?: boolean;
  mode?: "count";
  reloadOnZero?: boolean;
  remaining?: boolean;
  start?: string;
  unstyled?: boolean;
};

type CardSegment = {
  className?: string;
  kind?: string;
  value?: ReactNode;
};

type CardSegmentRow = {
  className?: string;
  dataAttrs?: Record<string, string>;
  segments?: CardSegment[];
};

type CardSegmentsProps = {
  rows?: CardSegmentRow[];
};

type BodyProps = {
  actionTrigger?: BindActionTriggerOptions;
  active?: boolean;
  actions?: ReactNode;
  actionsClassName?: string;
  aside?: ReactNode;
  bodyClassName?: string;
  className?: string;
  container?: string;
  dataAttrs?: Record<string, unknown>;
  extra?: ReactNode;
  id?: string;
  icon?: ReactNode;
  live?: { channel: string; id: string; kind: string };
  meta?: ReactNode;
  onActivate?: () => void;
  search?: Record<string, unknown>;
  segments?: ReactNode;
  select?: {
    buttonType?: "button" | "reset" | "submit";
    disabled?: boolean;
    focusable?: boolean;
    selected?: boolean;
    value?: string;
  };
  showDivider?: boolean;
  subtitle?: ReactNode;
  subtitleClassName?: string;
  title: ReactNode;
  titleAttrs?: Record<string, string>;
  titleClassName?: string;
  titleWidthFit?: boolean;
  type?: {
    actions?: boolean;
    divider?: boolean;
    icon?: boolean;
    segments?: boolean;
    titleMeta?: boolean;
  };
  width?: "fit" | "full";
};

type SelectCardItem = {
  attrs?: Record<string, unknown>;
  buttonType?: "button" | "reset" | "submit";
  className?: string;
  content?: ReactNode;
  description?: ReactNode;
  details?: ReactNode;
  disabled?: boolean;
  iconSpec?: string;
  id?: string;
  selected?: boolean;
  title?: ReactNode;
  titleMeta?: ReactNode;
  value?: string;
};

type SelectCardsProps = {
  attrs?: Record<string, unknown>;
  className?: string;
  icon?: boolean;
  itemContainer?: string;
  items: SelectCardItem[];
  layout?: "column" | "grid";
  name?: string;
};

type CardItemProps = {
  actionTrigger?: BindActionTriggerOptions;
  className?: string;
  container?: string;
  dataAttrs?: Record<string, string>;
  extraHtml?: string;
  search?: Record<string, unknown>;
  segmentRows?: CardSegmentRow[];
  statusHtml?: string;
  title?: ReactNode;
  titleMetaHtml?: string;
};

type primitive_action_form_props = ActionFormProps;
type primitive_button_props = ButtonProps;
type primitive_container_props = ContainerProps;

export type {
  ActionFormProps,
  AvatarProps,
  BodyProps,
  ButtonProps,
  CardItemProps,
  CardSegment,
  CardSegmentRow,
  CardSegmentsProps,
  ContainerProps,
  CsrfInputProps,
  FlagProps,
  PillProps,
  SelectCardItem,
  SelectCardsProps,
  SeparatorProps,
  StatusDotProps,
  StatusDotSize,
  StatusDotTone,
  TimeCounterProps,
  attr_map,
  bar_props,
  circle_props,
  key_value_group,
  key_value_props,
  key_value_row,
  list_props,
  masonry_props,
  primitive_action_form_props,
  primitive_button_props,
  primitive_container_props,
};
