type point = {
  label?: string;
  peak?: number;
  value?: number;
};

type key_value_row = {
  attrs?: Record<string, unknown>;
  id?: string;
  label?: unknown;
  unit?: string;
  value?: unknown;
  value_attrs?: Record<string, unknown>;
  value_html?: string;
};

type key_value_group = {
  rows?: key_value_row[];
  title?: unknown;
};

type dataset = {
  borderDash?: number[];
  borderWidth?: number;
  fill?: string;
  fillArea?: boolean;
  label?: string;
  points?: point[];
  stroke?: string;
};

type legend_item = {
  color?: string;
  label?: string;
};

type graph_timeline = {
  peaks?: number;
  windowMs?: number;
};

type graph_props = {
  bottomDetails?: any[];
  container?: string;
  datasets?: dataset[];
  description?: string;
  fill?: string;
  groups?: key_value_group[];
  id?: string;
  legend?: legend_item[];
  lang?: string;
  live?: boolean;
  loading?: boolean;
  max?: number | null;
  min?: number | null;
  nonce?: string;
  points?: point[];
  precision?: number | null;
  rightDetails?: any[];
  rootAttrs?: Record<string, unknown>;
  rows?: key_value_row[];
  state?: string;
  stateIcon?: string;
  stateMessage?: string;
  stateTone?: string;
  stroke?: string;
  subtitle?: string;
  timeline?: boolean | graph_timeline;
  title?: string;
  toolbarContent?: any;
  type?: string;
  unit_default_scale?: string;
  unit_of_measurement?: string;
  unit_selectable?: boolean;
};

export type { dataset, graph_props, graph_timeline, key_value_group, key_value_row, legend_item, point };
